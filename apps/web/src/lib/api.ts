import { createGigsApi } from "@gigs/shared/api/create-gigs-api";
import type { GigStats } from "@gigs/shared/api/contracts";
import type { CountryStat, Gig as SharedGig } from "@gigs/shared/types/gig";

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/backend${path.startsWith("/") ? path : `/${path}`}`, {
    ...init,
    headers: { ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    cache: "no-store",
  });
  if (response.status === 401) throw new Error("Session expirée. Reconnecte-toi.");
  if (response.status === 204) return undefined as T;
  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("json") ? await response.json() : await response.text();
  if (!response.ok) {
    const message = typeof payload === "string" ? payload : payload?.detail ?? payload?.message ?? "Une erreur est survenue.";
    throw new Error(message);
  }
  return payload as T;
}

/** The rating (0.5 to 5) and the review are optional, and only known by the web app for now. */
export type Gig = SharedGig & { rating?: number | null; review?: string | null };
export type GigValues = { bands: string[]; date: string; city: string; country: string; venue: string; price: number; rating: number | null; review: string | null };
export type RatingStats = { average: number | null; count: number; distribution: { rating: number; count: number }[] };
/** One page of a paginated list, as the backend sends it. */
export type Page<T> = { content: T[]; page: number; size: number; hasNext: boolean };
export type VenueStat = { venue: string; city: string; count: number };
export type YearStat = { year: number; count: number };
export type WebGigStats = GigStats & { totalNumberOfBands?: number };

export const api = {
  ...createGigsApi(request),
  getGigs: () => request<Gig[]>("/getGigsByUserId"),
  addGig: (values: GigValues) => request<Gig>("/addGigToList", { method: "POST", body: JSON.stringify(values) }),
  editGig: (values: GigValues & { id: string }) => request<Gig>("/editGig", { method: "POST", body: JSON.stringify(values) }),
  getGigsPerYear: () => request<YearStat[]>("/getGigsPerYearOfUser"),
  getRatingStats: () => request<RatingStats>("/getRatingStatsOfUser"),
  getCountryRanking: (page = 0) => request<Page<CountryStat>>(`/getCountryRankingOfUser?page=${page}`),
  getVenueStats: (page = 0) => request<Page<VenueStat>>(`/getVenueStatsOfUser?page=${page}`),
  getYearStats: (page = 0) => request<Page<YearStat>>(`/getYearStatsOfUser?page=${page}`),
  getGigStats: () => request<WebGigStats>("/getGigStats"),
};
