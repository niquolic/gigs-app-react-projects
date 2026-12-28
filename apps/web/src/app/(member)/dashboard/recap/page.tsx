import { translatedMetadata } from "../../../../lib/request-language";
import RecapView from "./recap-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.recapCard }));

export default function RecapPage() {
  return <RecapView />;
}
