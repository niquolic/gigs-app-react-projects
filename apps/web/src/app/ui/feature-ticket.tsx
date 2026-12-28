import type { ReactNode } from "react";
import { TONES, type Tone } from "../../lib/tones";

type FeatureTicketProps = { tone: Tone; children: ReactNode; stub: ReactNode; tilted?: boolean };

/** The large ticket of a page. Its stub is on the right, or at the bottom on a phone. */
export default function FeatureTicket({ tone, children, stub, tilted = false }: FeatureTicketProps) {
  return (
    <article className={`grid md:ticket md:grid-cols-[minmax(0,1fr)_250px] md:[--tear:calc(100%-250px)] ${tilted ? "md:-rotate-1" : ""} ${TONES[tone]}`}>
      <div className="@container flex flex-col gap-5 p-5 sm:p-8">{children}</div>
      <div className="flex flex-row flex-wrap items-center justify-between gap-5 border-t-2 border-dashed p-5 md:flex-col md:flex-nowrap md:items-start md:border-l-2 md:border-t-0 md:p-7">{stub}</div>
    </article>
  );
}
