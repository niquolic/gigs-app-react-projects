import { translatedMetadata } from "../../../../lib/request-language";
import ProfileView from "./profile-view";

export const generateMetadata = translatedMetadata((t) => ({ title: t.profile }));

export default async function ProfilePage({ params }: { params: Promise<{ login: string }> }) {
  const login = readLogin((await params).login);
  // The key starts again when moving from one profile to another.
  return <ProfileView key={login} login={login} />;
}

/** A malformed address, such as "%", is simply unknown. */
function readLogin(value: string) {
  try { return decodeURIComponent(value); } catch { return value; }
}
