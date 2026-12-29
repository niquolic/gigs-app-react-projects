import type { AppLanguage } from "@gigs/shared/api/contracts";
import { APP_SCREENS, SCREEN_NAMES, type Screen, type ScreenName } from "../../lib/app-screens";
import { publicMessages } from "../../lib/public-messages";
import { TONES, type Tone } from "../../lib/tones";
import Carousel from "./carousel";

/** Never the colour at the top of the page in the image: it would vanish in it. */
const SCREEN_TONES: Record<ScreenName, Tone> = { home: "yellow", gigs: "sky", stats: "pink", feed: "lavender", map: "mint" };

/** Images of the application, for those who do not have an account yet. */
export default function AppTour({ language }: { language: AppLanguage }) {
  const { tour } = publicMessages[language].home;
  return (
    <Carousel label={tour.title} labels={tour}>
      {SCREEN_NAMES.map((name) => {
        const { title, text, image } = tour.screens[name];
        return (
          <div className={`grid gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] md:gap-8 md:pr-0 ${TONES[SCREEN_TONES[name]]}`} key={name}>
            <div>
              <h3 className="type-poster text-4xl lg:text-5xl">{title}</h3>
              <p className="mt-3 text-lg leading-snug">{text}</p>
            </div>
            <ScreenImage screen={APP_SCREENS[name][language]} alt={image} />
          </div>
        );
      })}
    </Carousel>
  );
}

/** Loads one image only: the one of a phone, or the one of a computer. */
function ScreenImage({ screen: { wide, phone }, alt }: { screen: Screen; alt: string }) {
  return (
    <picture className="self-end md:self-start">
      <source media="(min-width: 48rem)" srcSet={wide.src} width={wide.width} height={wide.height} />
      <img className="mx-auto h-auto w-full max-w-72 border-2 border-ink md:max-w-none md:border-r-0" src={phone.src} width={phone.width} height={phone.height} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}
