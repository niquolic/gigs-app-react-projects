"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Alert from "./alert";
import Button from "./button";
import { CurrencyOptions, LanguageOptions } from "./preference-options";
import Select from "./select";

type Props = { mode: "login" | "register" };

const fieldClass = "mt-2 block w-full rounded-xl border border-white/10 bg-[#080f1d] px-4 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10";
const labelClass = "mb-5 block text-sm font-semibold text-slate-300";

export default function AuthForm({ mode }: Props) {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [language, setLanguage] = useState<"fr" | "en">("fr");
  const [currency, setCurrency] = useState("EUR");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (mode === "register" && password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login, password, ...(mode === "register" ? { language, currency } : {}) }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || "Une erreur est survenue. Réessaie.");
      router.push(mode === "login" ? "/dashboard" : "/login");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Une erreur est survenue. Réessaie.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-1">
      <label className={labelClass}>Identifiant
        <input className={fieldClass} required autoComplete="username" value={login} onChange={(event) => setLogin(event.target.value)} placeholder="Ton identifiant" />
      </label>
      <label className={labelClass}>Mot de passe
        <input className={fieldClass} required minLength={mode === "register" ? 8 : undefined} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Ton mot de passe" />
      </label>
      {mode === "register" && <>
        <label className={labelClass}>Confirmer le mot de passe
          <input className={fieldClass} required minLength={8} type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className={labelClass}>Langue
            <Select className={fieldClass} value={language} onChange={(event) => setLanguage(event.target.value as "fr" | "en")}><LanguageOptions /></Select>
          </label>
          <label className={labelClass}>Devise
            <Select className={fieldClass} value={currency} onChange={(event) => setCurrency(event.target.value)}><CurrencyOptions language="fr" /></Select>
          </label>
        </div>
      </>}
      {error && <Alert className="mb-4">{error}</Alert>}
      <Button className="mt-2 w-full" size="large" type="submit" disabled={loading}>{loading ? (mode === "login" ? "Connexion…" : "Création…") : (mode === "login" ? "Se connecter" : "Créer mon compte")}</Button>
    </form>
  );
}
