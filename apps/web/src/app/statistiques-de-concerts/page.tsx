import GuidePage, { guideMetadata } from "../ui/guide-page";

export const generateMetadata = guideMetadata("stats");

export default function Page() {
  return <GuidePage name="stats" />;
}
