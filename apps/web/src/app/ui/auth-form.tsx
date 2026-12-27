"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { accountErrorMessage } from "../../lib/account-error";
import { messages } from "../../lib/messages";
import { ApiError } from "../../lib/request";
import { withReturnPath } from "../../lib/return-path";
import Alert from "./alert";
import Button from "./button";
import LabelledInput, { ACCOUNT_BOX, ACCOUNT_LABEL, LOGIN_FIELD, MIN_PASSWORD_LENGTH } from "./labelled-input";
import { CurrencyOptions, LanguageOptions } from "./preference-options";
import Select from "./select";

/** `next` is the page to open once logged in. */
type Props = { mode: "login" | "register"; next?: string };

export default function AuthForm({ mode, next }: Props) {
  const router = useRouter();
  const registering = mode === "register";
  const [login, setLogin] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [language, setLanguage] = useState<"fr" | "en">("fr");
  const [currency, setCurrency] = useState("EUR");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (registering && password !== confirm) {
      setError(messages.fr.passwordMismatch);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password, ...(registering ? { email, language, currency } : {}) }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.code ? accountErrorMessage(new ApiError(response.status, "", data.code), messages.fr) : data?.message || messages.fr.genericError);
        return;
      }
      router.push(mode === "login" ? next ?? "/dashboard" : withReturnPath("/login?notice=registered", next));
      router.refresh();
    } catch {
      setError(messages.fr.genericError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <LabelledInput label="Identifiant" {...(registering ? { ...LOGIN_FIELD, title: messages.fr.loginRules, hint: messages.fr.loginHint } : { required: true, maxLength: 100, autoComplete: "username" })} value={login} onValueChange={setLogin} placeholder="Ton identifiant" />
      {registering && <LabelledInput label="Adresse email" type="email" required maxLength={254} autoComplete="email" value={email} onValueChange={setEmail} placeholder="toi@exemple.fr" />}
      <LabelledInput label="Mot de passe" type="password" required minLength={registering ? MIN_PASSWORD_LENGTH : undefined} autoComplete={registering ? "new-password" : "current-password"} value={password} onValueChange={setPassword} placeholder="Ton mot de passe" />
      {!registering && <p className="text-right text-sm"><Link className="font-semibold text-indigo-300 hover:text-indigo-200" href="/forgot-password">Mot de passe oublié ?</Link></p>}
      {registering && <>
        <LabelledInput label="Confirmer le mot de passe" type="password" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" value={confirm} onValueChange={setConfirm} />
        <div className="grid grid-cols-2 gap-3">
          <label className={ACCOUNT_LABEL}>Langue
            <Select className={ACCOUNT_BOX} value={language} onChange={(event) => setLanguage(event.target.value as "fr" | "en")}><LanguageOptions /></Select>
          </label>
          <label className={ACCOUNT_LABEL}>Devise
            <Select className={ACCOUNT_BOX} value={currency} onChange={(event) => setCurrency(event.target.value)}><CurrencyOptions language="fr" /></Select>
          </label>
        </div>
      </>}
      {error && <Alert>{error}</Alert>}
      <Button className="w-full" size="large" type="submit" disabled={loading}>{loading ? (mode === "login" ? "Connexion…" : "Création…") : (mode === "login" ? "Se connecter" : "Créer mon compte")}</Button>
    </form>
  );
}
