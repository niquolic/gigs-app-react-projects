import type { ReactNode } from "react";
import { fitText } from "../../lib/fit-text";

type PosterNameProps = { name: string; /** In rem. */ max?: number; as?: "h1" | "h2" | "p"; children?: ReactNode };

/** Name of an artist as large as its place allows. The parent must be a container (`@container`). */
export default function PosterName({ name, max = 11, as: Element = "h2", children }: PosterNameProps) {
  return <Element className="type-poster wrap-break-word leading-[.98]!" style={{ fontSize: fitText(name, { letters: "poster", wrap: "long", min: 2.25, max }) }}>{children ?? name}</Element>;
}
