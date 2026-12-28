import { translatedMetadata } from "../../../../../lib/request-language";
import WithdrawView from "./withdraw-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.withdrawContract }));

export default function WithdrawPage() {
  return <WithdrawView />;
}
