import Link from "next/link";
import type { ReactNode } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { Attendee } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import { profilePath } from "../../lib/return-path";
import { toneOf } from "../../lib/tones";
import RatingStars from "./rating-stars";
import Ticket from "./ticket";

/** Member who was at a concert, or who will be, with what they thought of it. */
export default function AttendeeTicket({ attendee: { login, followed, rating, review }, language, labels }: { attendee: Attendee; language: AppLanguage; labels: Messages }) {
  const stub: ReactNode = <span className="type-title text-3xl uppercase" aria-hidden="true">{login[0]}</span>;
  return (
    <Ticket as="li" tone={toneOf(login)} stub={stub}>
      <div className="flex min-w-0 flex-col gap-x-6 gap-y-2 px-3.5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <Link className="type-title block truncate py-0.5 text-[1.4rem] hover:underline" href={profilePath(login)}>{login}</Link>
          {followed && <p className="type-print text-sm">{labels.followedMember}</p>}
          {review && <p className="mt-2 whitespace-pre-line wrap-break-word leading-snug">{review}</p>}
        </div>
        {rating !== null && <RatingStars rating={rating} language={language} labels={labels} />}
      </div>
    </Ticket>
  );
}
