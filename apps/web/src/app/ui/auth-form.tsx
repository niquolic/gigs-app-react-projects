"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { errorMessage } from "../../lib/error-message";
import { messages } from "../../lib/messages";
import { ApiError } from "../../lib/request";
import { withReturnPath } from "../../lib/return-path";
import Alert from "./alert";
import Button from "./button";
import LabelledInput, { ACCOUNT_BOX, ACCOUNT_LABEL, LOGIN_FIELD, MIN_PASSWORD_LENGTH } from "./labelled-input";
import { CurrencyOptions, LanguageOptions } from "./preference-options";
import Select from "./select";

/** `next` is the page to open once logged in. */
type Props = { mode: "login" | "register"; language: AppLanguage; next?: string };

export default function AuthForm({ mode, language, next }: Props) {
  const t = messages[language];
  const router = useRouter();
  const registering = mode === "register";
  const [login, setLogin] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  /** Language of the account: the one of the page, until another is chosen here. */
  const [chosen, setChosen] = useState<AppLanguage | null>(null);
  const accountLanguage = chosen ?? language;
  const [currency, setCurrency] = useState("EUR");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (registering && password !== confirm) {
      setError(t.passwordMismatch);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password, ...(registering ? { email, language: accountLanguage, currency } : {}) }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(errorMessage(new ApiError(response.status, "", data?.code), t));
        return;
      }
      router.push(mode === "login" ? next ?? "/dashboard" : withReturnPath("/login?notice=registered", next));
      router.refresh();
    } catch {
      setError(t.genericError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <LabelledInput label={t.login} {...(registering ? { ...LOGIN_FIELD, title: t.loginRules, hint: t.loginHint } : { required: true, maxLength: 100, autoComplete: "username" })} value={login} onValueChange={setLogin} placeholder={t.loginPlaceholder} />
      {registering && <LabelledInput label={t.email} type="email" required maxLength={254} autoComplete="email" value={email} onValueChange={setEmail} placeholder={t.emailPlaceholder} />}
      <LabelledInput label={t.password} type="password" required minLength={registering ? MIN_PASSWORD_LENGTH : undefined} autoComplete={registering ? "new-password" : "current-password"} value={password} onValueChange={setPassword} placeholder={t.passwordPlaceholder} />
      {!registering && <p className="text-right text-sm"><Link className="font-semibold text-indigo-300 hover:text-indigo-200" href="/forgot-password">{t.forgotTitle}</Link></p>}
      {registering && <>
        <LabelledInput label={t.confirmPassword} type="password" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" value={confirm} onValueChange={setConfirm} />
        <div className="grid grid-cols-2 gap-3">
          <label className={ACCOUNT_LABEL}>{t.language}
            <Select className={ACCOUNT_BOX} value={accountLanguage} onChange={(event) => setChosen(event.target.value as AppLanguage)}><LanguageOptions /></Select>
          </label>
          <label className={ACCOUNT_LABEL}>{t.currency}
            <Select className={ACCOUNT_BOX} value={currency} onChange={(event) => setCurrency(event.target.value)}><CurrencyOptions language={language} /></Select>
          </label>
        </div>
      </>}
      {error && <Alert>{error}</Alert>}
      <Button className="w-full" size="large" type="submit" disabled={loading}>{registering ? (loading ? t.registering : t.register) : (loading ? t.loggingIn : t.logIn)}</Button>
    </form>
  );
}
