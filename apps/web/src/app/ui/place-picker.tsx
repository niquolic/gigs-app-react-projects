"use client";

import { useId, useState } from "react";
import { api, type Place } from "../../lib/api";
import { errorMessage } from "../../lib/error-message";
import { placeDetail } from "../../lib/places";
import { useAction } from "../../lib/use-action";
import { useSuggestions } from "../../lib/use-suggestions";
import { useDashboard } from "../(member)/dashboard-shell";
import Alert from "./alert";
import Button from "./button";
import Combobox, { type ComboboxOption } from "./combobox";
import Field, { BOX_OK, INPUT } from "./field";

type PlacePickerProps = {
  label: string;
  /** Likely cities, to pick in one click. */
  candidates?: Place[];
  /** Saves the city. */
  onPick: (place: Place) => Promise<void>;
};

/** Search of a city in the list of the server. Picking one saves it at once. */
export default function PlacePicker({ label, candidates = [], onPick }: PlacePickerProps) {
  const { t, preferences: { language } } = useDashboard();
  const id = useId();
  const [text, setText] = useState("");
  const found = useSuggestions(text.trim(), api.searchCities);
  const { busy, error, run } = useAction();

  const toOption = (place: Place): ComboboxOption & { place: Place } => ({ key: String(place.id), value: place.name, detail: placeDetail(place, language), place });
  const pick = (place: Place) => void run(async () => { await onPick(place); setText(""); });

  return (
    <div className="grid gap-4">
      {candidates.length > 0 && <div className="flex flex-wrap gap-2.5">{candidates.map((place) => <Button key={place.id} variant="secondary" size="small" disabled={busy} onClick={() => pick(place)}>{place.name}, {placeDetail(place, language)}</Button>)}</div>}
      <Field id={id} label={label} hint={t.searchCityHint}>
        <Combobox id={id} className={`${INPUT} ${BOX_OK}`} aria-describedby={`${id}-help`} placeholder={t.searchCityPlaceholder} maxLength={100} disabled={busy} filtered={false} maxOptions={8} value={text} options={text.trim().length < 2 ? [] : found.map(toOption)} onValueChange={setText} onPick={({ place }) => pick(place)} />
      </Field>
      {error !== null && <Alert>{errorMessage(error, t)}</Alert>}
    </div>
  );
}
