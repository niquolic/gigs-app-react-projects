import { notFound } from "next/navigation";
import { readParams } from "../../../../lib/community";
import { translatedMetadata } from "../../../../lib/request-language";
import ArtistView from "./artist-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.artist }));

export default async function ArtistPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = readParams(await searchParams, ["name"]);
  if (!params) notFound();
  return <ArtistView key={JSON.stringify(params)} {...params} />;
}
