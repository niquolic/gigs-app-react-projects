import type { Messages } from "../../lib/messages";
import Alert from "./alert";
import Container from "./container";

/** Shown in place of a page while its data is missing. */
export default function LoadStatus({ failed, onRetry, labels }: { failed: boolean; onRetry: () => void; labels: Messages }) {
  return <Container>{failed
    ? <Alert className="my-8" retry={{ label: labels.retry, onClick: onRetry }}>{labels.genericError}</Alert>
    : <p className="py-8 text-lg" role="status">{labels.loadingPage}</p>}</Container>;
}
