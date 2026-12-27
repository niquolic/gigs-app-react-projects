"use client";

import { useCallback } from "react";
import { api } from "../../../../lib/api";
import { sameName } from "../../../../lib/community";
import { useLoaded } from "../../../../lib/use-loaded";
import CommunityPage from "../../../ui/community-page";
import LoadStatus from "../../../ui/load-status";
import { useDashboard } from "../../dashboard-shell";

export default function ArtistView({ name }: { name: string }) {
  const { gigs, version, t } = useDashboard();
  const { data, error, revision, reload } = useLoaded(useCallback(() => api.getArtist(name), [name]), version);

  if (!data) return <LoadStatus failed={error !== null} onRetry={() => void reload()} labels={t} />;
  return <CommunityPage key={revision} title={data.name} subtitle={t.artistSubtitle} stats={data.stats} mine={gigs.filter((gig) => gig.bands.some((band) => sameName(band, name)))} concerts={data.concerts} loadConcerts={(page) => api.getArtistConcerts(name, page)} />;
}
