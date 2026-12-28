import type { ReactNode } from "react";
import Button from "./button";

type AlertProps = { children: ReactNode; className?: string; retry?: { label: string; onClick: () => void } };

/** Error message, read out by screen readers as soon as it appears. */
export default function Alert({ children, className = "", retry }: AlertProps) {
  return (
    <div className={`on-color flex flex-col items-start justify-between gap-3 bg-red px-5 py-4 font-semibold leading-snug sm:flex-row sm:items-center ${className}`} role="alert">
      <span>{children}</span>
      {retry && <Button variant="secondary" size="small" onClick={retry.onClick}>{retry.label}</Button>}
    </div>
  );
}
