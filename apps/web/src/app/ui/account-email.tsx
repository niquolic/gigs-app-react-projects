"use client";

import { useState, type FormEvent } from "react";
import { errorMessage } from "../../lib/error-message";
import { api, type Account } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import Alert from "./alert";
import Button from "./button";
import LabelledInput from "./labelled-input";

type AccountEmailProps = { account: Account; onChange: (account: Account) => void; labels: Messages };

const BADGE = "type-print shrink-0 px-2 py-0.5 text-sm font-bold text-ink";

/** Confirmed and pending addresses of the account, and the form to change them. */
export default function AccountEmail({ account, onChange, labels }: AccountEmailProps) {
  const [editing, setEditing] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true); setError(""); setResent(false);
    try { await action(); }
    catch (cause) { setError(errorMessage(cause, labels)); }
    finally { setBusy(false); }
  }

  function close() { setEditing(false); setEmail(""); setPassword(""); setError(""); }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      try { onChange(await api.changeEmail(email.trim(), password)); close(); }
      // The address may be saved even if its email failed: show it, with the button to send it again.
      catch (cause) { onChange(await api.getAccount()); throw cause; }
    });
  }

  return (
    <section>
      <h3 className="type-title text-xl">{labels.email}</h3>
      {account.email && <p className="mt-2 flex items-center justify-between gap-3 text-lg"><span className="min-w-0 break-all">{account.email}</span><span className={`${BADGE} bg-mint`}>{labels.confirmed}</span></p>}
      {account.pendingEmail && <>
        <p className="mt-2 flex items-center justify-between gap-3 text-lg"><span className="min-w-0 break-all">{account.pendingEmail}</span><span className={`${BADGE} bg-yellow`}>{labels.toConfirm}</span></p>
        <p className="mt-1 leading-snug">{labels.pendingHint}</p>
      </>}
      {!account.email && !account.pendingEmail && <p className="mt-2 leading-snug">{labels.noEmailHint}</p>}

      {editing ? <form className="mt-4 space-y-4" onSubmit={submit}>
        <LabelledInput label={labels.newEmail} type="email" required maxLength={254} autoComplete="email" value={email} onValueChange={setEmail} />
        <LabelledInput label={labels.currentPassword} type="password" required autoComplete="current-password" value={password} onValueChange={setPassword} />
        {error && <Alert>{error}</Alert>}
        <div className="flex gap-2">
          <Button variant="secondary" size="small" disabled={busy} onClick={close}>{labels.cancel}</Button>
          <Button className="flex-1" size="small" type="submit" disabled={busy}>{busy ? labels.sending : labels.sendConfirmation}</Button>
        </div>
      </form> : <>
        {error && <Alert className="mt-3">{error}</Alert>}
        <div className="mt-1 flex flex-wrap gap-x-5">
          <Button variant="chip" className="min-h-11" onClick={() => { setResent(false); setError(""); setEditing(true); }}>{account.email || account.pendingEmail ? labels.changeEmail : labels.addEmail}</Button>
          {account.pendingEmail && <Button variant="chip" className="min-h-11" disabled={busy} onClick={() => void run(async () => { await api.resendConfirmation(); setResent(true); })}>{labels.resendEmail}</Button>}
        </div>
      </>}
      <p className="font-bold" role="status">{resent && labels.emailResent}</p>
    </section>
  );
}
