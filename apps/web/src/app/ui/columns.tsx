import type { ReactNode } from "react";

/** Main part of a page, with a narrower one beside it on a large screen, and below it on a phone. */
export default function Columns({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  if (!aside) return children;
  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
      <div className="grid min-w-0 gap-12">{children}</div>
      <aside className="grid min-w-0 gap-10">{aside}</aside>
    </div>
  );
}
