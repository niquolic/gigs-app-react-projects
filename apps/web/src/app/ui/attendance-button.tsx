import type { PublicGig } from "../../lib/api";
import { sameConcert } from "../../lib/community";
import { isUpcoming } from "../../lib/format";
import { useDashboard } from "../(member)/dashboard-shell";
import Button from "./button";
import Icon from "./line-icon";

export type AttendedConcert = Pick<PublicGig, "bands" | "date" | "venue" | "city" | "country">;

/** "I was there": opens the form to add a gig, filled with a concert of someone else. Says so when it is done. */
export default function AttendanceButton({ concert, size = "small" }: { concert: AttendedConcert; size?: "small" | "large" }) {
  const { gigs, t, openCopy } = useDashboard();
  const upcoming = isUpcoming(concert.date);

  if (gigs.some((gig) => sameConcert(gig, concert))) return <span className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap font-bold"><Icon name="check" className="size-5" />{upcoming ? t.goingToo : t.wasThereToo}</span>;
  return <Button size={size} className="whitespace-nowrap" aria-label={`${upcoming ? t.goThere : t.wasThere} : ${concert.bands.join(", ")}`} onClick={() => openCopy(concert)}>{upcoming ? t.goThere : t.wasThere}</Button>;
}
