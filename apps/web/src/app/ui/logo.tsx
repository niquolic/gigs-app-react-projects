import Link from "next/link";

export default function Logo({ href }: { href?: string }) {
  const classes = "type-title text-[1.75rem]";
  return href ? <Link className={`inline-flex min-h-11 items-center ${classes}`} href={href}>gigs</Link> : <span className={classes}>gigs</span>;
}
