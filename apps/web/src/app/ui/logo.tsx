import Link from "next/link";

type LogoProps = { href?: string; badge?: boolean; dot?: boolean; className?: string };

export default function Logo({ href, badge = false, dot = false, className = "text-xl" }: LogoProps) {
  const classes = `flex items-center gap-2 font-extrabold text-white ${className}`;
  const content = <>{badge ? <><span className="grid size-9 place-items-center rounded-xl bg-indigo-500/15 text-xl text-indigo-300">♫</span> gigs</> : "♫ gigs"}{dot && <span className="text-indigo-300">.</span>}</>;
  return href ? <Link className={classes} href={href}>{content}</Link> : <span className={classes}>{content}</span>;
}
