import Link from "next/link";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { messages } from "../../lib/messages";
import { publicMessages } from "../../lib/public-messages";
import { withReturnPath } from "../../lib/return-path";
import AuthCard from "./auth-card";
import AuthForm from "./auth-form";
import LanguageSwitch from "./language-switch";
import Logo from "./logo";
import Notice from "./notice";

type AuthPageProps = {
  mode: "login" | "register";
  language: AppLanguage;
  notice?: string;
  /** Page to open once logged in, kept from one page to the other. */
  next?: string;
};

const OTHER_PAGE = { login: "/register", register: "/login" };

/** Login and register pages: pitch on the left, form on the right. */
export default function AuthPage({ mode, language, notice, next }: AuthPageProps) {
  const { diary, privacy, [mode]: { pitch, card, other } } = publicMessages[language];
  return (
    <main className="relative grid min-h-screen bg-ink text-slate-100 lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-[radial-gradient(ellipse_at_15%_15%,rgba(99,102,241,0.22),transparent_55%),#0b1120] p-12 lg:flex xl:p-20">
        <Logo href="/" dot className="text-2xl" />
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-bold tracking-[0.2em] text-indigo-300">{diary}</p>
          <h1 className="mt-6 text-5xl font-black leading-tight tracking-tight text-white">{pitch.title}</h1>
          <p className="mt-6 text-base leading-8 text-slate-400">{pitch.text}</p>
          <div className="mt-10 space-y-4 text-sm text-slate-300">{pitch.points.map((point) => <p key={point.text}>{point.icon} <span className="ml-2">{point.text}</span></p>)}</div>
        </div>
        <p className="text-xs text-slate-600">{privacy}</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:mb-5 lg:justify-end"><span className="lg:hidden"><Logo href="/" dot /></span><LanguageSwitch language={language} /></div>
          <AuthCard {...card} footer={<>{other.question} <Link className="font-bold text-indigo-300 hover:text-indigo-200" href={withReturnPath(OTHER_PAGE[mode], next)}>{other.label}</Link></>}>
            {notice && <Notice className="mb-6">{notice}</Notice>}
            <AuthForm mode={mode} language={language} next={next} />
          </AuthCard>
          <Link className="mt-6 inline-block text-sm text-slate-500 transition hover:text-white" href="/">← {messages[language].backHome}</Link>
        </div>
      </section>
    </main>
  );
}
