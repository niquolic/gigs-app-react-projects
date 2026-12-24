import type { AppLanguage } from "@gigs/shared/api/contracts";
import { formatRating } from "../../lib/format";
import type { Messages } from "../../lib/messages";

const PATH = "M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.45 6.2 20.5l1.1-6.47L2.6 9.45l6.5-.95z";

/** One star, filled from the left: 0, 0.5 or 1. */
export function Star({ fill, size }: { fill: number; size: number }) {
  return (
    <span className="relative block shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      <svg className="absolute inset-0 fill-slate-600" width={size} height={size} viewBox="0 0 24 24"><path d={PATH} /></svg>
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: size * fill }}>
        <svg className="fill-amber-300" width={size} height={size} viewBox="0 0 24 24"><path d={PATH} /></svg>
      </span>
    </span>
  );
}

export const starFill = (rating: number, star: number) => Math.max(0, Math.min(1, rating - star + 1));

export default function Stars({ rating, language, labels, size = 16 }: { rating: number; language: AppLanguage; labels: Messages; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${formatRating(rating, language)} ${labels.outOf}`}>
      {[1, 2, 3, 4, 5].map((star) => <Star key={star} fill={starFill(rating, star)} size={size} />)}
    </span>
  );
}
