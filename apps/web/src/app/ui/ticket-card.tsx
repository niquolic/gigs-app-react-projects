import type { ReactNode } from "react";
import Barcode from "./barcode";

type TicketCardProps = { title: string; text: string; /** Printed on the stub, before the bars. */ mark?: string; children: ReactNode; footer?: ReactNode; as?: "h1" | "h2" };

/** Ticket that holds a short page: its stub is at the top. */
export default function TicketCard({ title, text, mark, children, footer, as: Title = "h1" }: TicketCardProps) {
  return (
    <div className="on-page ticket-tall bg-page [--tear:6.5rem]">
      <div className="flex h-26 items-center justify-between gap-6 border-b-2 border-dashed px-6 sm:px-9">{mark && <span className="type-title text-4xl">{mark}</span>}<Barcode className="h-12" /></div>
      <div className="px-6 pb-8 pt-7 sm:px-9">
        <Title className="type-title text-balance text-[2rem]">{title}</Title>
        <p className="mt-3 leading-snug">{text}</p>
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-5">{footer}</div>}
      </div>
    </div>
  );
}
