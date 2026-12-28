import type { Messages } from "../../lib/messages";
import Icon from "./line-icon";

/** What the subscription brings, side by side where there is room. */
export default function PremiumFeatures({ labels, wide = false }: { labels: Messages; wide?: boolean }) {
  const features = [{ title: labels.supportTitle, text: labels.supportText }, { title: labels.recapCard, text: labels.recapCardText }, { title: labels.insightsTitle, text: labels.insightsCardText }, { title: labels.exportTitle, text: labels.exportText }];
  return (
    <ul className={`grid gap-x-8 gap-y-5 ${wide ? "md:grid-cols-2" : ""}`}>
      {features.map(({ title, text }) => (
        <li className="flex gap-3.5" key={title}>
          <Icon name="check" className="mt-0.5 size-6" />
          <span><strong className="type-title block text-xl">{title}</strong><span className="mt-1 block leading-snug">{text}</span></span>
        </li>
      ))}
    </ul>
  );
}
