import GuidePage, { guideMetadata } from "../ui/guide-page";

export const generateMetadata = guideMetadata("diary");

export default function Page() {
  return <GuidePage name="diary" />;
}
