"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { Gig, GigValues } from "../../lib/api";
import { bandSplitter } from "../../lib/band-names";
import { errorMessage } from "../../lib/error-message";
import { isUpcoming, isoDay } from "../../lib/format";
import type { Messages } from "../../lib/messages";
import { normalize } from "../../lib/text";
import Alert from "./alert";
import type { AttendedConcert } from "./attendance-button";
import Button from "./button";
import Dialog from "./dialog";
import Field, { BOX, BOX_ERROR, BOX_OK, FOCUS, INPUT } from "./field";
import GigPreview from "./gig-preview";
import Icon from "./line-icon";
import RatingInput from "./rating-input";
import SharedCombobox, { nameOption, venueOption, type SharedOption } from "./shared-combobox";

type FieldName = "bands" | "venue" | "city" | "country" | "date" | "price";
type Draft = { bands: string[]; bandInput: string; venue: string; city: string; country: string; date: string; price: string; rating: number | null; review: string };

type GigEditorProps = {
  gig: Gig | null;
  /** Fills a new gig with the concert of someone else. */
  copied?: AttendedConcert | null;
  gigs: Gig[];
  language: AppLanguage;
  currency: string;
  onSave: (values: GigValues) => Promise<void>;
  /** Only for a gig that is already saved. */
  onDelete?: () => void;
  onClose: () => void;
  labels: Messages;
};

const FIELD_ORDER: FieldName[] = ["bands", "venue", "city", "country", "date", "price"];

const splitBands = (value: string) => bandSplitter([])(value).bands;

function parsePrice(value: string) {
  const compact = value.replace(/\s/g, "").replace(",", ".");
  if (!compact) return 0;
  return /^(\d+\.?\d*|\.\d+)$/.test(compact) ? Number(compact) : null;
}

/** Distinct suggestions taken from the user's own gigs, most frequent first. */
function rank(options: SharedOption[]) {
  const seen = new Map<string, { option: SharedOption; count: number }>();
  for (const option of options) {
    if (!option.value) continue;
    const entry = seen.get(option.key);
    if (entry) entry.count += 1;
    else seen.set(option.key, { option, count: 1 });
  }
  return [...seen.values()].sort((a, b) => b.count - a.count).map((entry) => entry.option);
}

export default function GigEditor({ gig, copied, gigs, language, currency, onSave, onDelete, onClose, labels }: GigEditorProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bandInputRef = useRef<HTMLInputElement>(null);
  const [initial] = useState<Draft>(() => {
    const concert = gig ?? copied;
    return {
      bands: concert?.bands ?? [], bandInput: "", venue: concert?.venue ?? "", city: concert?.city ?? "", country: concert?.country ?? "",
      date: concert?.date.slice(0, 10) ?? "",
      price: gig?.price == null ? "" : String(gig.price).replace(".", language === "fr" ? "," : "."),
      rating: gig?.rating ?? null, review: gig?.review ?? "",
    };
  });
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // On touch screens, focusing a field would open the keyboard over the form.
    if (window.matchMedia("(pointer: fine)").matches) bandInputRef.current?.focus();
    else dialogRef.current?.focus();
  }, []);

  const suggestions = useMemo(() => ({
    bands: rank(gigs.flatMap((item) => item.bands.map(nameOption))),
    venues: rank(gigs.map((item) => venueOption({ name: item.venue ?? "", city: item.city ?? "", country: item.country ?? "" }))),
    cities: rank(gigs.map((item) => nameOption(item.city ?? ""))),
    countries: rank(gigs.map((item) => nameOption(item.country ?? ""))),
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
    // A quote opens a name that may hold a comma: it is read with Enter.
    if (!value.includes(",") || value.trimStart().startsWith('"')) { update({ bandInput: value }); return; }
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
      await onSave({ bands, date: draft.date, city: draft.city.trim(), country: draft.country.trim(), venue: draft.venue.trim(), price, rating: upcoming ? null : draft.rating, review: upcoming ? null : draft.review.trim() || null });
    } catch (cause) {
      setSaveError(errorMessage(cause, labels));
      setSaving(false);
    }
  }

  const upcoming = isUpcoming(draft.date);

  const fieldProps = (field: FieldName, hasHint = false) => ({
    id: `gig-${field}`,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] || hasHint ? `gig-${field}-help` : undefined,
  });
  const inputClass = (field: FieldName) => `${INPUT} ${errors[field] ? BOX_ERROR : BOX_OK}`;

  return (
    <Dialog dialogRef={dialogRef} title={gig ? labels.editGig : labels.add} closeLabel={labels.close} onRequestClose={requestClose} onClose={onClose} aside={<GigPreview gig={{ ...draft, bands: draft.bands.length || !draft.bandInput.trim() ? draft.bands : [draft.bandInput.trim()], price: parsePrice(draft.price), rating: upcoming ? null : draft.rating }} language={language} currency={currency} labels={labels} />}>
      <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-6 pt-1 sm:px-8">
          <Field id="gig-bands" label={labels.artists} error={errors.bands} hint={labels.artistsHint}>
            <div className={`${BOX} flex min-h-13 cursor-text flex-wrap items-center gap-1.5 px-1.5 py-1 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-fg ${errors.bands ? BOX_ERROR : BOX_OK}`} onClick={(event) => { if (event.target === event.currentTarget) bandInputRef.current?.focus(); }}>
              {draft.bands.map((band) => <span className="inline-flex max-w-full items-center bg-action pl-3 text-on-action" key={band}><span className="truncate">{band}</span><button className="grid size-9 shrink-0 cursor-pointer place-items-center focus-visible:-outline-offset-3" type="button" aria-label={`${labels.removeArtist} ${band}`} onClick={() => { update({ bands: draft.bands.filter((item) => item !== band) }); bandInputRef.current?.focus(); }}><Icon name="close" className="size-3.5" /></button></span>)}
              <SharedCombobox {...fieldProps("bands", true)} ref={bandInputRef} className="h-9 min-w-32 flex-1 bg-transparent px-2 outline-none placeholder:font-medium placeholder:text-on-field/65" enterKeyHint="enter" placeholder={draft.bands.length ? "" : labels.artistsPlaceholder} value={draft.bandInput} kind="artists" own={suggestions.bands} excluded={draft.bands.map(normalize)} onValueChange={handleBandInput} onPick={(option) => update({ bands: [...draft.bands, option.value], bandInput: "" })} onKeyDown={handleBandKeyDown} />
            </div>
          </Field>

          <Field id="gig-venue" label={labels.venue} error={errors.venue}>
            <SharedCombobox {...fieldProps("venue")} className={inputClass("venue")} placeholder={labels.venuePlaceholder} value={draft.venue} kind="venues" own={suggestions.venues} onValueChange={(venue) => update({ venue })} onPick={(option) => update({ venue: option.value, city: option.city ?? "", country: option.country ?? "" })} />
          </Field>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Field id="gig-city" label={labels.city} error={errors.city}>
              <SharedCombobox {...fieldProps("city")} className={inputClass("city")} maxOptions={3} placeholder={labels.cityPlaceholder} value={draft.city} kind="cities" own={suggestions.cities} onValueChange={(city) => update({ city })} onPick={(option) => update({ city: option.value })} />
            </Field>
            <Field id="gig-country" label={labels.country} error={errors.country}>
              <SharedCombobox {...fieldProps("country")} className={inputClass("country")} maxOptions={3} placeholder={labels.countryPlaceholder} value={draft.country} kind="countries" own={suggestions.countries} onValueChange={(country) => update({ country })} onPick={(option) => update({ country: option.value })} />
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
            <Field id="gig-date" label={labels.date} error={errors.date} action={<span className="flex gap-3">
              {([[labels.yesterday, -1], [labels.today, 0]] as const).map(([label, offset]) => <Button variant="chip" className="-my-2 py-2" key={offset} onClick={() => update({ date: isoDay(offset) })}>{label}</Button>)}
            </span>}>
              <input {...fieldProps("date")} className={`${inputClass("date")} appearance-none text-left`} type="date" value={draft.date} onChange={(event) => update({ date: event.target.value })} />
            </Field>
            <Field id="gig-price" label={labels.price} error={errors.price} hint={labels.priceHint}>
              <input {...fieldProps("price", true)} className={`${inputClass("price")} pr-14`} type="text" inputMode="decimal" autoComplete="off" placeholder="0" value={draft.price} onChange={(event) => update({ price: event.target.value })} />
              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center font-bold text-on-field" aria-hidden="true">{currencySymbol}</span>
            </Field>
          </div>

          {upcoming ? <p className="border-2 border-dashed px-4 py-3">{labels.afterGig}</p> : <>
            <RatingInput value={draft.rating} onChange={(rating) => update({ rating })} language={language} labels={labels} />
            <Field id="gig-review" label={labels.review}>
              <textarea id="gig-review" className={`${BOX} ${BOX_OK} ${FOCUS} block min-h-26 resize-y px-3.5 py-3`} maxLength={2000} placeholder={labels.reviewPlaceholder} value={draft.review} onChange={(event) => update({ review: event.target.value })} />
            </Field>
          </>}
        </div>

        <footer className="border-t-2 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 sm:pb-6">
          {saveError && <Alert className="mb-3">{saveError}</Alert>}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {onDelete && <Button variant="link" className="min-h-11 max-sm:w-full max-sm:order-last sm:mr-auto" disabled={saving} onClick={onDelete}>{labels.delete}</Button>}
            <Button variant="secondary" size="large" className={onDelete ? "" : "sm:ml-auto"} disabled={saving} onClick={requestClose}>{labels.cancel}</Button>
            <Button size="large" className="flex-1 sm:flex-none" type="submit" disabled={saving}>{saving ? labels.savingGig : gig ? labels.update : labels.create}</Button>
          </div>
        </footer>
      </form>
    </Dialog>
  );
}
