"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import type { Account, Preferences } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import AccountEmail from "./account-email";
import AccountLogin from "./account-login";
import AccountProfile from "./account-profile";
import Button, { ButtonLink } from "./button";
import DeleteAccount from "./delete-account";
import Icon from "./line-icon";
import { CurrencyOptions, LanguageOptions } from "./preference-options";
import { LabelledSelect } from "./select";
import ThemeChoice from "./theme-choice";

/** What came of the last change, shown beside what was changed. */
export type AccountStatus = { about: "preferences" | "export"; error: boolean; message: string };

type AccountSidebarProps = {
  open: boolean;
  onClose: () => void;
  preferences: Preferences;
  onChange: (preferences: Preferences) => void;
  onExport: () => void;
  canExport: boolean;
  /** Whether what the subscription brings is open to this member. The server has the last word. */
  premium: boolean;
  saving: boolean;
  status: AccountStatus | null;
  account: Account | null;
  onAccountChange: (account: Account) => void;
  labels: Messages;
};

const Block = ({ children }: { children: ReactNode }) => <div className="border-b-2 px-5 py-6 sm:px-7">{children}</div>;

const StatusLine = ({ status, about }: { status: AccountStatus | null; about: AccountStatus["about"] }) => {
  const shown = status?.about === about ? status : null;
  return <p className={`mt-3 min-h-6 font-bold ${shown?.error ? "text-danger" : ""}`} role="status">{shown?.message}</p>;
};

export default function AccountSidebar({ open, onClose, preferences, onChange, onExport, canExport, premium, saving, status, account, onAccountChange, labels }: AccountSidebarProps) {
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
      className="on-page fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-[92%] max-w-md translate-x-full bg-page p-0 transition-[translate,display,overlay] transition-discrete duration-300 backdrop:bg-ink/70 open:translate-x-0 starting:open:translate-x-full motion-reduce:transition-none"
    >
      <div className="flex h-full flex-col overflow-y-auto">
        <div className="on-color flex items-center justify-between gap-3 bg-mint px-5 py-5 sm:px-7">
          <h2 className="type-title text-[1.7rem]" id="account-sidebar-title">{labels.account}</h2>
          <Button variant="icon" className="-mr-2" onClick={onClose} aria-label={labels.close}><Icon name="close" className="size-5" /></Button>
        </div>
        <Block>
          <h3 className="type-title mb-4 text-xl">{labels.preferences}</h3>
          <div className="grid gap-5">
            <div className="grid grid-cols-2 gap-2.5">
              <LabelledSelect label={labels.language} disabled={saving} value={preferences.language} onChange={(event) => onChange({ ...preferences, language: event.target.value as AppLanguage })}><LanguageOptions /></LabelledSelect>
              <LabelledSelect label={labels.currency} disabled={saving} value={preferences.currency} onChange={(event) => onChange({ ...preferences, currency: event.target.value })}><CurrencyOptions language={preferences.language} /></LabelledSelect>
            </div>
            <ThemeChoice disabled={saving} premium={premium} value={preferences.theme} onChange={(theme) => onChange({ ...preferences, theme })} labels={labels} />
          </div>
          <StatusLine status={status} about="preferences" />
        </Block>
        {account && <>
          <Block><AccountProfile account={account} supporter={premium} onChange={onAccountChange} labels={labels} /></Block>
          <Block><AccountLogin account={account} onChange={onAccountChange} labels={labels} /></Block>
          <Block><AccountEmail account={account} onChange={onAccountChange} labels={labels} /></Block>
        </>}
        <Block>
          <h3 className="type-title text-xl">{labels.premium}</h3>
          <p className="mb-4 mt-2 leading-snug">{labels.premiumShort}</p>
          <ButtonLink variant="secondary" size="small" href="/dashboard/subscription" onClick={onClose}>{labels.seeSubscription}</ButtonLink>
        </Block>
        <Block>
          <h3 className="type-title text-xl">{labels.yourGigs}</h3>
          <p className="mb-4 mt-2 leading-snug" id="account-export-hint">{premium ? canExport ? labels.exportHint : labels.noGigs : labels.exportPremium}</p>
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink variant="secondary" size="small" href="/dashboard/import" onClick={onClose}>{labels.importGigs}</ButtonLink>
            <Button variant="secondary" size="small" disabled={saving || !premium || !canExport} aria-describedby="account-export-hint" onClick={onExport}>{labels.exportGigs}</Button>
          </div>
          <StatusLine status={status} about="export" />
        </Block>
        <div className="px-5 py-6 sm:px-7">
          <form action="/api/auth/logout" method="post"><Button variant="secondary" size="large" className="w-full" type="submit">{labels.logout}</Button></form>
          {account && <DeleteAccount labels={labels} onDeleted={() => window.location.assign("/login?notice=deleted")} />}
        </div>
      </div>
    </dialog>
  );
}
