"use client";

import type { ReactNode } from "react";
import { api, type Subscription } from "../../lib/api";
import { useSubscription } from "../../lib/use-subscription";
import { useDashboard } from "../(member)/dashboard-shell";
import { ButtonLink } from "./button";
import Container from "./container";
import LoadStatus from "./load-status";
import Notice from "./notice";
import PageHeader from "./page-header";

type Current = NonNullable<Subscription["current"]>;
type ContractPageProps = { title: string; text?: string; children: (current: Current, onChange: (subscription: Subscription) => void) => ReactNode; /** Shown in place of everything else once the contract is over. */ result?: ReactNode };

/** Page that ends the subscription. It asks Stripe for its state first: nobody must confirm on old information. */
export default function ContractPage({ title, text, children, result }: ContractPageProps) {
  const { t } = useDashboard();
  const { data, error, reload, setData } = useSubscription(api.refreshSubscription);
  if (!data) return <LoadStatus failed={error !== null} onRetry={() => void reload()} labels={t} />;
  return (
    <>
      <PageHeader title={title} subtitle={text} />
      <Container className="pt-8 sm:pt-10">
        <div className="grid max-w-2xl justify-items-start gap-7">
          {result ?? (data.current ? children(data.current, setData) : <Notice className="w-full">{t.noSubscription}</Notice>)}
          <ButtonLink variant="link" className="min-h-11" href="/dashboard/subscription">{t.backToSubscription}</ButtonLink>
        </div>
      </Container>
    </>
  );
}
