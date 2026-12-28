import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatGigDate } from "../../../lib/format";
import { isLegalName, LEGAL_UPDATED, legalDocument } from "../../../lib/legal/documents";
import { messages } from "../../../lib/messages";
import { publicMetadata } from "../../../lib/public-metadata";
import { requestLanguage } from "../../../lib/request-language";
import { BANDS } from "../../../lib/tones";
import Container from "../../ui/container";
import LanguageSwitch from "../../ui/language-switch";
import LegalText from "../../ui/legal-text";
import PageHeader from "../../ui/page-header";
import Section from "../../ui/section";
import SiteFooter from "../../ui/site-footer";
import VisitorHeader from "../../ui/visitor-header";

type LegalPageProps = { params: Promise<{ document: string }> };

async function read({ params }: LegalPageProps) {
  const { document: name } = await params;
  if (!isLegalName(name)) notFound();
  const language = await requestLanguage();
  return { language, t: messages[language], ...legalDocument(name, language) };
}

export async function generateMetadata(props: LegalPageProps): Promise<Metadata> {
  const { title, description, language } = await read(props);
  return publicMetadata({ path: `/legal/${(await props.params).document}`, language, title, description });
}

export default async function LegalPage(props: LegalPageProps) {
  const { language, t, title, sections } = await read(props);
  return (
    <div className={BANDS.yellow}>
      <div className="on-color bg-band"><VisitorHeader language={language}><LanguageSwitch language={language} /></VisitorHeader></div>
      <main>
        <PageHeader title={title} subtitle={`${t.updatedOn} ${formatGigDate(LEGAL_UPDATED, language, { day: "numeric", month: "long", year: "numeric" })}`} />
        <Container className="grid gap-10 py-10 sm:py-14">
          {sections.map(({ title: heading, content }) => (
            <Section size="small" title={heading} className="max-w-3xl" key={heading}>
              <div className="grid gap-3 leading-relaxed wrap-break-word">
                {content.map((block, index) => typeof block === "string" ? <p key={index}><LegalText>{block}</LegalText></p>
                  : <ul className="list-disc space-y-1.5 pl-5" key={index}>{block.map((item) => <li key={item}><LegalText>{item}</LegalText></li>)}</ul>)}
              </div>
            </Section>
          ))}
        </Container>
      </main>
      <SiteFooter language={language} labels={t} />
    </div>
  );
}
