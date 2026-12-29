import { createGigsApi } from "@gigs/shared/api/create-gigs-api";
import type { GigStats, UserPreferences } from "@gigs/shared/api/contracts";
import type { BandStat, CountryStat, Gig as SharedGig } from "@gigs/shared/types/gig";
import type { ImportedGig } from "./gig-import";
import type { Coordinates } from "./map-view";
import { request, send } from "./request";
import type { Theme } from "./theme";

/** The rating (0.5 to 5) and the review are optional, and only known by the web app for now. */
export type Gig = SharedGig & { rating?: number | null; review?: string | null };
export type GigValues = { bands: string[]; date: string; city: string; country: string; venue: string; price: number; rating: number | null; review: string | null };
export type RatingStats = { average: number | null; count: number; distribution: { rating: number; count: number }[] };
/** One page of a paginated list, as the backend sends it. */
export type Page<T> = { content: T[]; page: number; size: number; hasNext: boolean };
export type VenueStat = { venue: string; city: string; count: number };
export type YearStat = { year: number; count: number };
/** email is confirmed; pendingEmail still waits for its link to be used. */
export type Account = {
  login: string;
  /** Older accounts can have a login that does not fit in a link, such as an email address. */
  loginShareable: boolean;
  email: string | null;
  pendingEmail: string | null;
  profile: ProfileSettings;
};
export type ProfileSettings = { isPublic: boolean; showReviews: boolean; showUpcoming: boolean; /** Badge of the subscribers. */ showSupport: boolean };
export type VenueSuggestion = { name: string; city: string; country: string };
/** Places recognised by the server. The countries are given by city. */
export type KnownPlaces = { venues: VenueSuggestion[]; countries: Record<string, string> };
export type NameKind = "artists" | "cities" | "countries";
export type SuggestionKind = NameKind | "venues";
/** The theme is only known by the web app: the mobile one does not send it, and the backend then keeps it. */
export type Preferences = UserPreferences & { theme: Theme };
export type WebGigStats = GigStats & { totalNumberOfBands?: number };

/** Gig as the other users see it. */
export type PublicGig = Pick<Gig, "bands" | "date" | "venue" | "city" | "country" | "rating" | "review">;
/** Gig of someone the user follows. */
export type FeedGig = PublicGig & { login: string };
export type Member = { login: string; totalGigs: number; followed: boolean };
/** Followers whose profile is private are only counted. */
export type Follows = { following: Member[]; followers: Member[]; followerCount: number };

/** What the members whose profile is public did together. */
export type CommunityStats = { members: number; concerts: number; ratings: number; averageRating: number | null };
export type ConcertSummary = Omit<PublicGig, "rating" | "review"> & { members: number; averageRating: number | null };
export type ArtistPage = { name: string; stats: CommunityStats; concerts: Page<ConcertSummary> };
export type VenuePage = ArtistPage & { city: string; country: string | null; topBands: BandStat[] };
export type Attendee = { login: string; followed: boolean; rating: number | null; review: string | null };
export type Concert = { summary: ConcertSummary | null; attendees: Attendee[] };

/** Advanced statistics: months from January, weekdays from Monday. */
export type Insights = {
  months: number[];
  weekdays: number[];
  longestMonthStreak: number;
  newBandsPerYear: YearStat[];
  bestRatedBands: { band: string; average: number; count: number }[];
  topCities: { city: string; country: string | null; count: number }[];
  spendingPerYear: { year: number; total: number }[];
  /** Null when every gig was free. */
  averagePrice: number | null;
  mostExpensiveGig: { gig: PublicGig; price: number } | null;
};
/** A year of gigs. It is not complete while the year goes on. */
export type Recap = {
  year: number;
  complete: boolean;
  totals: { gigs: number; bands: number; venues: number; cities: number; countries: number; spent: number; averageRating: number | null };
  previousYearGigs: number;
  newBands: number;
  months: number[];
  topBands: BandStat[];
  topVenue: VenueStat | null;
  firstGig: PublicGig | null;
  lastGig: PublicGig | null;
  bestGig: PublicGig | null;
};
/** What the images to share can show: a year, or all the gigs. The server leaves the prices out. */
export type Story = { totalGigs: number; bands: number; venues: number; cities: number; countries: number; months: number[]; topBands: BandStat[]; topVenue: VenueStat | null };

/** City of the list of the server. The region can be empty. */
export type Place = Coordinates & { id: number; name: string; region: string; countryCode: string };
/** City as the member wrote it. Old gigs can miss one part. */
export type PlaceName = { city: string | null; country: string | null };
export type MapCity = { place: Place; name: string; writtenAs: PlaceName[]; gigs: number; lastGig: string; /** One way, in kilometres. Null without a home. */ distance: number | null };
/** A city that the server does not choose alone: the member says which one it is. */
export type UnplacedCity = { name: PlaceName; gigs: number; reason: "NO_CITY" | "UNKNOWN_COUNTRY" | "UNKNOWN_CITY" | "SEVERAL_CITIES"; candidates: Place[] };
/** Map of the past gigs. The member is the only one to see it, and their home. */
export type ConcertMap = { home: Place | null; cities: MapCity[]; countries: { code: string; gigs: number }[]; unplaced: UnplacedCity[]; travelled: number | null };

export type Plan = "MONTHLY" | "YEARLY";
export type Subscription = {
  /** Whether payment is set up on the server. */
  available: boolean;
  /** Whether the user has access to what the subscription opens. */
  premium: boolean;
  /** Amounts are in cents or pence, and the same in every currency. */
  offers: { plan: Plan; amount: number }[];
  currencies: string[];
  /** endsAt is null while the subscription renews itself. */
  current: { plan: Plan | null; /** What this user pays. */ amount: number | null; currency: string; status: string; renewsAt: string; endsAt: string | null; /** Whether the 14 days to change one's mind are still running. */ withdrawable: boolean } | null;
};
/** Receipt of a withdrawal. The amount is in cents or pence. */
export type Withdrawal = { declaredAt: string; refunded: number; currency: string; email: string; emailSent: boolean };
/** Page of Stripe to open. */
export type Redirect = { url: string };

export type PublicProfile = {
  login: string;
  /** Whether the reader is the owner. */
  own: boolean;
  /** Whether they support the project, and let it show. */
  supporter: boolean;
  followed: boolean;
  followers: number;
  totalGigs: number;
  totalBands: number;
  gigsThisYear: number;
  averageRating: number | null;
  topBands: BandStat[];
  topVenues: VenueStat[];
  gigsPerYear: YearStat[];
  upcoming: PublicGig[];
  gigs: Page<PublicGig>;
};

const query = (params: Record<string, string | number>) => `?${new URLSearchParams(Object.entries(params).map(([name, value]) => [name, String(value)]))}`;

export const api = {
  ...createGigsApi(request),
  getGigs: () => request<Gig[]>("/getGigsByUserId"),
  /** For subscribers: the server refuses the others. */
  exportGigs: () => request<Gig[]>("/gigs/export"),
  addGig: (values: GigValues) => send<Gig>("POST", "/addGigToList", values),
  editGig: (values: GigValues & { id: string }) => send<Gig>("POST", "/editGig", values),
  getGigsPerYear: () => request<YearStat[]>("/getGigsPerYearOfUser"),
  getRatingStats: () => request<RatingStats>("/getRatingStatsOfUser"),
  getCountryRanking: (page = 0) => request<Page<CountryStat>>(`/getCountryRankingOfUser?page=${page}`),
  getVenueStats: (page = 0) => request<Page<VenueStat>>(`/getVenueStatsOfUser?page=${page}`),
  getYearStats: (page = 0) => request<Page<YearStat>>(`/getYearStatsOfUser?page=${page}`),
  getInsights: () => request<Insights>("/insights"),
  getRecap: (year: number) => request<Recap>(`/recap${query({ year })}`),
  /** Past gigs of a year, oldest first. */
  getRecapGigs: (year: number) => request<PublicGig[]>(`/recap/gigs${query({ year })}`),
  /** Without a year, all the past gigs. */
  getStory: (year?: number) => request<Story>(`/story${year === undefined ? "" : query({ year })}`),
  getMap: () => request<ConcertMap>("/map"),
  searchCities: (text: string, signal?: AbortSignal) => request<Place[]>(`/map/cities${query({ q: text })}`, { signal }),
  setHome: (cityId: number) => send<void>("PUT", "/map/home", { cityId }),
  removeHome: () => request<void>("/map/home", { method: "DELETE" }),
  choosePlace: (names: PlaceName[], cityId: number) => send<void>("PUT", "/map/places", { names, cityId }),
  getSubscription: () => request<Subscription>("/subscription"),
  refreshSubscription: () => send<Subscription>("POST", "/subscription/refresh"),
  startCheckout: (plan: Plan, currency: string) => send<Redirect>("POST", "/subscription/checkout", { plan, currency }),
  openPortal: () => send<Redirect>("POST", "/subscription/portal"),
  cancelSubscription: () => send<Subscription>("POST", "/subscription/cancel"),
  resumeSubscription: () => send<Subscription>("POST", "/subscription/resume"),
  withdrawSubscription: (name: string, email: string) => send<Withdrawal>("POST", "/subscription/withdraw", { name, email }),
  getPreferences: () => request<Preferences>("/user/preferences"),
  updatePreferences: (preferences: Preferences) => send<Preferences>("PUT", "/user/preferences", preferences),
  getGigStats: () => request<WebGigStats>("/getGigStats"),
  suggestNames: (kind: NameKind, text: string, signal?: AbortSignal) => request<string[]>(`/suggestions/${kind}?q=${encodeURIComponent(text)}`, { signal }),
  suggestVenues: (text: string, signal?: AbortSignal) => request<VenueSuggestion[]>(`/suggestions/venues?q=${encodeURIComponent(text)}`, { signal }),
  findPlaces: (venues: string[], cities: string[]) => send<KnownPlaces>("POST", "/suggestions/places", { venues, cities }),
  importGigs: (id: string, gigs: ImportedGig[]) => send<{ id: string; count: number }>("POST", "/gigs/import", { id, gigs }),
  cancelImport: (id: string) => request<void>(`/gigs/import?id=${id}`, { method: "DELETE" }),
  getPublicProfile: (login: string) => request<PublicProfile>(`/profiles?login=${encodeURIComponent(login)}`),
  getPublicGigs: (login: string, page: number) => request<Page<PublicGig>>(`/profiles/gigs?login=${encodeURIComponent(login)}&page=${page}`),
  searchMembers: (text: string, signal?: AbortSignal) => request<Member[]>(`/members${query({ q: text })}`, { signal }),
  getFollows: () => request<Follows>("/follows"),
  follow: (login: string) => send<void>("PUT", `/follows${query({ login })}`),
  unfollow: (login: string) => request<void>(`/follows${query({ login })}`, { method: "DELETE" }),
  getFeed: (page: number) => request<Page<FeedGig>>(`/feed${query({ page })}`),
  getUpcomingFeed: () => request<FeedGig[]>("/feed/upcoming"),
  getConcert: (concert: { date: string; venue: string; city: string }) => request<Concert>(`/concerts${query(concert)}`),
  getArtist: (name: string) => request<ArtistPage>(`/artists${query({ name })}`),
  getArtistConcerts: (name: string, page: number) => request<Page<ConcertSummary>>(`/artists/concerts${query({ name, page })}`),
  getVenue: (name: string, city: string) => request<VenuePage>(`/venues${query({ name, city })}`),
  getVenueConcerts: (name: string, city: string, page: number) => request<Page<ConcertSummary>>(`/venues/concerts${query({ name, city, page })}`),
  getAccount: () => request<Account>("/user/account"),
  changeLogin: (login: string, password: string) => send<Account>("PUT", "/user/login", { login, password }),
  updateProfile: (settings: ProfileSettings) => send<Account>("PUT", "/user/profile", settings),
  changeEmail: (email: string, password: string) => send<Account>("PUT", "/user/email", { email, password }),
  resendConfirmation: () => send<void>("POST", "/user/email/resend"),
  deleteAccount: (password: string) => send<void>("POST", "/user/delete", { password }),
};
