"use client";

import { useCallback } from "react";
import { api } from "../../../../lib/api";
import { artistPath, samePlace } from "../../../../lib/community";
import { useLoaded } from "../../../../lib/use-loaded";
import CommunityPage from "../../../ui/community-page";
import LoadStatus from "../../../ui/load-status";
import Panel from "../../../ui/panel";
import RankingList from "../../../ui/ranking-list";
import { useDashboard } from "../../dashboard-shell";

export default function VenueView({ name, city }: { name: string; city: string }) {
  const { gigs, version, t } = useDashboard();
  const { data, error, revision, reload } = useLoaded(useCallback(() => api.getVenue(name, city), [name, city]), version);

  if (!data) return <LoadStatus failed={error !== null} onRetry={() => void reload()} labels={t} />;
  return (
    <CommunityPage key={revision} title={data.name} subtitle={[data.city, data.country].filter(Boolean).join(", ")} stats={data.stats} mine={gigs.filter((gig) => samePlace(gig, { venue: name, city }))} concerts={data.concerts} loadConcerts={(page) => api.getVenueConcerts(name, city, page)}>
      {data.topBands.length > 0 && <Panel title={t.bands}><RankingList entries={data.topBands.map(({ band, count }) => ({ key: band, name: band, count, href: artistPath(band) }))} /></Panel>}
    </CommunityPage>
  );
}
