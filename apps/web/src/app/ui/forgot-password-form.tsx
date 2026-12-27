"use client";

import { useState, type FormEvent } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { accountErrorMessage } from "../../lib/account-error";
import { messages } from "../../lib/messages";
import { send } from "../../lib/request";
import Alert from "./alert";
import Button from "./button";
import LabelledInput from "./labelled-input";
import Notice from "./notice";

export default function ForgotPasswordForm({ language }: { language: AppLanguage }) {
  const t = messages[language];
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setState("sending");
    try {
      await send("POST", "/password/forgot", { email: email.trim() });
      setState("sent");
    } catch (cause) {
      setError(accountErrorMessage(cause, t)); setState("idle");
    }
  }

  // Same answer whether the address is known or not.
  if (state === "sent") return <Notice>{t.forgotSent}</Notice>;

  return (
    <form className="space-y-5" onSubmit={submit}>
      <LabelledInput label={t.email} type="email" required maxLength={254} autoComplete="email" value={email} onValueChange={setEmail} />
      {error && <Alert>{error}</Alert>}
      <Button className="w-full" size="large" type="submit" disabled={state === "sending"}>{state === "sending" ? t.sending : t.forgotSubmit}</Button>
    </form>
  );
}
