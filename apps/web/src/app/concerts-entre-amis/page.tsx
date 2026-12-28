import GuidePage, { guideMetadata } from "../ui/guide-page";

export const generateMetadata = guideMetadata("friends");

export default function Page() {
  return <GuidePage name="friends" />;
}
