"use client";

import { useEffect, useState } from "react";
import { api, type SuggestionKind, type VenueSuggestion } from "../../lib/api";
import { normalize } from "../../lib/text";
import Combobox, { type ComboboxOption, type ComboboxProps } from "./combobox";

export type SharedOption = ComboboxOption & { city?: string; country?: string };

const MIN_LENGTH = 2;
const DELAY_MS = 200;
const MAX_OPTIONS = 5;
/** Kept for the names entered by other people when the user has many matches of their own. */
const SHARED_ROOM = 2;

export const nameOption = (name: string): SharedOption => ({ key: normalize(name), value: name });

export const venueOption = ({ name, city, country }: VenueSuggestion): SharedOption => ({
  key: JSON.stringify([name, city, country].map(normalize)), value: name, city, country,
  detail: [city, country].filter(Boolean).join(", "),
});

const search = async (kind: SuggestionKind, text: string, signal: AbortSignal) =>
  (kind === "venues" ? (await api.suggestVenues(text, signal)).map(venueOption) : (await api.suggestNames(kind, text, signal)).map(nameOption));

type SharedComboboxProps = Omit<ComboboxProps<SharedOption>, "options"> & {
  kind: SuggestionKind;
  /** Names of the user, shown first. */
  own: SharedOption[];
  /** Keys that must not be suggested. */
  excluded?: string[];
};

/** Text field that suggests the names of the user, then those entered by everyone. */
export default function SharedCombobox({ kind, own, excluded = [], maxOptions = MAX_OPTIONS, value, onValueChange, onPick, ...props }: SharedComboboxProps) {
  const [typing, setTyping] = useState(false);
  const [shared, setShared] = useState<SharedOption[]>([]);
  const query = typing ? value.trim() : "";

  useEffect(() => {
    if (query.length < MIN_LENGTH) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      // Only a help: the names of the user stay available if this fails.
      search(kind, query, controller.signal).then((found) => { if (!controller.signal.aborted) setShared(found); }).catch(() => undefined);
    }, DELAY_MS);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [kind, query]);

  const matching = own.filter((option) => normalize(option.value).includes(normalize(value)));
  const known = new Set([...excluded, ...matching.map((option) => option.key)]);
  const others = shared.filter((option) => !known.has(option.key) && normalize(option.value).includes(normalize(value)));
  const mine = matching.filter((option) => !excluded.includes(option.key));

  const ownRoom = maxOptions - SHARED_ROOM;

  return <Combobox
    {...props}
    maxOptions={maxOptions}
    value={value}
    options={[...mine.slice(0, ownRoom), ...others, ...mine.slice(ownRoom)]}
    onValueChange={(text) => { setTyping(true); onValueChange(text); }}
    onPick={(option) => { setTyping(false); onPick(option); }}
  />;
}
