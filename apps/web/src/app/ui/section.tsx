import type { ReactNode } from "react";
import { TONES, type Tone } from "../../lib/tones";

type SectionProps = {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Puts the section on a coloured ground. */
  tone?: Tone;
  size?: "large" | "small";
};

/** Part of a page, under its own title. */
export default function Section({ title, action, children, className = "", tone, size = "large" }: SectionProps) {
  return (
    <section className={`min-w-0 ${tone ? `${TONES[tone]} p-5 sm:p-7` : ""} ${className}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2"><h2 className={`type-title ${size === "large" ? "text-[1.7rem] sm:text-[2rem]" : "text-[1.4rem]"}`}>{title}</h2>{action}</div>
      {children}
    </section>
  );
}
