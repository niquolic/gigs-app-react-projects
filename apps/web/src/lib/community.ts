import type { PublicGig } from "./api";
import { normalize } from "./text";

/** A concert is a day at a venue: enough to recognise the same one in the gigs of two people. */
export type ConcertKey = Pick<PublicGig, "date" | "venue" | "city">;

export const sameName = (one: string, other: string) => normalize(one) === normalize(other);
export const samePlace = (one: Omit<ConcertKey, "date">, other: Omit<ConcertKey, "date">) => sameName(one.venue, other.venue) && sameName(one.city, other.city);
export const sameConcert = (one: ConcertKey, other: ConcertKey) => one.date.slice(0, 10) === other.date.slice(0, 10) && samePlace(one, other);

export const artistPath = (name: string) => `/dashboard/artist?${new URLSearchParams({ name })}`;
export const venuePath = ({ venue, city }: Omit<ConcertKey, "date">) => `/dashboard/venue?${new URLSearchParams({ name: venue, city })}`;
export const concertPath = ({ date, venue, city }: ConcertKey) => `/dashboard/concert?${new URLSearchParams({ date: date.slice(0, 10), venue, city })}`;

/** Parameters of an address, or null when one is missing or repeated. */
export function readParams<Name extends string>(params: Record<string, string | string[] | undefined>, names: Name[]) {
  const values = names.map((name) => [name, params[name]] as const);
  return values.every(([, value]) => typeof value === "string" && value.trim()) ? Object.fromEntries(values) as Record<Name, string> : null;
}
