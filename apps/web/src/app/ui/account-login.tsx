"use client";

import { useState, type FormEvent } from "react";
import { accountErrorMessage } from "../../lib/account-error";
import { api, type Account } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import Alert from "./alert";
import Button from "./button";
import LabelledInput, { LOGIN_FIELD } from "./labelled-input";

type AccountLoginProps = { account: Account; onChange: (account: Account) => void; labels: Messages };

/** Login of the account, which is also the address of the public profile, and the form to change it. */
export default function AccountLogin({ account, onChange, labels }: AccountLoginProps) {
  const [editing, setEditing] = useState(false);
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function close() { setEditing(false); setLogin(""); setPassword(""); setError(""); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    try { onChange(await api.changeLogin(login.trim(), password)); close(); }
    catch (cause) { setError(accountErrorMessage(cause, labels)); }
    finally { setBusy(false); }
  }

  return (
    <section>
      <h3 className="text-sm font-semibold text-slate-300">{labels.login}</h3>
      <p className="mt-2 break-all text-sm text-white">{account.login}</p>
      {editing ? <form className="mt-4 space-y-4" onSubmit={submit}>
        <LabelledInput label={labels.newLogin} {...LOGIN_FIELD} title={labels.loginRules} hint={account.profile.isPublic ? labels.loginMoves : labels.loginRules} value={login} onValueChange={setLogin} />
        <LabelledInput label={labels.currentPassword} type="password" required autoComplete="current-password" value={password} onValueChange={setPassword} />
        {error && <Alert>{error}</Alert>}
        <div className="flex gap-2">
          <Button variant="secondary" size="small" disabled={busy} onClick={close}>{labels.cancel}</Button>
          <Button className="flex-1" size="small" type="submit" disabled={busy}>{labels.saveLogin}</Button>
        </div>
      </form> : <Button variant="chip" className="-ml-2 mt-1 p-2" onClick={() => setEditing(true)}>{labels.changeLogin}</Button>}
    </section>
  );
}
