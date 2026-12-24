import type { Metadata } from "next";
import GigsView from "./gigs-view";

export const metadata: Metadata = { title: "Mes concerts" };

export default function GigsPage() {
  return <GigsView />;
}
