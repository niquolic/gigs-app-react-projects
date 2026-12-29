import type { Metadata } from "next";
import { publicMetadata } from "../lib/public-metadata";
import { localizedPath } from "../lib/public-paths";
import { publicMessages } from "../lib/public-messages";
import { requestLanguage } from "../lib/request-language";
import { messages } from "../lib/messages";
import { SAMPLE_GIGS } from "../lib/sample-gigs";
import { BANDS, TICKET_TONES } from "../lib/tones";
import AppTour from "./ui/app-tour";
import { ButtonLink } from "./ui/button";
import Container from "./ui/container";
import GuideLinks from "./ui/guide-links";
import LanguageSwitch from "./ui/language-switch";
import Questions from "./ui/questions";
import SampleTicket from "./ui/sample-ticket";
import Section from "./ui/section";
import SignUpBanner from "./ui/sign-up-banner";
import SiteFooter from "./ui/site-footer";
import { SiteData } from "./ui/structured-data";
import VisitorHeader from "./ui/visitor-header";

export async function generateMetadata(): Promise<Metadata> {
  const language = await requestLanguage();
  const { title, description } = publicMessages[language].site;
  return publicMetadata({ path: "/", language, title, description, whole: true });
}

/** The page starts on pink: the tickets take the other colours. */
const WALL_TONES = TICKET_TONES.filter((tone) => tone !== "pink");
const WALL = [SAMPLE_GIGS.slice(0, 5), [...SAMPLE_GIGS.slice(5), SAMPLE_GIGS[0]]];

export default async function Home() {
  const language = await requestLanguage();
  const { home: t, privacy, site } = publicMessages[language];
  return (
    <div className={BANDS.pink}>
      <SiteData description={site.description} />
      <div className="on-color overflow-hidden bg-band">
        <VisitorHeader language={language}>
          <LanguageSwitch language={language} />
          <ButtonLink variant="secondary" size="small" href={localizedPath("/login", language)}>{t.logIn}</ButtonLink>
          <ButtonLink size="small" className="max-md:hidden" href={localizedPath("/register", language)}>{t.signUp}</ButtonLink>
        </VisitorHeader>
        <Container className="pt-8 sm:pt-12">
          <h1 className="type-title text-balance text-[2.75rem] sm:text-[5rem]">{t.title} <span className="sm:block">{t.titleEnd}</span></h1>
          <div className="mt-7 flex flex-wrap items-center gap-x-12 gap-y-6">
            <p className="max-w-2xl flex-[1_1_300px] text-lg leading-snug sm:text-[1.3rem]">{t.text}</p>
            <ButtonLink size="large" href={localizedPath("/register", language)}>{t.start}</ButtonLink>
          </div>
          <p className="mt-5 text-sm">{privacy}</p>
        </Container>
        <div className="-rotate-2 space-y-3 pb-14 pt-12" aria-hidden="true">
          {WALL.map((gigs, row) => <div className={`flex gap-3 ${row ? "-ml-52" : "-ml-16"}`} key={row}>{gigs.map((gig, index) => <SampleTicket className="shrink-0" key={gig.artist} gig={gig} language={language} tone={WALL_TONES[(index + row * 2) % WALL_TONES.length]} />)}</div>)}
        </div>
      </div>
      <main>
        <Container className="pt-14 sm:pt-18"><Section title={t.tour.title}><AppTour language={language} /></Section></Container>
        <Container className="py-14 sm:py-18">
          <h2 className="type-title max-w-[15em] text-balance text-[2rem] sm:text-[2.75rem]">{t.featuresTitle}</h2>
          <div className="mt-8"><GuideLinks language={language} /></div>
        </Container>
        <Container className="pb-14 sm:pb-18"><Section title={t.questionsTitle}><Questions items={t.questions} /></Section></Container>
        <SignUpBanner title={t.startTitle} action={t.signUp} language={language} />
      </main>
      <SiteFooter language={language} labels={messages[language]} />
    </div>
  );
}
