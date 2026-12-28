"use client";

import { useState, type FormEvent } from "react";
import { noPlaces, type Places } from "../../lib/gig-import";
import type { Messages } from "../../lib/messages";
import { normalize } from "../../lib/text";
import Button from "./button";
import { BOX_OK, INPUT as BOX, LABEL } from "./field";
import Section from "./section";
import SharedCombobox, { type SharedOption } from "./shared-combobox";

type ImportPlacesProps = {
  /** Names as they are in the file, without duplicates. */
  venues: string[];
  cities: string[];
  onComplete: (places: Places) => void;
  labels: Messages;
};

const INPUT = `${BOX} ${BOX_OK}`;
const NO_NAMES: SharedOption[] = [];

/** Asks once for the city of each venue and the country of each city, instead of once per gig. */
export default function ImportPlaces({ venues, cities, onComplete, labels }: ImportPlacesProps) {
  const [venueCities, setVenueCities] = useState<Record<string, string>>({});
  const [venueCountries, setVenueCountries] = useState<Record<string, string>>({});
  const [cityCountries, setCityCountries] = useState<Record<string, string>>({});
  const [everywhere, setEverywhere] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const places = noPlaces();
    for (const venue of venues) {
      const city = venueCities[venue]?.trim();
      const country = venueCountries[venue]?.trim() || everywhere.trim();
      if (city) places.venues.set(normalize(venue), { city, country });
    }
    for (const city of cities) {
      const country = cityCountries[city]?.trim() || everywhere.trim();
      if (country) places.countries.set(normalize(city), country);
    }
    onComplete(places);
  }

  const input = (kind: "cities" | "countries", name: string, answers: Record<string, string>, setAnswers: (answers: Record<string, string>) => void) => {
    const label = kind === "cities" ? labels.city : labels.country;
    const change = (value: string) => setAnswers({ ...answers, [name]: value });
    return (
      <span className="relative block min-w-0 flex-1">
        <SharedCombobox className={INPUT} aria-label={`${label}, ${name}`} placeholder={(kind === "countries" && everywhere) || label} maxOptions={3} kind={kind} own={NO_NAMES} value={answers[name] ?? ""} onValueChange={change} onPick={(option) => change(option.value)} />
      </span>
    );
  };
  const group = (title: string, names: string[], controls: (name: string) => React.ReactNode) => names.length > 0 && (
    <fieldset className="min-w-0">
      <legend className={`mb-2 ${LABEL}`}>{title} ({names.length})</legend>
      <ul className="space-y-2.5">
        {names.map((name) => <li className="flex flex-col gap-2 border-t-2 pt-2.5 sm:flex-row sm:items-center" key={name}><span className="min-w-0 flex-1 truncate font-semibold">{name}</span><span className="flex min-w-0 gap-2 sm:flex-[2]">{controls(name)}</span></li>)}
      </ul>
    </fieldset>
  );

  return (
    <Section tone="pink" title={labels.placesTitle}>
      <form onSubmit={submit}>
        <p className="mb-5 leading-snug">{labels.placesHint}</p>
        <label className={`mb-6 block max-w-sm ${LABEL}`}>{labels.sameCountry}
          <span className="relative mt-1.5 block"><SharedCombobox className={INPUT} placeholder={labels.countryPlaceholder} maxOptions={3} kind="countries" own={NO_NAMES} value={everywhere} onValueChange={setEverywhere} onPick={(option) => setEverywhere(option.value)} /></span>
        </label>
        <div className="space-y-6">
          {group(labels.citiesWithoutCountry, cities, (city) => input("countries", city, cityCountries, setCityCountries))}
          {group(labels.venuesWithoutCity, venues, (venue) => <>{input("cities", venue, venueCities, setVenueCities)}{input("countries", venue, venueCountries, setVenueCountries)}</>)}
        </div>
        <Button className="mt-5 w-full sm:w-auto" size="large" type="submit">{labels.applyPlaces}</Button>
      </form>
    </Section>
  );
}
