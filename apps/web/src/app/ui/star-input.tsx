"use client";

import { useState } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { formatRating } from "../../lib/format";
import type { Messages } from "../../lib/messages";
import Button from "./button";
import { Star, starFill } from "./stars";

type StarInputProps = { value: number | null; onChange: (value: number | null) => void; language: AppLanguage; labels: Messages };

/** Ten radio buttons, one per half star, so that the keyboard and screen readers work as usual. */
export default function StarInput({ value, onChange, language, labels }: StarInputProps) {
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? value ?? 0;

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-sm font-semibold text-slate-200">{labels.rating}</legend>
      <div className="flex min-h-12 items-center gap-4">
        <div className="-ml-1 flex" onPointerLeave={() => setPreview(null)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <span className="relative grid size-11 place-items-center" key={star}>
              <Star fill={starFill(shown, star)} size={34} />
              {[star - 0.5, star].map((rating) => (
                <label
                  className={`absolute inset-y-0 w-1/2 cursor-pointer rounded has-focus-visible:outline-2 has-focus-visible:outline-indigo-300 ${rating === star ? "right-0" : "left-0"}`}
                  key={rating}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") setPreview(rating); }}
                >
                  <input className="sr-only" type="radio" name="gig-rating" checked={value === rating} onChange={() => onChange(rating)} aria-label={`${formatRating(rating, language)} ${labels.outOf}`} />
                </label>
              ))}
            </span>
          ))}
        </div>
        {value !== null && <>
          <span className="text-sm font-semibold tabular-nums text-white" aria-hidden="true">{formatRating(shown, language)}</span>
          <Button variant="chip" className="p-2" onClick={() => { onChange(null); setPreview(null); }}>{labels.clearRating}</Button>
        </>}
      </div>
      <p className="mt-0.5 text-xs text-slate-400">{labels.ratingHint}</p>
    </fieldset>
  );
}
