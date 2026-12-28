import { TONES, type Tone } from "../../lib/tones";
import Button from "./button";

type PlanCardProps = { tone: Tone; name: string; price: string; period: string; text: string; action: string; disabled: boolean; onChoose: () => void };

/** One way to subscribe, with its price. */
export default function PlanCard({ tone, name, price, period, text, action, disabled, onChoose }: PlanCardProps) {
  return (
    <article className={`flex flex-col items-start gap-4 p-6 sm:p-8 ${TONES[tone]}`}>
      <h3 className="type-title text-2xl">{name}</h3>
      <p className="flex flex-wrap items-baseline gap-x-3"><strong className="type-title text-5xl sm:text-6xl">{price}</strong> <span className="text-lg">{period}</span></p>
      <p className="leading-snug">{text}</p>
      <Button size="large" className="mt-auto w-full" disabled={disabled} onClick={onChoose}>{action}</Button>
    </article>
  );
}
