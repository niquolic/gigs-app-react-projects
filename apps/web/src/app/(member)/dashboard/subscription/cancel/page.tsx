import { translatedMetadata } from "../../../../../lib/request-language";
import CancelView from "./cancel-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.cancelContract }));

export default function CancelPage() {
  return <CancelView />;
}
