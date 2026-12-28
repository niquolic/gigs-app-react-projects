"use client";

import { api } from "../../../../../lib/api";
import { errorMessage } from "../../../../../lib/error-message";
import { formatPeriodEnd } from "../../../../../lib/plans";
import { useAction } from "../../../../../lib/use-action";
import Alert from "../../../../ui/alert";
import Button from "../../../../ui/button";
import ContractPage from "../../../../ui/contract-page";
import ContractSummary from "../../../../ui/contract-summary";
import Notice from "../../../../ui/notice";
import { useDashboard } from "../../../dashboard-shell";

/** Stops the renewal, after a summary. The access stays until the end of what is paid. */
export default function CancelView() {
  const { preferences: { language }, account, t } = useDashboard();
  const { busy, error, done, run } = useAction();
  return (
    <ContractPage title={t.cancelContract}>
      {(current, onChange) => current.endsAt
        ? <Notice className="w-full">{t.cancelledUntil} {formatPeriodEnd(current, language)}.{done && ` ${t.cancelReceipt}`}</Notice>
        : <>
          <ContractSummary current={current} login={account?.login} language={language} labels={t} />
          <p className="leading-snug">{t.cancelText} {t.cancelKeep}</p>
          {error !== null && <Alert className="w-full">{errorMessage(error, t)}</Alert>}
          <Button variant="danger" size="large" disabled={busy} onClick={() => void run(async () => onChange(await api.cancelSubscription()))}>{busy ? t.cancelling : t.confirmCancel}</Button>
        </>}
    </ContractPage>
  );
}
