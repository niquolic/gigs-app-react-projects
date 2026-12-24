import type { SelectHTMLAttributes } from "react";

const ARROW = `bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='16'%20height='16'%20fill='none'%20stroke='%2394a3b8'%20stroke-width='2'%3E%3Cpath%20d='m4%206%204%204%204-4'/%3E%3C/svg%3E")] bg-[position:right_.75rem_center] bg-no-repeat`;

/** Native select with our own arrow: the browser's one sticks to the right edge. The caller gives the box style, without right padding. */
export default function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`cursor-pointer appearance-none truncate disabled:cursor-wait disabled:opacity-60 ${ARROW} ${className} pr-8`} />;
}
