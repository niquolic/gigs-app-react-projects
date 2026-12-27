import type { Messages } from "../../lib/messages";
import Alert from "./alert";

/** Shown in place of a page while its data is missing. */
export default function LoadStatus({ failed, onRetry, labels }: { failed: boolean; onRetry: () => void; labels: Messages }) {
  return failed
    ? <Alert retry={{ label: labels.retry, onClick: onRetry }}>{labels.genericError}</Alert>
    : <p className="text-sm leading-6 text-slate-400" role="status">{labels.loadingPage}</p>;
}
