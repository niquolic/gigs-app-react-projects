import type { ReactNode } from "react";

/** Information or success message. For errors, use Alert. */
export default function Notice({ children, action, className = "" }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col items-start justify-between gap-3 rounded-xl border border-indigo-300/20 bg-indigo-400/10 px-4 py-3 text-sm leading-6 text-indigo-100 sm:flex-row sm:items-center ${className}`} role="status">
      <span>{children}</span>{action}
    </div>
  );
}
