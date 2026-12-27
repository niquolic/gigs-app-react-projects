import { translatedMetadata } from "../../../../lib/request-language";
import StatsView from "./stats-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.navStats }));

export default function StatsPage() {
  return <StatsView />;
}
