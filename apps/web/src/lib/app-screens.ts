import type { StaticImageData } from "next/image";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import feedEn from "../assets/screens/feed-en.webp";
import feedEnPhone from "../assets/screens/feed-en-phone.webp";
import feedFr from "../assets/screens/feed-fr.webp";
import feedFrPhone from "../assets/screens/feed-fr-phone.webp";
import gigsEn from "../assets/screens/gigs-en.webp";
import gigsEnPhone from "../assets/screens/gigs-en-phone.webp";
import gigsFr from "../assets/screens/gigs-fr.webp";
import gigsFrPhone from "../assets/screens/gigs-fr-phone.webp";
import homeEn from "../assets/screens/home-en.webp";
import homeEnPhone from "../assets/screens/home-en-phone.webp";
import homeFr from "../assets/screens/home-fr.webp";
import homeFrPhone from "../assets/screens/home-fr-phone.webp";
import mapEn from "../assets/screens/map-en.webp";
import mapEnPhone from "../assets/screens/map-en-phone.webp";
import mapFr from "../assets/screens/map-fr.webp";
import mapFrPhone from "../assets/screens/map-fr-phone.webp";
import statsEn from "../assets/screens/stats-en.webp";
import statsEnPhone from "../assets/screens/stats-en-phone.webp";
import statsFr from "../assets/screens/stats-fr.webp";
import statsFrPhone from "../assets/screens/stats-fr-phone.webp";

/** One page of the application, on a computer and on a phone. */
export type Screen = { wide: StaticImageData; phone: StaticImageData };

/** Pages shown to the visitors, in this order. Every gig and every member in the images is made up. */
export const APP_SCREENS = {
  home: { fr: { wide: homeFr, phone: homeFrPhone }, en: { wide: homeEn, phone: homeEnPhone } },
  gigs: { fr: { wide: gigsFr, phone: gigsFrPhone }, en: { wide: gigsEn, phone: gigsEnPhone } },
  stats: { fr: { wide: statsFr, phone: statsFrPhone }, en: { wide: statsEn, phone: statsEnPhone } },
  feed: { fr: { wide: feedFr, phone: feedFrPhone }, en: { wide: feedEn, phone: feedEnPhone } },
  map: { fr: { wide: mapFr, phone: mapFrPhone }, en: { wide: mapEn, phone: mapEnPhone } },
} as const satisfies Record<string, Record<AppLanguage, Screen>>;
export type ScreenName = keyof typeof APP_SCREENS;
export const SCREEN_NAMES = Object.keys(APP_SCREENS) as ScreenName[];
