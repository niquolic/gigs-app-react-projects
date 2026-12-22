"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import type { Gig } from "@gigs/shared/types/gig";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import Combobox, { normalize, type ComboboxOption } from "./combobox";

export type GigValues = { bands: string[]; date: string; city: string; country: string; venue: string; price: number };

type FieldName = "bands" | "venue" | "city" | "country" | "date" | "price";
type Draft = { bands: string[]; bandInput: string; venue: string; city: string; country: string; date: string; price: string };

type GigEditorProps = {
  gig: Gig | null;
  gigs: Gig[];
  language: AppLanguage;
  currency: string;
  onSave: (values: GigValues) => Promise<void>;
  onClose: () => void;
  labels: {
    greeting: string; add: string; editGig: string; close: string; cancel: string; create: string; update: string; savingGig: string; error: string;
    artists: string; artistsHint: string; artistsPlaceholder: string; removeArtist: string;
    venue: string; venuePlaceholder: string; city: string; cityPlaceholder: string; country: string; countryPlaceholder: string;
    date: string; today: string; yesterday: string; price: string; priceHint: string;
    artistsRequired: string; fieldRequired: string; priceInvalid: string; discardGig: string;
  };
};

const FIELD_ORDER: FieldName[] = ["bands", "venue", "city", "country", "date", "price"];
const BOX = "w-full rounded-xl border bg-[#0b1220] text-base text-white transition";
// globals.css sets `font: inherit` on buttons outside any cascade layer: font utilities on buttons need `!`.
const BOX_OK = "border-white/15 hover:border-white/25";
const BOX_ERROR = "border-rose-400/70";
const INPUT = `${BOX} block h-12 px-4 outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/15`;

const splitBands = (value: string) => value.split(",").map((band) => band.trim()).filter(Boolean);

function isoDay(offset: number) {
  const day = new Date();
  day.setDate(day.getDate() + offset);
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
}

function parsePrice(value: string) {
  const compact = value.replace(/\s/g, "").replace(",", ".");
  if (!compact) return 0;
  return /^(\d+\.?\d*|\.\d+)$/.test(compact) ? Number(compact) : null;
}

/** Distinct suggestions taken from the user's own gigs, most frequent first. */
function rank(options: ComboboxOption[]) {
  const seen = new Map<string, { option: ComboboxOption; count: number }>();
  for (const option of options) {
    if (!option.value) continue;
    const entry = seen.get(option.key);
    if (entry) entry.count += 1;
    else seen.set(option.key, { option, count: 1 });
  }
  return [...seen.values()].sort((a, b) => b.count - a.count).map((entry) => entry.option);
}

function Field({ id, label, error, hint, action, children }: { id: string; label: string; error?: string; hint?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex h-5 items-center justify-between gap-2"><label className="text-sm font-semibold text-slate-200" htmlFor={id}>{label}</label>{action}</div>
      <div className="relative">{children}</div>
      {error ? <p className="mt-1.5 text-xs text-rose-300" id={`${id}-help`} role="alert">{error}</p> : hint && <p className="mt-1.5 text-xs text-slate-400" id={`${id}-help`}>{hint}</p>}
    </div>
  );
}

export default function GigEditor({ gig, gigs, language, currency, onSave, onClose, labels }: GigEditorProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bandInputRef = useRef<HTMLInputElement>(null);
  const [initial] = useState<Draft>(() => ({
    bands: gig?.bands ?? [], bandInput: "", venue: gig?.venue ?? "", city: gig?.city ?? "", country: gig?.country ?? "",
    date: gig?.date.slice(0, 10) ?? "",
    price: gig?.price == null ? "" : String(gig.price).replace(".", language === "fr" ? "," : "."),
  }));
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // On touch screens, focusing a field would open the keyboard over the form.
    if (window.matchMedia("(pointer: fine)").matches) bandInputRef.current?.focus();
    else dialog.focus();
  }, []);

  const suggestions = useMemo(() => ({
    bands: rank(gigs.flatMap((item) => item.bands.map((band) => ({ key: normalize(band), value: band })))),
    venues: rank(gigs.map((item) => ({ key: JSON.stringify([item.venue, item.city, item.country].map((part) => normalize(part ?? ""))), value: item.venue, detail: [item.city, item.country].filter(Boolean).join(", ") }))),
    cities: rank(gigs.map((item) => ({ key: normalize(item.city ?? ""), value: item.city }))),
    countries: rank(gigs.map((item) => ({ key: normalize(item.country ?? ""), value: item.country }))),
  }), [gigs]);

  const currencySymbol = useMemo(() => new Intl.NumberFormat(language === "fr" ? "fr-FR" : "en-GB", { style: "currency", currency, currencyDisplay: "narrowSymbol" }).formatToParts(0).find((part) => part.type === "currency")?.value ?? currency, [language, currency]);

  function update(changes: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...changes }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(changes)) delete next[key === "bandInput" ? "bands" : key as FieldName];
      return next;
    });
  }

  /** Adds names without duplicates, reusing the spelling already known so stats stay grouped. */
  function withBands(names: string[]) {
    const result = [...draft.bands];
    for (const name of names) {
      if (result.some((band) => normalize(band) === normalize(name))) continue;
      result.push(suggestions.bands.find((option) => option.key === normalize(name))?.value ?? name);
    }
    return result;
  }

  function handleBandInput(value: string) {
    if (!value.includes(",")) { update({ bandInput: value }); return; }
    // Everything before the last comma is complete; the rest is still being typed.
    const lastComma = value.lastIndexOf(",");
    update({ bands: withBands(splitBands(value.slice(0, lastComma))), bandInput: value.slice(lastComma + 1).trimStart() });
  }

  function handleBandKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && draft.bandInput.trim()) {
      event.preventDefault();
      update({ bands: withBands(splitBands(draft.bandInput)), bandInput: "" });
    } else if (event.key === "Backspace" && !draft.bandInput && draft.bands.length) {
      update({ bands: draft.bands.slice(0, -1) });
    }
  }

  function requestClose() {
    if (saving) return;
    if (JSON.stringify(draft) !== JSON.stringify(initial) && !window.confirm(labels.discardGig)) return;
    dialogRef.current?.close();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const bands = withBands(splitBands(draft.bandInput));
    const price = parsePrice(draft.price);
    const nextErrors: Partial<Record<FieldName, string>> = {};
    if (!bands.length) nextErrors.bands = labels.artistsRequired;
    for (const field of ["venue", "city", "country", "date"] as const) if (!draft[field].trim()) nextErrors[field] = labels.fieldRequired;
    if (price === null) nextErrors.price = labels.priceInvalid;
    setErrors(nextErrors);
    setSaveError("");
    const firstError = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstError || price === null) { document.getElementById(`gig-${firstError}`)?.focus(); return; }

    setSaving(true);
    try {
      await onSave({ bands, date: draft.date, city: draft.city.trim(), country: draft.country.trim(), venue: draft.venue.trim(), price });
    } catch (cause) {
      setSaveError(cause instanceof Error && cause.message ? cause.message : labels.error);
      setSaving(false);
    }
  }

  const fieldProps = (field: FieldName, hasHint = false) => ({
    id: `gig-${field}`,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] || hasHint ? `gig-${field}-help` : undefined,
  });
  const inputClass = (field: FieldName) => `${INPUT} ${errors[field] ? BOX_ERROR : BOX_OK}`;

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby="gig-editor-title"
      onCancel={(event) => { event.preventDefault(); requestClose(); }}
      onClose={onClose}
      onMouseDown={(event) => { if (event.target === event.currentTarget) requestClose(); }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-none w-full max-w-none translate-y-0 overflow-visible rounded-t-3xl border border-white/15 bg-[#111a2b] p-0 text-slate-100 opacity-100 shadow-2xl shadow-black/50 outline-none transition duration-200 backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm starting:open:translate-y-6 starting:open:opacity-0 motion-reduce:transition-none sm:inset-0 sm:m-auto sm:h-fit sm:max-w-xl sm:rounded-3xl"
    >
      <form noValidate onSubmit={submit} className="flex max-h-[92dvh] flex-col sm:max-h-[90dvh]">
        <header className="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-7 sm:pt-7">
          <div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-indigo-300">{labels.greeting}</p><h2 className="mt-1 text-xl font-bold tracking-tight text-white" id="gig-editor-title">{gig ? labels.editGig : labels.add}</h2></div>
          <button className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-xl text-slate-300 transition hover:bg-white/10 hover:text-white" type="button" onClick={requestClose} aria-label={labels.close}>×</button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-6 pt-1 sm:px-7">
          <Field id="gig-bands" label={labels.artists} error={errors.bands} hint={labels.artistsHint}>
            <div className={`${BOX} flex min-h-12 cursor-text flex-wrap items-center gap-1.5 px-2 py-1.5 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-400/15 ${errors.bands ? BOX_ERROR : BOX_OK}`} onClick={(event) => { if (event.target === event.currentTarget) bandInputRef.current?.focus(); }}>
              {draft.bands.map((band) => <span className="inline-flex max-w-full items-center rounded-lg bg-indigo-400/20 pl-2.5 text-sm font-medium text-indigo-100" key={band}><span className="truncate">{band}</span><button className="grid size-8 shrink-0 place-items-center rounded-lg text-base text-indigo-200 transition hover:text-white" type="button" aria-label={`${labels.removeArtist} ${band}`} onClick={() => { update({ bands: draft.bands.filter((item) => item !== band) }); bandInputRef.current?.focus(); }}>×</button></span>)}
              <Combobox {...fieldProps("bands", true)} ref={bandInputRef} className="h-8 min-w-32 flex-1 bg-transparent px-2 text-white outline-none placeholder:text-slate-500" enterKeyHint="enter" placeholder={draft.bands.length ? "" : labels.artistsPlaceholder} value={draft.bandInput} options={suggestions.bands.filter((option) => !draft.bands.some((band) => normalize(band) === option.key))} onValueChange={handleBandInput} onPick={(option) => update({ bands: [...draft.bands, option.value], bandInput: "" })} onKeyDown={handleBandKeyDown} />
            </div>
          </Field>

          <Field id="gig-venue" label={labels.venue} error={errors.venue}>
            <Combobox {...fieldProps("venue")} className={inputClass("venue")} placeholder={labels.venuePlaceholder} value={draft.venue} options={suggestions.venues} onValueChange={(venue) => update({ venue })} onPick={(option) => {
              const known = gigs.find((item) => JSON.stringify([item.venue, item.city, item.country].map((part) => normalize(part ?? ""))) === option.key);
              update({ venue: option.value, ...(known ? { city: known.city ?? "", country: known.country ?? "" } : {}) });
            }} />
          </Field>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Field id="gig-city" label={labels.city} error={errors.city}>
              <Combobox {...fieldProps("city")} className={inputClass("city")} maxOptions={3} placeholder={labels.cityPlaceholder} value={draft.city} options={suggestions.cities} onValueChange={(city) => update({ city })} onPick={(option) => update({ city: option.value })} />
            </Field>
            <Field id="gig-country" label={labels.country} error={errors.country}>
              <Combobox {...fieldProps("country")} className={inputClass("country")} maxOptions={3} placeholder={labels.countryPlaceholder} value={draft.country} options={suggestions.countries} onValueChange={(country) => update({ country })} onPick={(option) => update({ country: option.value })} />
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
            <Field id="gig-date" label={labels.date} error={errors.date} action={<span className="flex gap-1">
              {([[labels.yesterday, -1], [labels.today, 0]] as const).map(([label, offset]) => <button className="-my-1 rounded-lg px-2 py-1 text-xs! font-semibold! text-indigo-300 transition hover:bg-indigo-400/15 hover:text-white" type="button" key={offset} onClick={() => update({ date: isoDay(offset) })}>{label}</button>)}
            </span>}>
              <input {...fieldProps("date")} className={`${inputClass("date")} appearance-none text-left`} type="date" value={draft.date} onChange={(event) => update({ date: event.target.value })} />
            </Field>
            <Field id="gig-price" label={labels.price} error={errors.price} hint={labels.priceHint}>
              <input {...fieldProps("price", true)} className={`${inputClass("price")} pr-14`} type="text" inputMode="decimal" autoComplete="off" placeholder="0" value={draft.price} onChange={(event) => update({ price: event.target.value })} />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-slate-400" aria-hidden="true">{currencySymbol}</span>
            </Field>
          </div>
        </div>

        <footer className="border-t border-white/10 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pb-5">
          {saveError && <p className="mb-3 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200" role="alert">{saveError}</p>}
          <div className="flex justify-end gap-3">
            <button className="inline-flex h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm! font-semibold! text-slate-300 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-60" type="button" disabled={saving} onClick={requestClose}>{labels.cancel}</button>
            <button className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-indigo-500 px-5 text-sm! font-semibold! text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-400 disabled:cursor-wait disabled:opacity-60 sm:flex-none" type="submit" disabled={saving}>{saving ? labels.savingGig : gig ? labels.update : labels.create}</button>
          </div>
        </footer>
      </form>
    </dialog>
  );
}
