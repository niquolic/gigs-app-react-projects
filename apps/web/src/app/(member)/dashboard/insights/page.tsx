import { translatedMetadata } from "../../../../lib/request-language";
import InsightsView from "./insights-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.insightsTitle }));

export default function InsightsPage() {
  return <InsightsView />;
}
