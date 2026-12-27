import { translatedMetadata } from "../../../../lib/request-language";
import GigsView from "./gigs-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.navGigs }));

export default function GigsPage() {
  return <GigsView />;
}
