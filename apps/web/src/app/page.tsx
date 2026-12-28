import type { Metadata } from "next";
import { publicMessages } from "../lib/public-messages";
import { requestLanguage } from "../lib/request-language";
import { SAMPLE_GIGS } from "../lib/sample-gigs";
import { BANDS, TICKET_TONES, TONES, type Tone } from "../lib/tones";
import { ButtonLink } from "./ui/button";
import Container from "./ui/container";
import LanguageSwitch from "./ui/language-switch";
import Logo from "./ui/logo";
import SampleTicket from "./ui/sample-ticket";
import VisitorHeader from "./ui/visitor-header";

/** The same page answers in both languages: this tells the search engines where each one is. */
export const metadata: Metadata = { alternates: { languages: { fr: "/?lang=fr", en: "/?lang=en", "x-default": "/" } } };

/** The page starts on pink: the tickets take the other colours. */
const WALL_TONES = TICKET_TONES.filter((tone) => tone !== "pink");
const FEATURE_TONES: Tone[] = ["yellow", "sky", "mint"];
const WALL = [SAMPLE_GIGS.slice(0, 5), [...SAMPLE_GIGS.slice(5), SAMPLE_GIGS[0]]];

export default async function Home() {
  const language = await requestLanguage();
  const { home: t, privacy } = publicMessages[language];
  return (
    <div className={BANDS.pink}>
      <div className="on-color overflow-hidden bg-band">
        <VisitorHeader>
          <LanguageSwitch language={language} />
          <ButtonLink variant="secondary" size="small" href="/login">{t.logIn}</ButtonLink>
          <ButtonLink size="small" className="max-md:hidden" href="/register">{t.signUp}</ButtonLink>
        </VisitorHeader>
        <Container className="pt-8 sm:pt-12">
          <h1 className="type-title text-balance text-[2.75rem] sm:text-[5rem]">{t.title} <span className="sm:block">{t.titleEnd}</span></h1>
          <div className="mt-7 flex flex-wrap items-center gap-x-12 gap-y-6">
            <p className="max-w-2xl flex-[1_1_300px] text-lg leading-snug sm:text-[1.3rem]">{t.text}</p>
            <ButtonLink size="large" href="/register">{t.start}</ButtonLink>
          </div>
          <p className="mt-5 text-sm">{privacy}</p>
        </Container>
        <div className="-rotate-2 space-y-3 pb-14 pt-12" aria-hidden="true">
          {WALL.map((gigs, row) => <div className={`flex gap-3 ${row ? "-ml-52" : "-ml-16"}`} key={row}>{gigs.map((gig, index) => <SampleTicket className="shrink-0" key={gig.artist} gig={gig} language={language} tone={WALL_TONES[(index + row * 2) % WALL_TONES.length]} />)}</div>)}
        </div>
      </div>
      <main>
        <Container className="py-14 sm:py-18">
          <h2 className="type-title max-w-[15em] text-balance text-[2rem] sm:text-[2.75rem]">{t.featuresTitle}</h2>
          <div className="mt-8 grid gap-2.5">
            {t.features.map((feature, index) => (
              <article className={`flex flex-wrap items-baseline gap-x-8 gap-y-2 p-6 sm:p-7 ${TONES[FEATURE_TONES[index]]}`} key={feature.title}>
                <h3 className="type-poster flex-[1_1_280px] text-4xl">{feature.title}</h3>
                <p className="flex-[1_1_280px] text-lg leading-snug">{feature.text}</p>
              </article>
            ))}
          </div>
        </Container>
        <section className={TONES.yellow}>
          <Container className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-14">
            <h2 className="type-title flex-[1_1_300px] text-balance text-[2.1rem] sm:text-5xl">{t.startTitle}</h2>
            <ButtonLink size="large" href="/register">{t.signUp}</ButtonLink>
          </Container>
        </section>
      </main>
      <footer><Container className="flex flex-wrap items-center justify-between gap-4 py-7"><Logo href="/" /><span className="type-print text-sm">{t.footer} © {new Date().getFullYear()} Gigs</span></Container></footer>
    </div>
  );
}
