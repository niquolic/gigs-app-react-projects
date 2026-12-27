import type { Metadata } from "next";
import ImportView from "./import-view";

export const metadata: Metadata = { title: "Importer mes concerts" };

export default function ImportPage() {
  return <ImportView />;
}
