import type { AppLanguage } from "@gigs/shared/api/contracts";
import { formatRating } from "../../lib/format";
import type { Messages } from "../../lib/messages";

export const STARS = [1, 2, 3, 4, 5];

const STAR_PATH = "M12 2.9L14.7 9.18L21.51 9.81L16.37 14.32L17.88 20.99L12 17.5L6.12 20.99L7.63 14.32L2.49 9.81L9.3 9.18Z";

/** One star, filled from the left: `fill` goes from 0 to 1. */
export function Star({ fill, size }: { fill: number; size: number }) {
  return (
    <svg className="block shrink-0" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d={STAR_PATH} vectorEffect="non-scaling-stroke" />
      {/* An inner svg cuts what goes past its width. */}
      {fill > 0 && <svg width={24 * fill} height="24" overflow="hidden"><path d={STAR_PATH} fill="currentColor" stroke="none" /></svg>}
    </svg>
  );
}

export const starFill = (rating: number, star: number) => Math.max(0, Math.min(1, rating - star + 1));

export default function RatingStars({ rating, language, labels, size = 18 }: { rating: number; language: AppLanguage; labels: Messages; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="inline-flex gap-px" role="img" aria-label={`${formatRating(rating, language)} ${labels.outOf}`}>
        {STARS.map((star) => <Star key={star} fill={starFill(rating, star)} size={size} />)}
      </span>
      <span className="type-print text-sm font-bold" aria-hidden="true">{formatRating(rating, language)}</span>
    </span>
  );
}
