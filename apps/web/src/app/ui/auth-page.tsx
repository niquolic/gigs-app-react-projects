import Link from "next/link";
import AuthForm from "./auth-form";
import Logo from "./logo";

type AuthPageProps = {
  mode: "login" | "register";
  pitch: { eyebrow: string; title: string; text: string; points: { icon: string; text: string }[] };
  card: { eyebrow: string; title: string; text: string };
  other: { question: string; label: string; href: string };
};

/** Shared layout of the login and register pages: pitch on the left, form on the right. */
export default function AuthPage({ mode, pitch, card, other }: AuthPageProps) {
  return (
    <main className="relative grid min-h-screen bg-ink text-slate-100 lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-[radial-gradient(ellipse_at_15%_15%,rgba(99,102,241,0.22),transparent_55%),#0b1120] p-12 lg:flex xl:p-20">
        <Logo href="/" dot className="text-2xl" />
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-bold tracking-[0.2em] text-indigo-300">{pitch.eyebrow}</p>
          <h1 className="mt-6 text-5xl font-black leading-tight tracking-tight text-white">{pitch.title}</h1>
          <p className="mt-6 text-base leading-8 text-slate-400">{pitch.text}</p>
          <div className="mt-10 space-y-4 text-sm text-slate-300">{pitch.points.map((point) => <p key={point.text}>{point.icon} <span className="ml-2">{point.text}</span></p>)}</div>
        </div>
        <p className="text-xs text-slate-600">Ton historique musical. À toi, et rien qu&apos;à toi.</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className={`flex lg:hidden ${mode === "login" ? "mb-12" : "mb-8"}`}><Logo href="/" dot /></div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 shadow-2xl shadow-black/20 sm:p-10">
            <p className="text-xs font-bold tracking-[0.18em] text-indigo-300">{card.eyebrow}</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-white">{card.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">{card.text}</p>
            <div className="mt-8"><AuthForm mode={mode} /></div>
            <div className="mt-7 border-t border-white/10 pt-6 text-center text-sm text-slate-400">{other.question} <Link className="font-bold text-indigo-300 hover:text-indigo-200" href={other.href}>{other.label}</Link></div>
          </div>
          <Link className="mt-6 inline-block text-sm text-slate-500 transition hover:text-white" href="/">← Retour à l&apos;accueil</Link>
        </div>
      </section>
    </main>
  );
}
