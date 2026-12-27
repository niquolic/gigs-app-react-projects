import { translatedMetadata } from "../../../../lib/request-language";
import FeedView from "./feed-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.navFeed }));

export default function FeedPage() {
  return <FeedView />;
}
