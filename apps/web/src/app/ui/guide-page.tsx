import "server-only";
import type { Metadata } from "next";
import { GUIDE_PATHS, localizedPath, type GuideName } from "../../lib/public-paths";
import { publicMetadata } from "../../lib/public-metadata";
import { publicMessages } from "../../lib/public-messages";
import { requestLanguage } from "../../lib/request-language";
import { messages } from "../../lib/messages";
import { SITE_NAME, SITE_URL } from "../../lib/site";
import { BANDS, type Band } from "../../lib/tones";
import { ButtonLink } from "./button";
import Container from "./container";
import GuideLinks from "./guide-links";
import LanguageSwitch from "./language-switch";
import PageHeader from "./page-header";
import Section from "./section";
import SignUpBanner from "./sign-up-banner";
import SiteFooter from "./site-footer";
import StructuredData from "./structured-data";
import VisitorHeader from "./visitor-header";

const GUIDE_BANDS: Record<GuideName, Band> = { diary: "yellow", stats: "sky", import: "mint", friends: "pink" };

/** Metadata of the page about one part of the application. */
export const guideMetadata = (name: GuideName) => async (): Promise<Metadata> => {
  const language = await requestLanguage();
  const { metaTitle, description } = publicMessages[language].guides[name];
  return publicMetadata({ path: GUIDE_PATHS[name].fr, language, title: metaTitle, description });
};

/** Page that explains one part of the application to visitors. */
export default async function GuidePage({ name }: { name: GuideName }) {
  const language = await requestLanguage();
  const { home, moreGuides, guides: { [name]: guide } } = publicMessages[language];
  const crumbs = [{ name: SITE_NAME, path: "/" }, { name: guide.name, path: GUIDE_PATHS[name].fr }];
  return (
    <div className={BANDS[GUIDE_BANDS[name]]}>
      <StructuredData data={{ "@type": "BreadcrumbList", itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.name, item: SITE_URL + localizedPath(crumb.path, language) })) }} />
      <div className="on-color bg-band">
        <VisitorHeader language={language}>
          <LanguageSwitch language={language} />
          <ButtonLink variant="secondary" size="small" href={localizedPath("/login", language)}>{home.logIn}</ButtonLink>
        </VisitorHeader>
      </div>
      <main>
        <PageHeader title={guide.title} subtitle={guide.intro}><ButtonLink size="large" href={localizedPath("/register", language)}>{home.start}</ButtonLink></PageHeader>
        <Container className="grid gap-10 py-10 sm:py-14">
          {guide.sections.map(({ title, text }) => <Section size="small" title={title} className="max-w-3xl" key={title}><p className="text-lg leading-relaxed">{text}</p></Section>)}
          <Section title={moreGuides} className="mt-4"><GuideLinks language={language} except={name} /></Section>
        </Container>
        <SignUpBanner title={home.startTitle} action={home.signUp} language={language} />
      </main>
      <SiteFooter language={language} labels={messages[language]} />
    </div>
  );
}
