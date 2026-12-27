import { translatedMetadata } from "../../../../lib/request-language";
import ImportView from "./import-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.importTitle }));

export default function ImportPage() {
  return <ImportView />;
}
