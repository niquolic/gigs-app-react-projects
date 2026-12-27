"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api, type PublicProfile } from "../../../lib/api";
import { formatRating } from "../../../lib/format";
import { ApiError } from "../../../lib/request";
import { yearColumns } from "../../../lib/year-columns";
import { useDashboard } from "../../dashboard/dashboard-shell";
import Alert from "../../ui/alert";
import ColumnChart from "../../ui/column-chart";
import Hero from "../../ui/hero";
import Panel, { StatTile } from "../../ui/panel";
import PublicGigs, { GigSummaries } from "../../ui/public-gigs";
import RankingList from "../../ui/ranking-list";

type State = { status: "loading" } | { status: "missing" } | { status: "failed" } | { status: "loaded"; profile: PublicProfile };

/** Profile of a user, as the other users see it: also what its owner gets. */
export default function ProfileView() {
  const login = readLogin(useParams<{ login: string }>().login);
  const { version, account, preferences: { language }, t } = useDashboard();
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try { setState({ status: "loaded", profile: await api.getPublicProfile(login) }); }
    catch (cause) { setState({ status: cause instanceof ApiError && cause.status === 404 ? "missing" : "failed" }); }
  }, [login]);

  // The owner can change their gigs and their settings from this page.
  useEffect(() => { void load(); }, [load, version, account]);

  if (state.status === "loading") return <p className="text-sm leading-6 text-slate-400" role="status">{t.loading}</p>;
  if (state.status === "missing") return <Alert>{t.profileMissing}</Alert>;
  if (state.status === "failed") return <Alert retry={{ label: t.retry, onClick: () => void load() }}>{t.genericError}</Alert>;

  const { profile } = state;
  return (
    <>
      <Hero title={profile.login} subtitle={t.profileSubtitle} />
      <div className="grid gap-4 sm:gap-5">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile icon="ticket" tint="amber" label={t.total} value={profile.totalGigs} />
          <StatTile icon="calendar" tint="indigo" label={t.year} value={profile.gigsThisYear} />
          <StatTile icon="mic" tint="pink" label={t.bandsSeen} value={profile.totalBands} />
          <StatTile icon="star" tint="teal" label={t.averageRating} value={profile.averageRating === null ? "—" : `${formatRating(profile.averageRating, language)} / 5`} />
        </section>
        {profile.upcoming.length > 0 && <Panel title={t.upcomingGigs}><GigSummaries gigs={profile.upcoming} language={language} /></Panel>}
        {profile.totalGigs === 0 ? <p className="text-sm text-slate-400">{t.noPublicGigs}</p> : <>
          <Panel title={t.perYear}><ColumnChart title={t.perYear} columns={yearColumns(profile.gigsPerYear)} format={(count) => `${count} ${count === 1 ? t.gigCountOne : t.gigCount}`} /></Panel>
          <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
            <Panel title={t.bands}><RankingList entries={profile.topBands.map(({ band, count }) => ({ key: band, name: band, count }))} /></Panel>
            <Panel title={t.venues}><RankingList entries={profile.topVenues.map(({ venue, city, count }) => ({ key: JSON.stringify([venue, city]), name: venue, detail: city, count }))} /></Panel>
          </div>
          <Panel title={t.pastGigs}><PublicGigs login={profile.login} first={profile.gigs} language={language} /></Panel>
        </>}
      </div>
    </>
  );
}

/** A malformed address, such as "%", is simply unknown. */
function readLogin(value: string) {
  try { return decodeURIComponent(value); } catch { return value; }
}
