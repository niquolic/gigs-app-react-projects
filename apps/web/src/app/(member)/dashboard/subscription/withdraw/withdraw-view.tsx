"use client";

import { useState, type FormEvent } from "react";
import { api, type Subscription, type Withdrawal } from "../../../../../lib/api";
import { errorMessage } from "../../../../../lib/error-message";
import { formatDateTime } from "../../../../../lib/format";
import { formatAmount } from "../../../../../lib/plans";
import { useAction } from "../../../../../lib/use-action";
import Alert from "../../../../ui/alert";
import Button, { ButtonLink } from "../../../../ui/button";
import ContractPage from "../../../../ui/contract-page";
import ContractSummary from "../../../../ui/contract-summary";
import LabelledInput from "../../../../ui/labelled-input";
import Notice from "../../../../ui/notice";
import { useDashboard } from "../../../dashboard-shell";

/** The right to change one's mind: a name, an address for the receipt, and one confirmation. */
export default function WithdrawView() {
  const { preferences: { language }, account, t } = useDashboard();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(account?.email ?? account?.pendingEmail ?? "");
  const [receipt, setReceipt] = useState<Withdrawal | null>(null);
  const { busy, error, run } = useAction();

  function submit(event: FormEvent<HTMLFormElement>, onChange: (subscription: Subscription) => void) {
    event.preventDefault();
    void run(async () => {
      setReceipt(await api.withdrawSubscription(name.trim(), email.trim()));
      onChange(await api.getSubscription());
    });
  }

  return (
    <ContractPage title={t.withdrawContract} text={receipt ? undefined : t.withdrawText} result={receipt && (
      <div className="grid w-full gap-4" role="status">
        <h2 className="type-title text-2xl">{t.withdrawnTitle}</h2>
        <p>{t.withdrawnOn} <strong>{formatDateTime(receipt.declaredAt, language)}</strong>.</p>
        <p className="leading-snug">{t.refundAmount}{language === "fr" ? " :" : ":"} <strong>{formatAmount(receipt.refunded, receipt.currency, language)}</strong>. {t.refundDelay}</p>
        {receipt.emailSent ? <p className="wrap-break-word">{t.receiptSent} <strong>{receipt.email}</strong>.</p> : <Alert>{t.receiptNotSent}</Alert>}
      </div>
    )}>
      {(current, onChange) => !current.withdrawable
        ? <Notice className="w-full" action={!current.endsAt && <ButtonLink variant="secondary" size="small" className="shrink-0" href="/dashboard/subscription/cancel">{t.cancelContract}</ButtonLink>}>{t.withdrawOver}</Notice>
        : <>
          <ContractSummary current={current} login={account?.login} language={language} labels={t} />
          <form className="grid w-full gap-5" onSubmit={(event) => submit(event, onChange)}>
            <LabelledInput label={t.fullName} required maxLength={100} autoComplete="name" value={name} onValueChange={setName} />
            <LabelledInput label={t.receiptEmail} type="email" required maxLength={254} autoComplete="email" value={email} onValueChange={setEmail} />
            {error !== null && <Alert>{errorMessage(error, t)}</Alert>}
            <Button variant="danger" size="large" type="submit" disabled={busy}>{busy ? t.withdrawing : t.confirmWithdraw}</Button>
          </form>
        </>}
    </ContractPage>
  );
}
