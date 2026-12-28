"use client";

import { useMemo, useState } from "react";
import type { Gig } from "../../../../lib/api";
import { normalize } from "../../../../lib/text";
import Button, { ButtonLink } from "../../../ui/button";
import Container from "../../../ui/container";
import { BOX_OK, INPUT } from "../../../ui/field";
import FirstGigs from "../../../ui/first-gigs";
import GigRow from "../../../ui/gig-row";
import PageHeader from "../../../ui/page-header";
import Select from "../../../ui/select";
import { useDashboard } from "../../dashboard-shell";

const NO_FILTERS = { search: "", year: "", artist: "", venue: "", rating: "" };
const UNRATED = "none";
/** Gigs shown for each year, until the user asks for the others. */
const YEAR_PREVIEW = 6;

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
    <Select aria-label={label} value={filters[name]} onChange={(event) => setFilters((current) => ({ ...current, [name]: event.target.value }))}>
      <option value="">{label}</option>
      {choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
    </Select>
  );
  const plain = (values: string[]) => values.map((value) => ({ value, label: value }));

  const count = (total: number) => `${total} ${total === 1 ? t.gigCountOne : t.gigCount}`;

  if (gigs.length === 0) return <PageHeader title={t.navGigs} subtitle={t.noGigs}><FirstGigs /></PageHeader>;

  return (
    <>
      <PageHeader
        title={<>{t.navGigs} <span className="mt-1 block text-[1.7rem] sm:text-[2.75rem]" role="status">{count(results.length)}</span></>}
        action={<div className="flex flex-wrap gap-2.5">
          <ButtonLink variant="secondary" size="large" href="/dashboard/import">{t.importGigs}</ButtonLink>
          <Button size="large" onClick={openCreate}>{t.add}</Button>
        </div>}
      >
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3" role="search">
          <input className={`${INPUT} ${BOX_OK} max-lg:col-span-2`} type="search" aria-label={t.search} placeholder={t.searchPlaceholder} value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} />
          {select("year", t.allYears, plain(options.years))}
          {select("rating", t.allRatings, [...[5, 4, 3, 2, 1].map((rating) => ({ value: String(rating), label: rating === 5 ? "5 / 5" : `${rating} / 5 ${t.andMore}` })), { value: UNRATED, label: t.unrated }])}
          {select("artist", t.allArtists, plain(options.artists))}
          {select("venue", t.allVenues, plain(options.venues))}
          <div className="max-lg:col-span-2"><Select aria-label={t.sort} value={sort} onChange={(event) => setSort(event.target.value as keyof typeof SORTS)}>
            <option value="recent">{t.sortRecent}</option>
            <option value="oldest">{t.sortOldest}</option>
            <option value="rating">{t.sortRating}</option>
          </Select></div>
        </div>
        {filtered && <Button variant="link" className="mt-2.5 min-h-11" onClick={() => setFilters(NO_FILTERS)}>{t.resetFilters}</Button>}
      </PageHeader>
      <Container className="grid gap-12 pt-10 sm:gap-14 sm:pt-12">
        {results.length === 0 ? <p className="border-2 border-dashed px-4 py-14 text-center text-lg">{t.noMatch}</p>
          // The best rated ones first are not in the order of the years.
          : sort === "rating" ? <div className="grid gap-2.5">{results.map((gig) => <GigRow gig={gig} key={gig.id} />)}</div>
          : byYear(results).map(({ year, items }) => <YearOfGigs key={year} year={year} gigs={items} count={count(items.length)} more={t.more} folded={!filtered} />)}
      </Container>
    </>
  );
}

function byYear(gigs: Gig[]) {
  const years: { year: string; items: Gig[] }[] = [];
  for (const gig of gigs) {
    const year = gig.date.slice(0, 4);
    if (years.at(-1)?.year === year) years.at(-1)!.items.push(gig);
    else years.push({ year, items: [gig] });
  }
  return years;
}

/** Gigs of one year, beside its name. When `folded`, only the first ones show at once. */
function YearOfGigs({ year, gigs, count, more, folded }: { year: string; gigs: Gig[]; count: string; more: string; folded: boolean }) {
  const [open, setOpen] = useState(false);
  // One hidden gig would take as much room as the button.
  const cut = folded && !open && gigs.length > YEAR_PREVIEW + 1;
  return (
    <section className="grid gap-x-8 gap-y-4 lg:grid-cols-[12.5rem_minmax(0,1fr)]">
      <h2 className="type-title self-start text-[2.75rem] max-lg:flex max-lg:items-baseline max-lg:justify-between lg:sticky lg:top-6 lg:text-[3.5rem]">{year} <span className="type-print block text-base tracking-normal">{count}</span></h2>
      <div className="grid gap-2.5">
        {(cut ? gigs.slice(0, YEAR_PREVIEW) : gigs).map((gig) => <GigRow gig={gig} year={false} key={gig.id} />)}
        {cut && <Button variant="link" className="min-h-11 justify-self-start" onClick={() => setOpen(true)}>{more} ({gigs.length - YEAR_PREVIEW})</Button>}
      </div>
    </section>
  );
}
