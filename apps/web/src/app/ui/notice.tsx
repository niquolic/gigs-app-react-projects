import type { ReactNode } from "react";

/** Information or success message. For errors, use Alert. */
export default function Notice({ children, action, className = "" }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={`on-color flex flex-col items-start justify-between gap-3 bg-mint px-5 py-4 leading-snug sm:flex-row sm:items-center ${className}`} role="status">
      <span>{children}</span>{action}
    </div>
  );
}
