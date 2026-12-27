import { notFound } from "next/navigation";
import { readParams } from "../../../../lib/community";
import { translatedMetadata } from "../../../../lib/request-language";
import VenueView from "./venue-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.venue }));

export default async function VenuePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = readParams(await searchParams, ["name", "city"]);
  if (!params) notFound();
  return <VenueView key={JSON.stringify(params)} {...params} />;
}
