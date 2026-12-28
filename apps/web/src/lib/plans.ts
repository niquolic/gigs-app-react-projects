import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { Plan, Preferences, Subscription } from "./api";
import { formatGigDate, formatMoney } from "./format";
import type { Tone } from "./tones";

type CurrentSubscription = NonNullable<Subscription["current"]>;

/** How each plan is shown. The names are the ones of the messages. */
export const PLANS = {
  MONTHLY: { tone: "sky", name: "planMonthly", period: "perMonth", text: "planMonthlyText", action: "subscribeMonthly" },
  YEARLY: { tone: "yellow", name: "planYearly", period: "perYearPrice", text: "planYearlyText", action: "subscribeYearly" },
} as const satisfies Record<Plan, { tone: Tone } & Record<string, string>>;

/** The one of the user when it can be used to pay, or else the first one. */
export const paymentCurrency = ({ currencies }: Subscription, { currency }: Preferences) => currencies.includes(currency) ? currency : currencies[0];

/** Amounts are in cents or pence. */
export const formatAmount = (amount: number, currency: string, language: AppLanguage) => formatMoney(amount / 100, currency, language);

/** How much less a year costs than twelve months, in whole percents: 0.49. */
export function yearlySaving(offers: Subscription["offers"]) {
  const amountOf = (plan: Plan) => offers.find((offer) => offer.plan === plan)?.amount ?? 0;
  const year = amountOf("MONTHLY") * 12;
  return year > 0 ? Math.floor((1 - amountOf("YEARLY") / year) * 100) / 100 : 0;
}

/** Last day of what is paid. */
export const formatPeriodEnd = ({ endsAt, renewsAt }: CurrentSubscription, language: AppLanguage) => formatGigDate(endsAt ?? renewsAt, language, { day: "numeric", month: "long", year: "numeric" });
