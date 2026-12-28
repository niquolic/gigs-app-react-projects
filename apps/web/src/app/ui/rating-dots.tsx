import type { AppLanguage } from "@gigs/shared/api/contracts";
import { formatRating } from "../../lib/format";
import type { Messages } from "../../lib/messages";

export const DOTS = [1, 2, 3, 4, 5];

/** One dot, filled from the left: 0, 0.5 or 1. */
export function Dot({ fill, size }: { fill: number; size: number }) {
  return <span className="block shrink-0 rounded-full border-2 border-current" style={{ width: size, height: size, background: `linear-gradient(90deg, currentColor ${fill * 100}%, transparent ${fill * 100}%)` }} aria-hidden="true" />;
}

export const dotFill = (rating: number, dot: number) => Math.max(0, Math.min(1, rating - dot + 1));

export default function RatingDots({ rating, language, labels, size = 16 }: { rating: number; language: AppLanguage; labels: Messages; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="inline-flex gap-1" role="img" aria-label={`${formatRating(rating, language)} ${labels.outOf}`}>
        {DOTS.map((dot) => <Dot key={dot} fill={dotFill(rating, dot)} size={size} />)}
      </span>
      <span className="type-print text-sm font-bold" aria-hidden="true">{formatRating(rating, language)}</span>
    </span>
  );
}
