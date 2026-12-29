import { translatedMetadata } from "../../../../lib/request-language";
import ConcertMapView from "./concert-map-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.mapTitle }));

export default function MapPage() {
  return <ConcertMapView />;
}
