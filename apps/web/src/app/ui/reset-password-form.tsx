"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { accountErrorMessage } from "../../lib/account-error";
import { linkToken } from "../../lib/link-token";
import { messages } from "../../lib/messages";
import { send } from "../../lib/request";
import Alert from "./alert";
import Button from "./button";
import LabelledInput, { MIN_PASSWORD_LENGTH } from "./labelled-input";

export default function ResetPasswordForm({ language }: { language: AppLanguage }) {
  const t = messages[language];
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) { setError(t.passwordMismatch); return; }
    if (!linkToken()) { setError(t.invalidLink); return; }
    setSaving(true);
    try {
      await send("POST", "/password/reset", { token: linkToken(), password });
      router.replace("/login?notice=reset");
    } catch (cause) {
      setError(accountErrorMessage(cause, t)); setSaving(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      <LabelledInput label={t.newPassword} type="password" required minLength={MIN_PASSWORD_LENGTH} maxLength={72} autoComplete="new-password" value={password} onValueChange={setPassword} />
      <LabelledInput label={t.confirmPassword} type="password" required minLength={MIN_PASSWORD_LENGTH} maxLength={72} autoComplete="new-password" value={confirmation} onValueChange={setConfirmation} />
      {error && <Alert>{error}</Alert>}
      <Button className="w-full" size="large" type="submit" disabled={saving}>{saving ? t.savingGig : t.resetSubmit}</Button>
    </form>
  );
}
