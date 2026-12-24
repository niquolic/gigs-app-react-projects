import type { ReactNode } from "react";
import Button from "./button";

type AlertProps = { children: ReactNode; className?: string; retry?: { label: string; onClick: () => void } };

/** Error message, read out by screen readers as soon as it appears. */
export default function Alert({ children, className = "", retry }: AlertProps) {
  return (
    <div className={`flex flex-col items-start justify-between gap-3 rounded-xl border border-rose-400/25 bg-rose-400/10 text-sm text-rose-200 sm:flex-row sm:items-center ${retry ? "p-4" : "px-4 py-3"} ${className}`} role="alert">
      <span>{children}</span>
      {retry && <Button variant="secondary" size="small" onClick={retry.onClick}>{retry.label}</Button>}
    </div>
  );
}
