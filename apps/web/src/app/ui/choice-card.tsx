import type { ReactNode } from "react";
import Link from "next/link";
import Icon, { type IconName } from "./line-icon";

type ChoiceCardProps = { icon: IconName; title: string; text: string; action: string; /** Ground of the card. */ look: string } & ({ href: string; onClick?: never } | { href?: never; onClick: () => void });

const LOOK = "group flex h-full w-full cursor-pointer flex-col items-start gap-3 p-6 text-left sm:p-7";

/** Large card to pick one thing to do. The whole card is the link or the button. */
export default function ChoiceCard({ icon, title, text, action, look, href, onClick }: ChoiceCardProps) {
  const content: ReactNode = <>
    <Icon name={icon} className="size-9" />
    <strong className="type-title mt-3 text-[1.7rem]">{title}</strong>
    <span className="leading-snug">{text}</span>
    <span className="mt-auto pt-3 font-bold underline underline-offset-4 group-hover:decoration-3">{action}</span>
  </>;
  return href === undefined
    ? <button type="button" className={`${LOOK} ${look}`} onClick={onClick}>{content}</button>
    : <Link className={`${LOOK} ${look}`} href={href}>{content}</Link>;
}
