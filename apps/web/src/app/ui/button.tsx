import type { ButtonHTMLAttributes, ComponentProps } from "react";
import Link from "next/link";

const VARIANTS = {
  primary: "rounded-xl bg-indigo-500 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 hover:bg-indigo-400",
  secondary: "rounded-xl border border-white/10 bg-white/[0.03] text-sm font-semibold text-slate-300 hover:bg-white/[0.08] hover:text-white",
  danger: "rounded-xl border border-rose-400/25 bg-rose-400/10 text-sm font-semibold text-rose-200 hover:bg-rose-400/20",
  link: "text-xs font-bold text-indigo-300 hover:text-white",
  chip: "rounded-lg text-xs font-semibold text-indigo-300 hover:bg-indigo-400/15 hover:text-white",
  icon: "shrink-0 border border-white/10 bg-white/5 text-slate-300",
};
const SIZES = { none: "", small: "px-4 py-2.5", medium: "px-5 py-3", large: "h-12 px-5" };

type Look = { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES; className?: string };

const look = ({ variant = "primary", size = "none", className = "" }: Look) =>
  `inline-flex items-center justify-center transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

/** Every button of the site. It never submits a form unless `type="submit"` is given. */
export default function Button({ variant, size, type = "button", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & Look) {
  return <button {...props} type={type} className={look({ variant, size, className })} />;
}

/** Link to another page that looks like a button. */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Look) {
  return <Link {...props} className={look({ variant, size, className })} />;
}
