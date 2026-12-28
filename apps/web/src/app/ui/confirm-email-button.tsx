"use client";

import { useState } from "react";
import Link from "next/link";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { errorMessage } from "../../lib/error-message";
import { linkToken } from "../../lib/link-token";
import { messages } from "../../lib/messages";
import { send } from "../../lib/request";
import Alert from "./alert";
import Button from "./button";
import Notice from "./notice";

/** Asks for a click: mail scanners open the links by themselves, and must not confirm anything. */
export default function ConfirmEmailButton({ language }: { language: AppLanguage }) {
  const t = messages[language];
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function confirm() {
    setError("");
    if (!linkToken()) { setError(t.invalidLink); return; }
    setState("sending");
    try {
      await send("POST", "/email/confirm", { token: linkToken() });
      setState("done");
    } catch (cause) {
      setError(errorMessage(cause, t)); setState("idle");
    }
  }

  if (state === "done") return <Notice action={<Link className="shrink-0 font-bold underline underline-offset-4 hover:decoration-3" href="/dashboard">{t.openApp}</Link>}>{t.emailConfirmed}</Notice>;

  return (
    <div className="space-y-5">
      {error && <Alert>{error}</Alert>}
      <Button className="w-full" size="large" disabled={state === "sending"} onClick={() => void confirm()}>{state === "sending" ? t.sending : t.confirmEmailSubmit}</Button>
    </div>
  );
}
