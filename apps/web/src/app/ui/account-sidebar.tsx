"use client";

import { useEffect, useRef } from "react";
import type { AppLanguage, UserPreferences } from "@gigs/shared/api/contracts";

type AccountSidebarProps = {
  open: boolean;
  onClose: () => void;
  preferences: UserPreferences;
  onChange: (preferences: UserPreferences) => void;
  onExport: () => void;
  canExport: boolean;
  saving: boolean;
  status: { error: boolean; message: string } | null;
  labels: { account: string; language: string; currency: string; logout: string; close: string; exportGigs: string; exportHint: string; noGigs: string };
};

const SELECT_CLASS = `mt-2 block w-full appearance-none rounded-xl border border-white/10 bg-[#0d1423] bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='16'%20height='16'%20fill='none'%20stroke='%2394a3b8'%20stroke-width='2'%3E%3Cpath%20d='m4%206%204%204%204-4'/%3E%3C/svg%3E")] bg-[position:right_1rem_center] bg-no-repeat py-3 pl-4 pr-10 text-sm font-normal text-white outline-none transition focus-visible:border-indigo-400 disabled:cursor-wait disabled:opacity-60`;

export default function AccountSidebar({ open, onClose, preferences, onChange, onExport, canExport, saving, status, labels }: AccountSidebarProps) {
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
          <button className="grid size-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-xl text-slate-300 transition hover:bg-white/10" type="button" onClick={onClose} aria-label={labels.close}>×</button>
        </div>
        <div className="space-y-5">
          <label className="block text-sm font-semibold text-slate-300">{labels.language}
            <select className={SELECT_CLASS} disabled={saving} value={preferences.language} onChange={(event) => onChange({ ...preferences, language: event.target.value as AppLanguage })}>
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="block text-sm font-semibold text-slate-300">{labels.currency}
            <select className={SELECT_CLASS} disabled={saving} value={preferences.currency} onChange={(event) => onChange({ ...preferences, currency: event.target.value })}>
              <option value="EUR">EUR — Euro</option>
              <option value="USD">USD — US dollar</option>
              <option value="GBP">GBP — Pound sterling</option>
              <option value="CHF">CHF — Swiss franc</option>
              <option value="CAD">CAD — Canadian dollar</option>
            </select>
          </label>
          <div>
            <button className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-60" type="button" disabled={!canExport} aria-describedby="account-export-hint" onClick={onExport}>{labels.exportGigs}</button>
            <p className="mt-2 text-xs leading-5 text-slate-400" id="account-export-hint">{canExport ? labels.exportHint : labels.noGigs}</p>
          </div>
          <p className={`min-h-5 text-sm ${status?.error ? "text-rose-200" : "text-indigo-200"}`} role="status">{status?.message}</p>
        </div>
        <form className="mt-auto pt-6" action="/api/auth/logout" method="post">
          <button className="w-full rounded-xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-400/20" type="submit">{labels.logout}</button>
        </form>
      </div>
    </dialog>
  );
}
