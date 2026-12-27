"use client";

import { useCallback } from "react";
import Link from "next/link";
import { api } from "../../../../lib/api";
import { sameConcert, venuePath } from "../../../../lib/community";
import { formatGigDate, formatPlace, formatRating, isUpcoming } from "../../../../lib/format";
import { useLoaded } from "../../../../lib/use-loaded";
import AttendanceButton from "../../../ui/attendance-button";
import GigRow from "../../../ui/gig-row";
import LoadStatus from "../../../ui/load-status";
import MemberRow from "../../../ui/member-row";
import Panel, { PageTitle } from "../../../ui/panel";
import PrivateProfileNotice from "../../../ui/private-profile-notice";
import Stars from "../../../ui/stars";
import { useDashboard } from "../../dashboard-shell";

export default function ConcertView({ date, venue, city }: { date: string; venue: string; city: string }) {
  const { gigs, version, account, preferences: { language }, t } = useDashboard();
  const { data, error, reload } = useLoaded(useCallback(() => api.getConcert({ date, venue, city }), [date, venue, city]), version);

  if (!data) return <LoadStatus failed={error !== null} onRetry={() => void reload()} labels={t} />;

  const mine = gigs.filter((gig) => sameConcert(gig, { date, venue, city }));
  const concert = data.summary ?? mine.at(0);
  const upcoming = isUpcoming(date);
  // The summary counts the user when their own profile is public.
  const average = data.summary?.averageRating ?? null;

  return (
    <>
      <PageTitle title={concert ? concert.bands.join(" · ") : formatPlace({ venue, city })} action={concert && !mine.length && <AttendanceButton concert={concert} size="medium" />} />
      <p className="-mt-3 mb-5 text-sm leading-6 text-slate-300">
        {formatGigDate(date, language, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        {" · "}<Link className="font-semibold text-indigo-300 transition hover:text-white hover:underline" href={venuePath({ venue, city })}>{formatPlace(concert ?? { venue, city })}</Link>
        {concert?.country && `, ${concert.country}`}
      </p>
      <PrivateProfileNotice className="mb-4 sm:mb-5" />
      <div className="grid gap-4 sm:gap-5">
        {mine.length > 0 && <Panel title={t.yourGig}><div className="-mt-2 [&>article:first-child]:border-t-0">{mine.map((gig) => <GigRow key={gig.id} gig={gig} />)}</div></Panel>}
        <Panel title={upcoming ? t.whoGoesTitle : t.whoWasThereTitle} action={!upcoming && average !== null && <span className="text-sm text-slate-400"><strong className="text-lg font-bold text-white">{formatRating(average, language)}</strong> ★ {t.average}</span>}>
          {data.attendees.length === 0 ? <p className="text-sm leading-6 text-slate-400">{t.noAttendee}</p> : (
            <ul>{data.attendees.map(({ login, followed, rating, review }) => (
              <MemberRow key={login} login={login} detail={followed && t.followedMember} action={!upcoming && rating !== null && <Stars rating={rating} language={language} labels={t} />}>
                {review && <p className="mt-2 whitespace-pre-line break-words pl-12 text-sm leading-6 text-slate-300">{review}</p>}
              </MemberRow>
            ))}</ul>
          )}
        </Panel>
      </div>
    </>
  );
}
