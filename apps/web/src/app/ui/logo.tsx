import Link from "next/link";
import { SITE_NAME } from "../../lib/site";

const NAME = SITE_NAME.toLowerCase();

export default function Logo({ href }: { href?: string }) {
  // It leaves room for the buttons beside it on a small phone.
  const classes = "type-title text-[clamp(1rem,5.2vw,1.75rem)]";
  return href ? <Link className={`inline-flex min-h-11 items-center ${classes}`} href={href}>{NAME}</Link> : <span className={classes}>{NAME}</span>;
}
