import type { ReactNode } from "react";

type AuthCardProps = { eyebrow: string; title: string; text: string; children: ReactNode; footer?: ReactNode };

export default function AuthCard({ eyebrow, title, text, children, footer }: AuthCardProps) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 shadow-2xl shadow-black/20 sm:p-10">
      <p className="text-xs font-bold tracking-[0.18em] text-indigo-300">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-black tracking-tight text-white">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-400">{text}</p>
      <div className="mt-8">{children}</div>
      {footer && <div className="mt-7 border-t border-white/10 pt-6 text-center text-sm text-slate-400">{footer}</div>}
    </div>
  );
}
