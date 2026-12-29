import Link from "next/link";

export type Entry = { key: string; name: string; detail?: string; /** A number, or a text such as an average. */ count: number | string; href?: string; /** Instead of an address. */ onSelect?: () => void };

/** The first names of a large ranking are the largest. */
const LARGE = ["text-[clamp(3.2rem,8vw,6rem)]", "text-[clamp(2.75rem,6.5vw,4.75rem)]", "text-[clamp(2.4rem,5.2vw,3.75rem)]", "text-[clamp(2.1rem,4.2vw,3rem)]"];

/** Names in order, with their count or their average. */
export default function RankingList({ entries, large = false }: { entries: Entry[]; large?: boolean }) {
  return (
    <ol>{entries.map(({ key, name, detail, count, href, onSelect }, index) => (
      <li className="flex items-baseline justify-between gap-4 border-b-2 py-2.5" key={key}>
        <span className="min-w-0 wrap-break-word">
          <span className={`type-poster block ${large ? LARGE[Math.min(index, LARGE.length - 1)] : "text-3xl"}`}>{href ? <Link className="hover:underline" href={href}>{name}</Link> : onSelect ? <button type="button" className="type-poster cursor-pointer text-left hover:underline" onClick={onSelect}>{name}</button> : name}</span>
          {detail && <span className="type-print block text-sm text-soft">{detail}</span>}
        </span>
        <strong className={`type-title ${large ? "text-2xl sm:text-3xl" : "text-xl"}`}>{count}</strong>
      </li>
    ))}</ol>
  );
}
