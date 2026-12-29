"use client";

import { useState } from "react";
import { errorMessage } from "../../lib/error-message";
import { api, type Account, type ProfileSettings } from "../../lib/api";
import { profilePath } from "../../lib/return-path";
import type { Messages } from "../../lib/messages";
import Alert from "./alert";
import Button, { ButtonLink } from "./button";
import Checkbox from "./checkbox";

type AccountProfileProps = { account: Account; /** Whether they have a badge to show. */ supporter: boolean; onChange: (account: Account) => void; labels: Messages };

/** What the other users can see. Each choice is saved at once. */
export default function AccountProfile({ account, supporter, onChange, labels }: AccountProfileProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const { profile } = account;
  const path = profilePath(account.login);

  async function save(changes: Partial<ProfileSettings>) {
    setBusy(true); setError(""); setCopied(false);
    try { onChange(await api.updateProfile({ ...profile, ...changes })); }
    catch (cause) { setError(errorMessage(cause, labels)); }
    finally { setBusy(false); }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(window.location.origin + path); setCopied(true); }
    // The link stays visible and can be selected.
    catch { setError(labels.genericError); }
  }

  return (
    <section>
      <h3 className="type-title mb-3 text-xl">{labels.publicProfile}</h3>
      <Checkbox label={labels.publicProfileOn} checked={profile.isPublic} disabled={busy || !(account.loginShareable || profile.isPublic)} onCheckedChange={(isPublic) => void save({ isPublic })} />
      <p className="mt-1 leading-snug">{account.loginShareable ? labels.publicProfileHint : labels.loginNotShareable}</p>
      {profile.isPublic && <div className="mt-2 space-y-2">
        <Checkbox label={labels.showReviews} checked={profile.showReviews} disabled={busy} onCheckedChange={(showReviews) => void save({ showReviews })} />
        <Checkbox label={labels.showUpcoming} checked={profile.showUpcoming} disabled={busy} onCheckedChange={(showUpcoming) => void save({ showUpcoming })} />
        {supporter && <div>
          <Checkbox label={labels.showSupport} checked={profile.showSupport} disabled={busy} onCheckedChange={(showSupport) => void save({ showSupport })} />
          <p className="leading-snug">{labels.showSupportHint}</p>
        </div>}
        <p className="type-print break-all border-2 border-dashed px-3 py-2.5 text-sm"><span className="sr-only">{labels.profileLink} : </span>{window.location.host}{path}</p>
        <div className="flex gap-2.5 pt-1">
          <Button size="small" className="flex-1" onClick={() => void copy()}>{labels.copyLink}</Button>
          <ButtonLink variant="secondary" size="small" href={path} target="_blank">{labels.openProfile}</ButtonLink>
        </div>
      </div>}
      {error && <Alert className="mt-3">{error}</Alert>}
      <p className="mt-2 font-bold" role="status">{copied && labels.linkCopied}</p>
    </section>
  );
}
