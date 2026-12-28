"use client";

import { formatAmount, paymentCurrency } from "../../lib/plans";
import { useDashboard } from "../(member)/dashboard-shell";
import { ButtonLink } from "./button";

/** Shows the subscription to those who do not have it. It stays away when there is nothing to buy, or on an error. */
export default function PremiumInvite() {
  const { preferences, subscription, t } = useDashboard();
  if (!subscription?.available || subscription.current) return null;
  const cheapest = Math.min(...subscription.offers.map(({ amount }) => amount));
  return (
    <aside className="on-color flex flex-wrap items-center justify-between gap-x-10 gap-y-5 bg-lavender p-5 sm:p-8" aria-label={t.premium}>
      <div className="min-w-0 flex-[1_1_320px]">
        <h2 className="type-title text-[1.7rem] sm:text-[2rem]">{t.inviteTitle}</h2>
        <p className="mt-2.5 max-w-2xl leading-snug">{t.inviteText}</p>
        <p className="mt-2.5 font-bold">{t.from} {formatAmount(cheapest, paymentCurrency(subscription, preferences), preferences.language)} {t.perMonth}</p>
      </div>
      <ButtonLink size="large" href="/dashboard/subscription">{t.seeSubscription}</ButtonLink>
    </aside>
  );
}
