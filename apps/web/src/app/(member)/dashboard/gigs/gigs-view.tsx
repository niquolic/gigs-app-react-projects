"use client";

import { useMemo, useState } from "react";
import type { Gig } from "../../../../lib/api";
import { normalize } from "../../../../lib/text";
import Button, { ButtonLink } from "../../../ui/button";
import { BOX, BOX_OK, FOCUS } from "../../../ui/field";
import FirstGigs from "../../../ui/first-gigs";
import GigRow from "../../../ui/gig-row";
import { PageTitle, SURFACE } from "../../../ui/panel";
import Select from "../../../ui/select";
import { useDashboard } from "../../dashboard-shell";

const NO_FILTERS = { search: "", year: "", artist: "", venue: "", rating: "" };
const UNRATED = "none";
const FIELD = `${BOX} ${BOX_OK} ${FOCUS} h-11 min-w-0 px-3 sm:text-sm`;

const venueLabel = (gig: Gig) => [gig.venue, gig.city].filter(Boolean).join(", ");

const SORTS = {
  recent: (a: Gig, b: Gig) => b.date.localeCompare(a.date),
  oldest: (a: Gig, b: Gig) => a.date.localeCompare(b.date),
  rating: (a: Gig, b: Gig) => (b.rating ?? 0) - (a.rating ?? 0) || b.date.localeCompare(a.date),
};

export default function GigsView() {
  const { gigs, preferences: { language }, t, openCreate } = useDashboard();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState<keyof typeof SORTS>("recent");
  const filtered = Object.values(filters).some(Boolean);

  const options = useMemo(() => {
    const distinct = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, language));
    return {
      years: distinct(gigs.map((gig) => gig.date.slice(0, 4))).reverse(),
      artists: distinct(gigs.flatMap((gig) => gig.bands)),
      venues: distinct(gigs.map(venueLabel)),
    };
  }, [gigs, language]);

  const results = useMemo(() => {
    const words = normalize(filters.search).split(/\s+/).filter(Boolean);
    return gigs.filter((gig) => {
      const text = normalize([...gig.bands, gig.venue, gig.city, gig.country].join(" "));
      return words.every((word) => text.includes(word))
        && (!filters.year || gig.date.startsWith(filters.year))
        && (!filters.artist || gig.bands.includes(filters.artist))
        && (!filters.venue || venueLabel(gig) === filters.venue)
        && (!filters.rating || (filters.rating === UNRATED ? gig.rating == null : (gig.rating ?? 0) >= Number(filters.rating)));
    }).sort(SORTS[sort]);
  }, [gigs, filters, sort]);

  const select = (name: "year" | "artist" | "venue" | "rating", label: string, choices: { value: string; label: string }[]) => (
    <Select className={FIELD} aria-label={label} value={filters[name]} onChange={(event) => setFilters((current) => ({ ...current, [name]: event.target.value }))}>
      <option value="">{label}</option>
      {choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
    </Select>
  );
  const plain = (values: string[]) => values.map((value) => ({ value, label: value }));

  return (
    <>
      <PageTitle title={t.navGigs} subtitle={t.gigsSubtitle} action={gigs.length > 0 && <div className="flex w-full gap-2 sm:w-auto sm:gap-3">
        <ButtonLink variant="secondary" size="medium" href="/dashboard/import">{t.importGigs}</ButtonLink>
        <Button size="medium" className="flex-1" onClick={openCreate}>＋ {t.add}</Button>
      </div>} />
      {gigs.length === 0 ? <>
        <p className="mb-4 text-sm text-slate-400">{t.noGigs}</p>
        <FirstGigs />
      </> : <>
        <div className="mb-4 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-6" role="search">
          <input className={`${FIELD} col-span-2`} type="search" aria-label={t.search} placeholder={t.searchPlaceholder} value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} />
          {select("year", t.allYears, plain(options.years))}
          {select("rating", t.allRatings, [...[5, 4, 3, 2, 1].map((stars) => ({ value: String(stars), label: stars === 5 ? "5 ★" : `${stars} ★ ${t.andMore}` })), { value: UNRATED, label: t.unrated }])}
          {select("artist", t.allArtists, plain(options.artists))}
          {select("venue", t.allVenues, plain(options.venues))}
        </div>
        <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="text-sm text-slate-400" role="status"><strong className="font-semibold text-white">{results.length}</strong> {results.length === 1 ? t.gigCountOne : t.gigCount}{filtered && <Button variant="link" className="ml-3 py-2" onClick={() => setFilters(NO_FILTERS)}>{t.resetFilters}</Button>}</p>
          <Select className={`${FIELD} w-auto!`} aria-label={t.sort} value={sort} onChange={(event) => setSort(event.target.value as keyof typeof SORTS)}>
            <option value="recent">{t.sortRecent}</option>
            <option value="oldest">{t.sortOldest}</option>
            <option value="rating">{t.sortRating}</option>
          </Select>
        </div>
        {results.length === 0
          ? <p className="rounded-2xl border border-white/10 px-4 py-12 text-center text-sm text-slate-400">{t.noMatch}</p>
          : <div className={`${SURFACE} px-4 sm:px-6 [&>article:first-child]:border-t-0`}>{results.map((gig) => <GigRow gig={gig} key={gig.id} />)}</div>}
      </>}
    </>
  );
}
