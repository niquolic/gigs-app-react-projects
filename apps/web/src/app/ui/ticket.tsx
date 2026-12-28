import type { ReactNode } from "react";
import { TONES, type Tone } from "../../lib/tones";

type TicketProps = { tone: Tone; stub: ReactNode; children: ReactNode; as?: "article" | "li" | "div"; className?: string };

/** Ticket of a list: a stub on the left, torn along the dashes, then what it is about. */
export default function Ticket({ tone, stub, children, as: Element = "article", className = "" }: TicketProps) {
  return (
    <Element className={`ticket grid grid-cols-[var(--tear)_minmax(0,1fr)] [--tear:78px] sm:[--tear:120px] ${TONES[tone]} ${className}`}>
      <div className="flex flex-col justify-center border-r-2 border-dashed py-3 pl-3 sm:pl-5">{stub}</div>
      {children}
    </Element>
  );
}
