"use client";

import { Fragment, useCallback } from "react";
import Link from "next/link";
import { api } from "../../../../lib/api";
import { artistPath, sameConcert, venuePath } from "../../../../lib/community";
import { formatGigDate, formatPlace, formatRating, isUpcoming } from "../../../../lib/format";
import { useLoaded } from "../../../../lib/use-loaded";
import AttendanceButton from "../../../ui/attendance-button";
import AttendeeTicket from "../../../ui/attendee-ticket";
import Container from "../../../ui/container";
import FeatureTicket from "../../../ui/feature-ticket";
import GigRow from "../../../ui/gig-row";
import LoadStatus from "../../../ui/load-status";
import PageHeader from "../../../ui/page-header";
import PosterName from "../../../ui/poster-name";
import PrivateProfileNotice from "../../../ui/private-profile-notice";
import Section from "../../../ui/section";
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

  const [headliner = "", ...others] = concert?.bands ?? [];
  const members = data.summary?.members ?? 0;

  return (
    <>
      <PageHeader overlap title={<span className="sr-only">{concert ? concert.bands.join(", ") : formatPlace({ venue, city })}</span>}>
        <FeatureTicket tone="sky" stub={<>
          <div>
            {!upcoming && average !== null && <p><strong className="type-title block text-5xl">{formatRating(average, language)}</strong> {t.average}</p>}
            {members > 0 && <p className="type-print mt-2 text-sm">{members} {members === 1 ? t.memberCountOne : t.memberCount}</p>}
          </div>
          {concert && <AttendanceButton concert={concert} size="large" />}
        </>}>
          <p className="type-print">{formatGigDate(date, language, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          <PosterName as="p" max={13} name={headliner || formatPlace({ venue, city })}>{headliner && <Link className="hover:underline" href={artistPath(headliner)}>{headliner}</Link>}</PosterName>
          {others.length > 0 && <p className="type-poster wrap-break-word text-3xl">+ {others.map((band, index) => <Fragment key={band}>{index > 0 && ", "}<Link className="hover:underline" href={artistPath(band)}>{band}</Link></Fragment>)}</p>}
          <p className="type-print"><Link className="font-bold underline underline-offset-4 hover:decoration-3" href={venuePath({ venue, city })}>{formatPlace(concert ?? { venue, city })}</Link>{concert?.country && `, ${concert.country}`}</p>
        </FeatureTicket>
      </PageHeader>
      <Container className="grid gap-12 pt-7">
        <PrivateProfileNotice />
        {mine.length > 0 && <Section title={t.yourGig}><div className="grid gap-2.5">{mine.map((gig) => <GigRow key={gig.id} gig={gig} />)}</div></Section>}
        <Section title={upcoming ? t.whoGoes : t.whoWasThere}>
          {data.attendees.length === 0 ? <p className="text-lg">{t.noAttendee}</p> : (
            <ul className="grid gap-2.5">{data.attendees.map((attendee) => <AttendeeTicket key={attendee.login} attendee={upcoming ? { ...attendee, rating: null } : attendee} language={language} labels={t} />)}</ul>
          )}
        </Section>
      </Container>
    </>
  );
}
