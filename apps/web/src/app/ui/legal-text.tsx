import Link from "next/link";
import type { LegalText as Text } from "../../lib/legal/documents";

const MARKS = /(\[\[[^\]]+\]\]|\[[^\]]+\]\([^)]+\))/;

/** Text of a legal page, with its links and what is still missing: see LegalText. */
export default function LegalText({ children }: { children: Text }) {
  return children.split(MARKS).map((part, index) => {
    if (part.startsWith("[[")) return <mark className="bg-yellow px-1 font-bold text-ink" key={index}>{part.slice(1, -1)}</mark>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    return link ? <Link className="font-bold underline underline-offset-4 hover:decoration-3" href={link[2]} key={index}>{link[1]}</Link> : part;
  });
}
