"use client";

import { useState, type ReactNode } from "react";
import { api, type ConcertMap, type Gig, type MapCity, type PlaceName, type UnplacedCity } from "../../../../lib/api";
import { errorMessage } from "../../../../lib/error-message";
import { formatGigDate, isUpcoming } from "../../../../lib/format";
import { countryName, earthTours, formatDistance, placeDetail } from "../../../../lib/places";
import { useAction } from "../../../../lib/use-action";
import Alert from "../../../ui/alert";
import Button from "../../../ui/button";
import Columns from "../../../ui/columns";
import Container from "../../../ui/container";
import Figures from "../../../ui/figures";
import FirstGigs from "../../../ui/first-gigs";
import GigRow from "../../../ui/gig-row";
import PageHeader from "../../../ui/page-header";
import PlacePicker from "../../../ui/place-picker";
import PremiumPage from "../../../ui/premium-page";
import RankingList, { type Entry } from "../../../ui/ranking-list";
import Section from "../../../ui/section";
import WorldMap from "../../../ui/world-map";
import { useDashboard } from "../../dashboard-shell";

const LINK = "font-bold underline underline-offset-4 hover:decoration-3";
/** Length of a list before "show more". */
const FIRST_ENTRIES = 10;

type Reload = () => Promise<void>;

export default function ConcertMapView() {
  const { gigs, t } = useDashboard();
  if (gigs.every((gig) => isUpcoming(gig.date))) return <PageHeader title={t.mapTitle} subtitle={t.noStats}>{gigs.length === 0 && <FirstGigs />}</PageHeader>;
  return <PremiumPage title={t.mapTitle} load={api.getMap}>{(map, reload) => <ConcertMapContent map={map} reload={reload} />}</PremiumPage>;
}

const keyOf = (city: MapCity) => String(city.place.id);
/** Past gigs in a city, as it was written in them. */
const gigsIn = (gigs: Gig[], names: PlaceName[]) => gigs.filter((gig) => !isUpcoming(gig.date) && names.some(({ city, country }) => city === (gig.city ?? null) && country === (gig.country ?? null)));

function ConcertMapContent({ map: { cities, countries, home, travelled, unplaced }, reload }: { map: ConcertMap; reload: Reload }) {
  const { preferences: { language }, t } = useDashboard();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [codes, setCodes] = useState({ countries, list: countries.map(({ code }) => code) });
  // The same list as long as the countries do: the outlines are long to draw.
  if (codes.countries !== countries) setCodes({ countries, list: countries.map(({ code }) => code) });

  const selected = cities.find((city) => keyOf(city) === selectedKey);
  const farthest = cities.reduce<MapCity | null>((best, city) => ((city.distance ?? 0) > (best?.distance ?? 0) ? city : best), null);
  const tours = travelled === null ? null : earthTours(travelled, language);
  const withoutHome = home ? undefined : t.chooseHomeFirst;

  return (
    <>
      <PageHeader title={t.mapTitle} subtitle={t.mapSubtitle}>
        <WorldMap places={cities.map((city) => ({ ...city.place, key: keyOf(city), name: city.name, count: city.gigs }))} countries={codes.list} home={home} selected={selectedKey} onSelect={setSelectedKey} labels={{ map: t.mapOfWorld, zoomIn: t.zoomIn, zoomOut: t.zoomOut, showAll: t.showAll }} />
      </PageHeader>
      <Container className="grid gap-12 pt-8 sm:gap-16 sm:pt-10">
        {selected && <SelectedCity key={selectedKey} city={selected} reload={reload} onClose={() => setSelectedKey(null)} />}
        <Figures items={[
          { label: t.citiesSeen, value: cities.length },
          { label: t.countriesSeen, value: countries.length },
          { label: t.travelled, value: travelled === null ? "–" : formatDistance(travelled, language), detail: tours ? `${tours} ${t.earthTours}` : withoutHome },
          { label: t.farthestGig, value: farthest?.name ?? "–", detail: farthest?.distance ? formatDistance(farthest.distance, language) : withoutHome },
        ]} />
        {!home && <HomeSection home={home} reload={reload} />}
        {unplaced.length > 0 && <Section title={t.toPlaceTitle}>
          <p className="-mt-1 mb-5 max-w-3xl leading-snug">{t.toPlaceHint}</p>
          <div className="grid items-start gap-3.5 md:grid-cols-2">{unplaced.map((item) => <CityToPlace key={JSON.stringify(item.name)} item={item} reload={reload} />)}</div>
        </Section>}
        <Columns aside={<>
          {home && <HomeSection home={home} reload={reload} />}
          <LongRanking title={t.countriesSeen} entries={countries.map(({ code, gigs }) => ({ key: code, name: countryName(code, language), count: gigs }))} />
        </>}>
          <LongRanking title={t.citiesSeen} entries={cities.map((city) => ({
            key: keyOf(city), name: city.name, count: city.gigs,
            detail: [countryName(city.place.countryCode, language), city.distance === null ? "" : formatDistance(city.distance, language)].filter(Boolean).join(" · "),
            // The map and the gigs of the city are at the top of the page.
            onSelect: () => { setSelectedKey(keyOf(city)); window.scrollTo(0, 0); },
          }))} />
        </Columns>
        <p className="text-sm text-soft">{t.mapCredits} <a className={LINK} href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> (<a className={LINK} href="https://www.geonames.org/">geonames.org</a>). {t.mapBackground}</p>
      </Container>
    </>
  );
}

/** Start of a list, then all of it on request. */
function Shortened<T>({ items, children }: { items: T[]; children: (shown: T[]) => ReactNode }) {
  const { t } = useDashboard();
  const [open, setOpen] = useState(false);
  return (
    <>
      {children(open ? items : items.slice(0, FIRST_ENTRIES))}
      {!open && items.length > FIRST_ENTRIES && <Button variant="link" className="min-h-11 justify-self-start pt-2" onClick={() => setOpen(true)}>{t.more}</Button>}
    </>
  );
}

function LongRanking({ title, entries }: { title: string; entries: Entry[] }) {
  if (entries.length === 0) return null;
  return <Section size="small" title={title}><Shortened items={entries}>{(shown) => <RankingList entries={shown} />}</Shortened></Section>;
}

function GigRows({ names }: { names: PlaceName[] }) {
  const { gigs } = useDashboard();
  return <Shortened items={gigsIn(gigs, names)}>{(shown) => <div className="grid gap-2.5">{shown.map((gig) => <GigRow year key={gig.id} gig={gig} />)}</div>}</Shortened>;
}

function SelectedCity({ city, reload, onClose }: { city: MapCity; reload: Reload; onClose: () => void }) {
  const { preferences: { language }, t } = useDashboard();
  const [correcting, setCorrecting] = useState(false);
  const facts = [
    countryName(city.place.countryCode, language), `${city.gigs} ${city.gigs === 1 ? t.gigCountOne : t.gigCount}`, city.distance === null ? "" : formatDistance(city.distance, language),
    `${t.lastGigThere} ${formatGigDate(city.lastGig, language, { day: "numeric", month: "long", year: "numeric" })}`,
  ];
  return (
    <Section title={city.name} action={<Button variant="secondary" size="small" onClick={onClose}>{t.close}</Button>}>
      <div className="grid gap-5">
        <p className="type-print" role="status">{facts.filter(Boolean).join(" · ")}</p>
        <GigRows names={city.writtenAs} />
        {correcting
          ? <PlacePicker label={t.searchCity} onPick={async ({ id }) => { await api.choosePlace(city.writtenAs, id); await reload(); }} />
          : <Button variant="link" className="min-h-11 justify-self-start" onClick={() => setCorrecting(true)}>{t.misplacedCity}</Button>}
      </div>
    </Section>
  );
}

const REASONS = { NO_CITY: "noCity", UNKNOWN_COUNTRY: "unknownCountry", UNKNOWN_CITY: "unknownCity", SEVERAL_CITIES: "severalCities" } as const;

function CityToPlace({ item: { name, gigs, reason, candidates }, reload }: { item: UnplacedCity; reload: Reload }) {
  const { t } = useDashboard();
  const [open, setOpen] = useState(reason === "NO_CITY");
  return (
    <Section size="small" tone="grey" title={[name.city, name.country].filter(Boolean).join(", ") || t.placeUnknown} action={<span className="type-print text-sm">{gigs} {gigs === 1 ? t.gigCountOne : t.gigCount}</span>}>
      <div className="grid gap-4">
        <p className="leading-snug">{t[REASONS[reason]]}</p>
        {reason !== "NO_CITY" && <PlacePicker label={candidates.length > 0 ? t.otherCity : t.searchCity} candidates={candidates} onPick={async ({ id }) => { await api.choosePlace([name], id); await reload(); }} />}
        <Button variant="link" className="min-h-11 justify-self-start" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t.hideGigs : t.showGigs}</Button>
        {open && <GigRows names={[name]} />}
      </div>
    </Section>
  );
}

function HomeSection({ home, reload }: { home: ConcertMap["home"]; reload: Reload }) {
  const { preferences: { language }, t } = useDashboard();
  const [changing, setChanging] = useState(false);
  const { busy, error, run } = useAction();
  return (
    <Section size="small" tone="mint" title={t.homeTitle}>
      <div className="grid gap-4">
        {home && <p><strong className="type-poster block text-3xl">{home.name}</strong><span className="type-print text-sm">{placeDetail(home, language)}</span></p>}
        <p className="leading-snug">{t.homeHint} {t.travelRule}</p>
        {home && !changing
          ? <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" size="small" disabled={busy} onClick={() => setChanging(true)}>{t.changeHome}</Button>
            <Button variant="secondary" size="small" disabled={busy} onClick={() => void run(async () => { await api.removeHome(); await reload(); })}>{t.removeHome}</Button>
          </div>
          : <PlacePicker label={t.searchCity} onPick={async ({ id }) => { await api.setHome(id); await reload(); setChanging(false); }} />}
        {error !== null && <Alert>{errorMessage(error, t)}</Alert>}
      </div>
    </Section>
  );
}
