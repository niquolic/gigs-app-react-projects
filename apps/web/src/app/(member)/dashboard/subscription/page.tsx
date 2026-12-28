import { translatedMetadata } from "../../../../lib/request-language";
import SubscriptionView from "./subscription-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.premium }));

/** "from" tells which page of Stripe the user comes back from: see StripeGateway in the backend. */
export default async function SubscriptionPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { from } = await searchParams;
  return <SubscriptionView from={from === "checkout" || from === "portal" ? from : undefined} />;
}
