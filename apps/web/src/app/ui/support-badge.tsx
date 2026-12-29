import type { Messages } from "../../lib/messages";
import Icon from "./line-icon";

/** Mark of the members who support the project: a small ticket. */
export default function SupportBadge({ labels }: { labels: Messages }) {
  return (
    <span className="on-color inline-flex -rotate-2 items-stretch bg-yellow text-base font-bold leading-none">
      <span className="flex items-center border-r-2 border-dashed px-2"><Icon name="heart" className="size-5" /></span>
      <span className="px-3 py-2.5">{labels.supporter}</span>
    </span>
  );
}
