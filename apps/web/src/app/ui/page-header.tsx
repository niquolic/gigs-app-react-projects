import type { ReactNode } from "react";
import { fitText } from "../../lib/fit-text";
import Container from "./container";

type PageHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  /** A name is written much larger than a title. */
  look?: "title" | "artist" | "member";
  children?: ReactNode;
  /** Lets the children, such as a large ticket, go over the edge of the coloured band. */
  overlap?: boolean;
};

const LOOKS = {
  title: "type-title text-[2.6rem] sm:text-[4.25rem]",
  artist: "type-poster leading-[.98]!",
  member: "type-title leading-[.95]!",
};

/** Largest size of a name: it grows with the screen, as long as its longest word fits. */
function nameSize(name: string, look: "artist" | "member") {
  const [letters, share, min, max] = look === "artist" ? ["poster", "15vw", 2.5, 13] as const : ["title", "10vw", 1.75, 8.5] as const;
  const fitted = fitText(name, { letters, wrap: "words", min, max, width: "min(100vw - 2.25rem, 72.5rem)" });
  return `min(${fitted}, max(4.5rem, ${share}))`;
}

/** Coloured top of a page, that carries on from the navigation. Its colour is set by the page around it. */
export default function PageHeader({ title, subtitle, action, look = "title", children, overlap = false }: PageHeaderProps) {
  return (
    <header className={`on-color pt-6 sm:pt-8 ${overlap ? "bg-linear-to-b from-band from-[calc(100%-7rem)] to-page to-[calc(100%-7rem)] pb-4" : "bg-band pb-9"}`}>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="min-w-0 max-w-full">
            <h1 className={`wrap-break-word text-balance ${LOOKS[look]}`} style={look !== "title" && typeof title === "string" ? { fontSize: nameSize(title, look) } : undefined}>{title}</h1>
            {subtitle && <div className="mt-3.5 max-w-3xl text-lg leading-snug sm:text-xl">{subtitle}</div>}
          </div>
          {action}
        </div>
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </header>
  );
}
