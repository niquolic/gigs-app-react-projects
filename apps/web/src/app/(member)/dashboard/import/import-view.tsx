"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { api, type GigValues } from "../../../../lib/api";
import { completeGig, findDuplicates, MAX_IMPORT, mergePlaces, missingFields, noPlaces, placesFrom, placesOf, readGigs, readTables, type Columns, type ImportedGig, type Table } from "../../../../lib/gig-import";
import { templateWorkbook, WORKBOOK_NAME } from "../../../../lib/gigs-workbook";
import { ACCEPTED_FILES, readSpreadsheet, SpreadsheetError } from "../../../../lib/spreadsheet";
import { downloadWorkbook } from "../../../../lib/xlsx-writer";
import { normalize } from "../../../../lib/text";
import Alert from "../../../ui/alert";
import Button, { ButtonLink } from "../../../ui/button";
import FileDrop from "../../../ui/file-drop";
import GigEditor from "../../../ui/gig-editor";
import ImportColumns from "../../../ui/import-columns";
import ImportFormat from "../../../ui/import-format";
import ImportPlaces from "../../../ui/import-places";
import ImportRow, { type RowStatus } from "../../../ui/import-row";
import Notice from "../../../ui/notice";
import Panel, { PageTitle } from "../../../ui/panel";
import { useDashboard } from "../../dashboard-shell";

type LoadedFile = { tables: Table[]; sheet: number };
type Result = { id: string; count: number; skipped: number };

const ROWS_PER_PAGE = 50;

const distinct = (names: string[]) => [...new Map(names.map((name) => [normalize(name), name])).values()];

export default function ImportView() {
  const { t, reload } = useDashboard();
  const [file, setFile] = useState<LoadedFile | null>(null);
  const [reading, setReading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function open(chosen: File) {
    setReading(true); setError(""); setNotice("");
    try {
      const { tables, best } = readTables(await readSpreadsheet(chosen));
      setFile({ tables, sheet: best });
    } catch (cause) {
      setError(cause instanceof SpreadsheetError ? t[cause.problem] : t.fileUnreadable);
    } finally { setReading(false); }
  }

  async function cancelImport({ id }: Result) {
    if (!window.confirm(t.confirmCancelImport)) return;
    setError("");
    try {
      await api.cancelImport(id);
      setResult(null); setNotice(t.importCancelled);
      await reload();
    } catch { setError(t.genericError); }
  }

  return (
    <>
      <PageTitle title={t.importTitle} subtitle={t.importSubtitle} action={file && <Button variant="secondary" size="medium" onClick={() => { setFile(null); setError(""); }}>{t.importOther}</Button>} />
      {notice && <Notice className="mb-5">{notice}</Notice>}
      {error && <Alert className="mb-5">{error}</Alert>}
      {result ? <Panel title={`${t.imported} (${result.count})`}>
        {result.skipped > 0 && <p className="mb-4 text-sm text-slate-400">{t.notImported} ({result.skipped})</p>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink size="medium" href="/dashboard/gigs">{t.seeGigs}</ButtonLink>
          <Button variant="secondary" size="medium" onClick={() => setResult(null)}>{t.importOther}</Button>
          <Button variant="danger" size="medium" onClick={() => void cancelImport(result)}>{t.cancelImport}</Button>
        </div>
      </Panel> : file ? <ImportReview
        // Another sheet starts a new review.
        key={file.sheet}
        file={file}
        onSheetChange={(sheet) => setFile({ ...file, sheet })}
        onImported={(done) => { setFile(null); setNotice(""); setResult(done); void reload(); }}
      /> : <div className="grid gap-5">
        <FileDrop accept={ACCEPTED_FILES} title={t.dropFile} action={reading ? t.readingFile : t.chooseFile} hint={t.fileFormats} onFile={(chosen) => void open(chosen)} />
        <ImportFormat labels={t} onDownload={() => downloadWorkbook(templateWorkbook(t), WORKBOOK_NAME)} />
      </div>}
    </>
  );
}

type ImportReviewProps = { file: LoadedFile; onSheetChange: (sheet: number) => void; onImported: (result: Result) => void };

/** Columns, places to complete, then every gig before it is saved. */
function ImportReview({ file: { tables, sheet }, onSheetChange, onImported }: ImportReviewProps) {
  const { gigs, preferences: { language, currency }, t, reload } = useDashboard();
  const [columns, setColumns] = useState<Columns>(tables[sheet].columns);
  const [places, setPlaces] = useState(noPlaces);
  const [edits, setEdits] = useState<ReadonlyMap<number, ImportedGig>>(new Map());
  const [choices, setChoices] = useState<ReadonlyMap<number, boolean>>(new Map());
  const [editing, setEditing] = useState<number | null>(null);
  const [filter, setFilter] = useState<RowStatus | "all">("all");
  const [shown, setShown] = useState(ROWS_PER_PAGE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const asked = useRef(new Set<string>());
  const attempt = useRef({ id: "", content: "" });

  const read = useMemo(() => readGigs(tables[sheet], columns, gigs), [tables, sheet, columns, gigs]);
  const rows = useMemo(() => {
    // The answers of the user win over the places guessed from the lines, corrected ones included, and from the saved gigs.
    const known = mergePlaces(placesOf([...read.map((row) => edits.get(row.line) ?? row.gig), ...gigs]), places);
    const completed = read.map((row) => {
      const edited = edits.get(row.line);
      return edited ? { ...row, gig: edited, warnings: [] } : { ...row, gig: completeGig(row.gig, known) };
    });
    const duplicates = findDuplicates(completed, gigs);
    return completed.map((row) => {
      const missing = missingFields(row.gig);
      const status: RowStatus = missing.length ? "incomplete" : duplicates.has(row.line) ? "duplicate" : "ready";
      return { row, missing, status, included: status !== "incomplete" && (choices.get(row.line) ?? status === "ready") };
    });
  }, [read, gigs, places, edits, choices]);

  const venues = useMemo(() => distinct(rows.filter(({ row }) => row.gig.venue && !row.gig.city).map(({ row }) => row.gig.venue)), [rows]);
  const cities = useMemo(() => distinct(rows.filter(({ row }) => row.gig.city && !row.gig.country).map(({ row }) => row.gig.city)), [rows]);

  // Other users may already know these places. Each one is asked only once.
  useEffect(() => {
    const isNew = (kind: string) => (name: string) => { const key = `${kind}:${normalize(name)}`; if (asked.current.has(key)) return false; asked.current.add(key); return true; };
    const newVenues = venues.filter(isNew("venue")).slice(0, MAX_IMPORT);
    const newCities = cities.filter(isNew("city")).slice(0, MAX_IMPORT);
    if (!newVenues.length && !newCities.length) return;
    // Only a help: the user can fill them by hand if this fails.
    api.findPlaces(newVenues, newCities).then((found) => setPlaces((current) => mergePlaces(placesFrom(found), current))).catch(() => undefined);
  }, [venues, cities]);

  const included = rows.filter((item) => item.included);
  const visible = filter === "all" ? rows : rows.filter(({ status }) => status === filter);
  const edited = rows.find(({ row }) => row.line === editing)?.row.gig;
  const count = (status: RowStatus) => rows.filter((item) => item.status === status).length;
  const tabs = ([["all", t.rowsAll, rows.length], ["ready", t.rowsReady, count("ready")], ["incomplete", t.rowsIncomplete, count("incomplete")], ["duplicate", t.rowsDuplicate, count("duplicate")]] as const).filter(([, , total]) => total > 0);

  async function save() {
    const selected = included.map(({ row }) => row.gig);
    if (selected.length > MAX_IMPORT) { setError(t.importTooMany); return; }
    setSaving(true); setError("");
    // The same gigs keep the same ID: if the first answer was lost, trying again does not save them twice.
    const content = JSON.stringify(selected);
    if (attempt.current.content !== content) attempt.current = { id: crypto.randomUUID(), content };
    try {
      const { id, count: total } = await api.importGigs(attempt.current.id, selected);
      onImported({ id, count: total, skipped: rows.length - total });
    } catch {
      setError(t.importFailed); setSaving(false);
      void reload();
    }
  }

  async function saveEdit(values: GigValues) {
    if (editing === null) return;
    setEdits((current) => new Map(current).set(editing, values));
    setEditing(null);
  }

  return (
    <div className="grid gap-5">
      <ImportColumns tables={tables} sheet={sheet} onSheetChange={onSheetChange} columns={columns} onColumnsChange={(next) => { setColumns(next); setEdits(new Map()); setChoices(new Map()); }} labels={t} />
      {rows.length === 0 ? <Alert>{t.noImportRows}</Alert> : <>
        {(venues.length > 0 || cities.length > 0) && <ImportPlaces venues={venues} cities={cities} onComplete={(answers) => setPlaces((current) => mergePlaces(current, answers))} labels={t} />}
        <Panel title={t.previewTitle}>
          <div className="mb-3 flex flex-wrap gap-2">
            {tabs.map(([value, label, total]) => <Button key={value} variant={filter === value ? "primary" : "secondary"} className="px-3 py-2 text-xs" aria-pressed={filter === value} onClick={() => { setFilter(value); setShown(ROWS_PER_PAGE); }}>{label} ({total})</Button>)}
          </div>
          {visible.length === 0 ? <p className="py-6 text-center text-sm text-slate-400">{t.noRows}</p> : <ul>
            {visible.slice(0, shown).map(({ row, missing, status, included: checked }) => <ImportRow key={row.line} row={row} missing={missing} status={status} included={checked} onIncludedChange={(next) => setChoices((current) => new Map(current).set(row.line, next))} onEdit={() => setEditing(row.line)} language={language} currency={currency} labels={t} />)}
          </ul>}
          {visible.length > shown && <Button variant="link" className="mt-2 py-3" onClick={() => setShown((current) => current + ROWS_PER_PAGE)}>{t.more}</Button>}
        </Panel>
        {error && <Alert>{error}</Alert>}
        <div className="sticky bottom-20 z-10 sm:bottom-4"><Button size="large" className="w-full" disabled={saving || included.length === 0} onClick={() => void save()}>{saving ? t.importing : `${t.importAction} (${included.length})`}</Button></div>
      </>}
      {edited && <GigEditor gig={{ id: "", ...edited, price: edited.price ?? "" }} gigs={gigs} language={language} currency={currency} onSave={saveEdit} onClose={() => setEditing(null)} labels={t} />}
    </div>
  );
}
