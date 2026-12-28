"use client";

import { useState, type FormEvent } from "react";
import { errorMessage } from "../../lib/error-message";
import { api } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import Alert from "./alert";
import Button from "./button";
import LabelledInput from "./labelled-input";

/** Deletion in two steps, with the password: it cannot be undone. */
export default function DeleteAccount({ labels, onDeleted }: { labels: Messages; onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDeleting(true); setError("");
    try {
      await api.deleteAccount(password);
    } catch (cause) {
      setError(errorMessage(cause, labels)); setDeleting(false);
      return;
    }
    // The session is already closed on the server: this only clears the cookie.
    await fetch("/api/auth/logout", { method: "POST", redirect: "manual" }).catch(() => undefined);
    onDeleted();
  }

  if (!open) return <Button variant="link" className="mt-3 min-h-11 w-full" onClick={() => setOpen(true)}>{labels.deleteAccount}</Button>;

  return (
    <form className="mt-5 space-y-4 border-2 p-5" onSubmit={submit}>
      <h3 className="type-title text-xl">{labels.deleteAccount}</h3>
      <p className="leading-snug">{labels.deleteAccountWarning}</p>
      <LabelledInput label={labels.currentPassword} type="password" required autoComplete="current-password" value={password} onValueChange={setPassword} />
      {error && <Alert>{error}</Alert>}
      <div className="flex gap-2">
        <Button variant="secondary" size="small" disabled={deleting} onClick={() => { setOpen(false); setPassword(""); setError(""); }}>{labels.cancel}</Button>
        <Button variant="danger" className="flex-1" size="small" type="submit" disabled={deleting}>{deleting ? labels.deleting : labels.deleteForever}</Button>
      </div>
    </form>
  );
}
