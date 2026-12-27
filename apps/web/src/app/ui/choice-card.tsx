import type { ReactNode } from "react";
import Link from "next/link";
import Icon, { type IconName } from "./line-icon";
import { SURFACE } from "./panel";

type ChoiceCardProps = { icon: IconName; title: string; text: string; action: string } & ({ href: string; onClick?: never } | { href?: never; onClick: () => void });

const LOOK = `group flex h-full w-full items-start gap-4 ${SURFACE} p-5 text-left transition hover:border-indigo-400/60 focus-visible:border-indigo-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/15 sm:flex-col sm:p-6`;

/** Large card to pick one thing to do. The whole card is the link or the button. */
export default function ChoiceCard({ icon, title, text, action, href, onClick }: ChoiceCardProps) {
  const content: ReactNode = <>
    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-indigo-400/15 text-indigo-200"><Icon name={icon} className="size-6" /></span>
    <span className="flex min-w-0 flex-1 flex-col">
      <strong className="text-lg font-bold text-white">{title}</strong>
      <span className="mb-4 mt-1 text-sm leading-6 text-slate-400">{text}</span>
      <span className="mt-auto text-sm font-bold text-indigo-300 transition group-hover:text-white">{action} →</span>
    </span>
  </>;
  return href === undefined
    ? <button type="button" className={LOOK} onClick={onClick}>{content}</button>
    : <Link className={LOOK} href={href}>{content}</Link>;
}
