import { useDashboard } from "../(member)/dashboard-shell";
import Button from "./button";
import Notice from "./notice";

/** Tells users with a private profile why nobody finds them. */
export default function PrivateProfileNotice({ className }: { className?: string }) {
  const { account, t, openAccount } = useDashboard();
  if (!account || account.profile.isPublic) return null;
  return <Notice className={className} action={<Button variant="secondary" size="small" className="shrink-0" onClick={openAccount}>{t.account}</Button>}>{t.privateProfileNotice}</Notice>;
}
