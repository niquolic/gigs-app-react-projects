import { translatedMetadata } from "../../../lib/request-language";
import HomeView from "./home-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.navHome }));

export default function HomePage() {
  return <HomeView />;
}
