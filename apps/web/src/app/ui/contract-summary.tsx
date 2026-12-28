import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { Subscription } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import { formatAmount, formatPeriodEnd, PLANS } from "../../lib/plans";

type ContractSummaryProps = { current: NonNullable<Subscription["current"]>; login?: string; language: AppLanguage; labels: Messages };

/** The subscription that is about to end, to check before confirming. */
export default function ContractSummary({ current, login, language, labels: t }: ContractSummaryProps) {
  const plan = current.plan && PLANS[current.plan];
  const rows = [
    { label: t.contract, value: plan ? `${t.premium}, ${t[plan.name].toLowerCase()}` : t.premium },
    { label: t.login, value: login },
    { label: t.price, value: plan && current.amount !== null ? `${formatAmount(current.amount, current.currency, language)} ${t[plan.period]}` : null },
    { label: t.paidUntil, value: formatPeriodEnd(current, language) },
  ];
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-[auto_1fr]">
      {rows.map(({ label, value }) => value && <div className="sm:contents" key={label}><dt>{label}</dt><dd className="min-w-0 font-bold wrap-break-word">{value}</dd></div>)}
    </dl>
  );
}
