import type { AppLanguage } from "@gigs/shared/api/contracts";
import { formatGigDate } from "../../lib/format";

/** Day, month and year on the stub of a ticket. */
export default function TicketDate({ date, language, year = true }: { date: string; language: AppLanguage; year?: boolean }) {
  return (
    <time dateTime={date.slice(0, 10)}>
      <span className="type-poster block text-[2.6rem]">{formatGigDate(date, language, { day: "numeric" })} </span>
      <span className="type-print mt-1 block text-sm">{formatGigDate(date, language, { month: "short", year: year ? "numeric" : undefined })}</span>
    </time>
  );
}
