"use client";

import type { ReactNode } from "react";
import { ApiError } from "../../lib/request";
import { useLoaded } from "../../lib/use-loaded";
import { useDashboard } from "../(member)/dashboard-shell";
import Barcode from "./barcode";
import { ButtonLink } from "./button";
import FeatureTicket from "./feature-ticket";
import LoadStatus from "./load-status";
import PageHeader from "./page-header";
import PremiumFeatures from "./premium-features";

type PremiumPageProps<T> = { title: string; /** It must keep the same identity between renders. */ load: () => Promise<T>; children: (data: T, reload: () => Promise<void>) => ReactNode };

/** Page of the subscription. The server decides who can read it: the others are invited to subscribe. */
export default function PremiumPage<T>({ title, load, children }: PremiumPageProps<T>) {
  const { version, t } = useDashboard();
  const { data, error, reload } = useLoaded(load, version);

  if (error instanceof ApiError && error.code === "SUBSCRIPTION_REQUIRED") return (
    <PageHeader title={title} subtitle={t.premiumOnly} overlap>
      <FeatureTicket tilted tone="yellow" stub={<><ButtonLink size="large" href="/dashboard/subscription">{t.seeSubscription}</ButtonLink><Barcode className="h-12 max-md:max-w-32" /></>}>
        <h2 className="type-title text-3xl sm:text-4xl">{t.premium}</h2>
        <PremiumFeatures labels={t} />
      </FeatureTicket>
    </PageHeader>
  );
  if (!data) return <LoadStatus failed={error !== null} onRetry={() => void reload()} labels={t} />;
  return children(data, reload);
}
