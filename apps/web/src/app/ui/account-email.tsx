"use client";

import { useState, type FormEvent } from "react";
import { accountErrorMessage } from "../../lib/account-error";
import { api, type Account } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import Alert from "./alert";
import Button from "./button";
import LabelledInput from "./labelled-input";

type AccountEmailProps = { account: Account; onChange: (account: Account) => void; labels: Messages };

const BADGE = "shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold";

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
    catch (cause) { setError(accountErrorMessage(cause, labels)); }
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
      <h3 className="text-sm font-semibold text-slate-300">{labels.email}</h3>
      {account.email && <p className="mt-2 flex items-center justify-between gap-3 text-sm text-white"><span className="min-w-0 break-all">{account.email}</span><span className={`${BADGE} bg-emerald-400/15 text-emerald-200`}>{labels.confirmed}</span></p>}
      {account.pendingEmail && <>
        <p className="mt-2 flex items-center justify-between gap-3 text-sm text-white"><span className="min-w-0 break-all">{account.pendingEmail}</span><span className={`${BADGE} bg-amber-300/15 text-amber-200`}>{labels.toConfirm}</span></p>
        <p className="mt-1 text-xs leading-5 text-slate-400">{labels.pendingHint}</p>
      </>}
      {!account.email && !account.pendingEmail && <p className="mt-2 text-xs leading-5 text-slate-400">{labels.noEmailHint}</p>}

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
        <div className="-ml-2 mt-2 flex flex-wrap gap-1">
          <Button variant="chip" className="p-2" onClick={() => { setResent(false); setError(""); setEditing(true); }}>{account.email || account.pendingEmail ? labels.changeEmail : labels.addEmail}</Button>
          {account.pendingEmail && <Button variant="chip" className="p-2" disabled={busy} onClick={() => void run(async () => { await api.resendConfirmation(); setResent(true); })}>{labels.resendEmail}</Button>}
        </div>
      </>}
      <p className="text-xs text-indigo-200" role="status">{resent && labels.emailResent}</p>
    </section>
  );
}
