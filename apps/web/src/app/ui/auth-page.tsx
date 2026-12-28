import Link from "next/link";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { messages } from "../../lib/messages";
import { publicMessages } from "../../lib/public-messages";
import { localizedPath } from "../../lib/public-paths";
import { withReturnPath } from "../../lib/return-path";
import { SAMPLE_GIGS } from "../../lib/sample-gigs";
import { BANDS } from "../../lib/tones";
import AuthForm from "./auth-form";
import LanguageSwitch from "./language-switch";
import Logo from "./logo";
import Notice from "./notice";
import SampleTicket from "./sample-ticket";
import SiteFooter from "./site-footer";

type AuthPageProps = {
  mode: "login" | "register";
  language: AppLanguage;
  notice?: string;
  /** Page to open once logged in, kept from one page to the other. */
  next?: string;
};

const OTHER_PAGE = { login: "/register", register: "/login" };
const BAND = { login: BANDS.sky, register: BANDS.red };
const [JUSTICE, , MAALOUF, , ZAHO] = SAMPLE_GIGS;

const LINK = "font-bold underline underline-offset-4 hover:decoration-3";

/** Login and register pages: a few tickets on the left, the form on the right. */
export default function AuthPage({ mode, language, notice, next }: AuthPageProps) {
  const { privacy, [mode]: { title, text, other } } = publicMessages[language];
  const t = messages[language];
  return (
    <>
      <main className={`grid min-h-screen lg:grid-cols-[1.1fr_1fr] ${BAND[mode]}`}>
        <section className="on-color flex flex-col overflow-hidden bg-band px-4.5 pb-9 sm:px-10 lg:pb-12 xl:pl-[max(2.5rem,calc(50vw-620px))]">
          <div className="flex min-h-19 items-center justify-between gap-4 sm:min-h-21"><Logo href={localizedPath("/", language)} /><LanguageSwitch language={language} /></div>
          <h1 className="type-title mt-5 max-w-[10em] text-balance text-[2.6rem] sm:text-[4rem] lg:mt-9">{title}</h1>
          <p className="mt-4 max-w-md text-lg leading-snug sm:text-xl">{text}</p>
          <div className="mt-auto hidden pt-12 lg:block" aria-hidden="true">
            <SampleTicket className="-rotate-6 translate-x-4" gig={MAALOUF} language={language} tone="pink" />
            <SampleTicket className="relative -mt-7 ml-20 rotate-3" gig={JUSTICE} language={language} tone="yellow" />
            <SampleTicket className="relative -mt-3 -rotate-3" gig={ZAHO} language={language} tone="mint" />
          </div>
        </section>
        <section className="flex justify-center px-4.5 py-9 sm:px-10 lg:items-center lg:py-14">
          <div className="w-full max-w-md">
            {notice && <Notice className="mb-7">{notice}</Notice>}
            <AuthForm mode={mode} language={language} next={next} />
            {mode === "register" && <p className="mt-4 text-sm leading-snug text-soft">{t.registerTerms} <Link className={LINK} href={localizedPath("/legal/terms", language)}>{t.legalTerms.toLowerCase()}</Link>. {t.registerPrivacy} <Link className={LINK} href={localizedPath("/legal/privacy", language)}>{t.privacyPolicy}</Link>.</p>}
            <p className="mt-6">{other.question} <Link className={LINK} href={withReturnPath(localizedPath(OTHER_PAGE[mode], language), next)}>{other.label}</Link></p>
            <p className="mt-8 text-sm text-soft">{privacy}</p>
            <Link className={`mt-1 inline-flex min-h-11 items-center text-sm ${LINK}`} href={localizedPath("/", language)}>{t.backHome}</Link>
          </div>
        </section>
      </main>
      <SiteFooter language={language} labels={t} />
    </>
  );
}
