"use client";

import { useState } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { formatRating } from "../../lib/format";
import type { Messages } from "../../lib/messages";
import Button from "./button";
import { LABEL } from "./field";
import { Dot, dotFill, DOTS } from "./rating-dots";

type RatingInputProps = { value: number | null; onChange: (value: number | null) => void; language: AppLanguage; labels: Messages };

/** Ten radio buttons, one per half point, so that the keyboard and screen readers work as usual. */
export default function RatingInput({ value, onChange, language, labels }: RatingInputProps) {
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? value ?? 0;

  return (
    <fieldset className="min-w-0">
      <legend className={`mb-1 ${LABEL}`}>{labels.rating}</legend>
      <div className="flex min-h-12 items-center gap-4">
        <div className="-ml-1 flex" onPointerLeave={() => setPreview(null)}>
          {DOTS.map((dot) => (
            <span className="relative grid size-11 place-items-center" key={dot}>
              <Dot fill={dotFill(shown, dot)} size={36} />
              {[dot - 0.5, dot].map((rating) => (
                <label
                  className={`absolute inset-y-0 w-1/2 cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-current ${rating === dot ? "right-0" : "left-0"}`}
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
          <span className="type-title text-xl" aria-hidden="true">{formatRating(shown, language)}</span>
          <Button variant="chip" className="min-h-11" onClick={() => { onChange(null); setPreview(null); }}>{labels.clearRating}</Button>
        </>}
      </div>
      <p className="mt-0.5 text-sm text-soft">{labels.ratingHint}</p>
    </fieldset>
  );
}
