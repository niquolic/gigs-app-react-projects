import type { SelectHTMLAttributes } from "react";
import { BOX_OK, INPUT, LABEL } from "./field";

/** Native list with our own arrow: the browser's one sticks to the right edge. */
export default function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${INPUT} ${BOX_OK} cursor-pointer appearance-none truncate bg-(image:--select-arrow) bg-[position:right_.75rem_center] bg-no-repeat pr-9! disabled:cursor-wait disabled:opacity-60 ${className}`} />;
}

/** The same, under its name. */
export function LabelledSelect({ label, className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return <label className={`block min-w-0 ${LABEL} ${className}`}>{label}<Select {...props} className="mt-1.5" /></label>;
}
