import type { ButtonHTMLAttributes, ComponentProps } from "react";
import Link from "next/link";

const VARIANTS = {
  primary: "bg-action text-on-action font-bold hover:opacity-85",
  secondary: "border-2 border-current font-bold hover:bg-fg hover:text-inverse",
  danger: "bg-red text-ink font-bold hover:opacity-85",
  link: "font-bold underline underline-offset-4 hover:decoration-3",
  chip: "text-sm font-bold underline underline-offset-4 hover:decoration-3",
  icon: "size-11 shrink-0 hover:bg-fg hover:text-inverse",
};
const SIZES = { none: "", small: "min-h-11 px-3 py-2 sm:px-4 leading-tight", large: "min-h-13 px-6 py-2.5 leading-tight" };

type Look = { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES; className?: string };

const look = ({ variant = "primary", size = "none", className = "" }: Look) =>
  `inline-flex cursor-pointer items-center justify-center text-center transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;

/** Every button of the site. It never submits a form unless `type="submit"` is given. */
export default function Button({ variant, size, type = "button", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & Look) {
  return <button {...props} type={type} className={look({ variant, size, className })} />;
}

/** Link to another page that looks like a button. */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Look) {
  return <Link {...props} className={look({ variant, size, className })} />;
}
