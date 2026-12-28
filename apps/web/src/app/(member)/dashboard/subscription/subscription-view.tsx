"use client";

import Link from "next/link";
import { useState } from "react";
import { api, type Plan, type Subscription } from "../../../../lib/api";
import { errorMessage } from "../../../../lib/error-message";
import { formatPercent } from "../../../../lib/format";
import { formatAmount, formatPeriodEnd, paymentCurrency, PLANS, yearlySaving } from "../../../../lib/plans";
import { useAction } from "../../../../lib/use-action";
import { useSubscription } from "../../../../lib/use-subscription";
import { useRedirect } from "../../../../lib/use-redirect";
import Alert from "../../../ui/alert";
import Barcode from "../../../ui/barcode";
import Button, { ButtonLink } from "../../../ui/button";
import Container from "../../../ui/container";
import FeatureTicket from "../../../ui/feature-ticket";
import LoadStatus from "../../../ui/load-status";
import Notice from "../../../ui/notice";
import PageHeader from "../../../ui/page-header";
import PlanCard from "../../../ui/plan-card";
import { CurrencyOptions } from "../../../ui/preference-options";
import PremiumFeatures from "../../../ui/premium-features";
import Section from "../../../ui/section";
import { LabelledSelect } from "../../../ui/select";
import { useDashboard } from "../../dashboard-shell";

export default function SubscriptionView({ from }: { from?: "checkout" | "portal" }) {
  const { t } = useDashboard();
  // Back from Stripe, the server asks it again: its message may not have arrived yet.
  const { data, error, reload, setData } = useSubscription(from ? api.refreshSubscription : api.getSubscription);

  if (!data) return <LoadStatus failed={error !== null} onRetry={() => void reload()} labels={t} />;
  return (
    <>
      <PageHeader title={t.premium} subtitle={t.premiumSubtitle} overlap={data.current !== null}>
        {data.current && <CurrentSubscription current={data.current} />}
      </PageHeader>
      <Container className="grid gap-12 pt-8 sm:gap-14 sm:pt-10">
        {from === "checkout" && (data.premium ? <Notice>{t.subscriptionThanks}</Notice>
          : <Notice action={<Button variant="secondary" size="small" className="shrink-0" onClick={() => void reload()}>{t.retry}</Button>}>{t.subscriptionPending}</Notice>)}
        {!data.current && !data.available && <Notice>{t.subscriptionClosed}</Notice>}
        <Section title={t.premiumIncluded}><PremiumFeatures wide labels={t} /></Section>
        {data.current ? <StopSubscription current={data.current} onChange={setData} /> : data.available && <Offers subscription={data} />}
      </Container>
    </>
  );
}

function Offers({ subscription }: { subscription: Subscription }) {
  const { preferences, t } = useDashboard();
  const { offers, currencies } = subscription;
  const [currency, setCurrency] = useState(paymentCurrency(subscription, preferences));
  const { busy, error, leave } = useRedirect();
  const [chosen, setChosen] = useState<Plan | null>(null);
  const saving = yearlySaving(offers);

  function choose(plan: Plan) {
    // The other plan keeps its look while the payment page opens, but nobody can open two of them.
    if (busy) return;
    setChosen(plan);
    void leave(() => api.startCheckout(plan, currency));
  }

  return (
    <Section title={t.choosePlan} action={<LabelledSelect className="w-full sm:w-64" label={t.currency} disabled={busy} value={currency} onChange={(event) => setCurrency(event.target.value)}><CurrencyOptions language={preferences.language} only={currencies} /></LabelledSelect>}>
      <div className="grid gap-5">
        <div className="grid gap-3.5 md:grid-cols-2">
          {offers.map(({ plan, amount }) => {
            const look = PLANS[plan];
            const opening = busy && plan === chosen;
            const text = plan === "YEARLY" && saving > 0 ? `${t[look.text]} ${formatPercent(saving, preferences.language)} ${t.yearlySaving}.` : t[look.text];
            return <PlanCard key={plan} tone={look.tone} name={t[look.name]} price={formatAmount(amount, currency, preferences.language)} period={t[look.period]} text={text} action={opening ? t.openingStripe : t[look.action]} disabled={opening} onChoose={() => choose(plan)} />;
          })}
        </div>
        {error !== null && <Alert>{errorMessage(error, t)}</Alert>}
        <p className="max-w-3xl leading-snug">{t.premiumCancelHint} {t.withdrawHint} {t.payHint}</p>
        <p className="max-w-3xl leading-snug">{t.acceptTerms} <Link className="font-bold underline underline-offset-4 hover:decoration-3" href="/legal/terms">{t.acceptTermsLink}</Link>.</p>
      </div>
    </Section>
  );
}

type Current = NonNullable<Subscription["current"]>;

function CurrentSubscription({ current }: { current: Current }) {
  const { preferences: { language }, t } = useDashboard();
  const { busy, error, leave } = useRedirect();
  const look = current.plan && PLANS[current.plan];
  const late = current.status === "past_due";
  const blocked = current.status === "unpaid" || current.status === "paused";

  return (
    <div className="grid gap-4">
      <FeatureTicket tone="yellow" stub={<><Button size="large" disabled={busy} onClick={() => void leave(api.openPortal)}>{busy ? t.openingStripe : t.manageSubscription}</Button><Barcode className="h-12 max-md:max-w-32" /></>}>
        <h2 className="type-title text-2xl">{t.yourSubscription}</h2>
        {look && current.amount !== null && <p className="flex flex-wrap items-baseline gap-x-3"><strong className="type-title text-5xl sm:text-6xl">{formatAmount(current.amount, current.currency, language)}</strong> <span className="text-lg">{t[look.period]}</span></p>}
        {!late && !blocked && <p className="type-print">{current.endsAt ? t.endsOn : t.renewsOn} {formatPeriodEnd(current, language)}</p>}
        <p className="leading-snug">{t.manageHint}</p>
      </FeatureTicket>
      {(late || blocked) && <Alert>{late ? t.paymentLate : t.subscriptionBlocked}</Alert>}
      {error !== null && <Alert>{errorMessage(error, t)}</Alert>}
    </div>
  );
}

/** Every way to end the subscription, or to take a cancellation back. */
function StopSubscription({ current, onChange }: { current: Current; onChange: (subscription: Subscription) => void }) {
  const { t } = useDashboard();
  const { busy, error, done, run } = useAction();
  return (
    <Section title={t.stopTitle}>
      <div className="grid justify-items-start gap-4">
        {done && <Notice className="w-full">{t.subscriptionResumed}</Notice>}
        <p className="max-w-3xl leading-snug">{t.premiumCancelHint}{current.withdrawable && ` ${t.withdrawHint}`}</p>
        <div className="flex flex-wrap gap-2.5">
          {current.endsAt
            ? <Button variant="secondary" size="small" disabled={busy} onClick={() => void run(async () => onChange(await api.resumeSubscription()))}>{busy ? t.resuming : t.resumeSubscription}</Button>
            : <ButtonLink variant="secondary" size="small" href="/dashboard/subscription/cancel">{t.cancelContract}</ButtonLink>}
          {current.withdrawable && <ButtonLink variant="secondary" size="small" href="/dashboard/subscription/withdraw">{t.withdrawContract}</ButtonLink>}
        </div>
        {error !== null && <Alert className="w-full">{errorMessage(error, t)}</Alert>}
      </div>
    </Section>
  );
}
