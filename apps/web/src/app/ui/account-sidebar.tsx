"use client";

import { useEffect, useRef } from "react";
import type { AppLanguage, UserPreferences } from "@gigs/shared/api/contracts";
import type { Account } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import AccountEmail from "./account-email";
import AccountLogin from "./account-login";
import AccountProfile from "./account-profile";
import Button from "./button";
import DeleteAccount from "./delete-account";
import { CurrencyOptions, LanguageOptions } from "./preference-options";
import Select from "./select";

type AccountSidebarProps = {
  open: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onChange: (preferences: UserPreferences) => void;
  onExport: () => void;
  canExport: boolean;
  saving: boolean;
  status: { error: boolean; message: string } | null;
  account: Account | null;
  onAccountChange: (account: Account) => void;
  labels: Messages;
};

const SELECT = "mt-2 block w-full rounded-xl border border-white/10 bg-[#0d1423] py-3 pl-4 text-sm font-semibold text-white outline-none transition focus-visible:border-indigo-400";

export default function AccountSidebar({ open, onClose, preferences, onChange, onExport, canExport, saving, status, account, onAccountChange, labels }: AccountSidebarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      id="account-sidebar"
      aria-labelledby="account-sidebar-title"
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[88%] max-w-sm translate-x-full border-l border-white/15 bg-[#111a2b] p-0 text-slate-100 shadow-2xl shadow-black/50 transition-[translate,display,overlay] transition-discrete duration-300 backdrop:bg-slate-950/70 backdrop:backdrop-blur-sm open:translate-x-0 starting:open:translate-x-full motion-reduce:transition-none"
    >
      <div className="flex h-full flex-col overflow-y-auto p-6">
        <div className="mb-8 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-white" id="account-sidebar-title">{labels.account}</h2>
          <Button variant="icon" className="size-9 rounded-lg hover:bg-white/10" onClick={onClose} aria-label={labels.close}>×</Button>
        </div>
        <div className="space-y-5">
          {account && <>
            <AccountLogin account={account} onChange={onAccountChange} labels={labels} />
            <AccountProfile account={account} onChange={onAccountChange} labels={labels} />
            <AccountEmail account={account} onChange={onAccountChange} labels={labels} />
          </>}
          <label className="block text-sm font-semibold text-slate-300">{labels.language}
            <Select className={SELECT} disabled={saving} value={preferences.language} onChange={(event) => onChange({ ...preferences, language: event.target.value as AppLanguage })}>
              <LanguageOptions />
            </Select>
          </label>
          <label className="block text-sm font-semibold text-slate-300">{labels.currency}
            <Select className={SELECT} disabled={saving} value={preferences.currency} onChange={(event) => onChange({ ...preferences, currency: event.target.value })}>
              <CurrencyOptions language={preferences.language} />
            </Select>
          </label>
          <div>
            <Button variant="secondary" size="large" className="w-full" disabled={!canExport} aria-describedby="account-export-hint" onClick={onExport}>{labels.exportGigs}</Button>
            <p className="mt-2 text-xs leading-5 text-slate-400" id="account-export-hint">{canExport ? labels.exportHint : labels.noGigs}</p>
          </div>
          <p className={`min-h-5 text-sm ${status?.error ? "text-rose-200" : "text-indigo-200"}`} role="status">{status?.message}</p>
        </div>
        <form className="mt-auto pt-6" action="/api/auth/logout" method="post">
          <Button variant="danger" size="large" className="w-full" type="submit">{labels.logout}</Button>
        </form>
        {account && <DeleteAccount labels={labels} onDeleted={() => window.location.assign("/login?notice=deleted")} />}
      </div>
    </dialog>
  );
}
