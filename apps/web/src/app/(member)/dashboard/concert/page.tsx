import { notFound } from "next/navigation";
import { readParams } from "../../../../lib/community";
import { translatedMetadata } from "../../../../lib/request-language";
import ConcertView from "./concert-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.gig }));

export default async function ConcertPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = readParams(await searchParams, ["date", "venue", "city"]);
  if (!params) notFound();
  return <ConcertView key={JSON.stringify(params)} {...params} />;
}
