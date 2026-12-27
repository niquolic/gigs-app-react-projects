import type { PublicGig } from "../../lib/api";
import { sameConcert } from "../../lib/community";
import { isUpcoming } from "../../lib/format";
import { useDashboard } from "../(member)/dashboard-shell";
import Button from "./button";

export type AttendedConcert = Pick<PublicGig, "bands" | "date" | "venue" | "city" | "country">;

/** "I was there": opens the form to add a gig, filled with a concert of someone else. Says so when it is done. */
export default function AttendanceButton({ concert, size = "small" }: { concert: AttendedConcert; size?: "small" | "medium" }) {
  const { gigs, t, openCopy } = useDashboard();
  const upcoming = isUpcoming(concert.date);

  if (gigs.some((gig) => sameConcert(gig, concert))) return <span className="whitespace-nowrap py-1 text-xs font-semibold text-emerald-300">✓ {upcoming ? t.goingToo : t.wasThereToo}</span>;
  return size === "medium"
    ? <Button size="medium" onClick={() => openCopy(concert)}>{upcoming ? t.goThere : t.wasThere}</Button>
    : <Button variant="secondary" className="whitespace-nowrap px-3 py-1.5 text-xs!" aria-label={`${upcoming ? t.goThere : t.wasThere} : ${concert.bands.join(", ")}`} onClick={() => openCopy(concert)}>{upcoming ? t.goThere : t.wasThere}</Button>;
}
