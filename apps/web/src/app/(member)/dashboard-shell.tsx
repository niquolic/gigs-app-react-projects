"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import type { AppLanguage, UserPreferences } from "@gigs/shared/api/contracts";
import { api, type Account, type Gig, type GigValues } from "../../lib/api";
import { errorMessage } from "../../lib/error-message";
import { gigsWorkbook, WORKBOOK_NAME } from "../../lib/gigs-workbook";
import { rememberLanguage } from "../../lib/language";
import { messages, type Messages } from "../../lib/messages";
import { ApiError } from "../../lib/request";
import { returnPath, withReturnPath } from "../../lib/return-path";
import { downloadWorkbook } from "../../lib/xlsx-writer";
import type { AttendedConcert } from "../ui/attendance-button";
import AccountSidebar from "../ui/account-sidebar";
import Alert from "../ui/alert";
import Button from "../ui/button";
import GigEditor from "../ui/gig-editor";
import Icon from "../ui/line-icon";
import Logo from "../ui/logo";

type Dashboard = {
  /** Every gig of the user, upcoming ones included, newest first. */
  gigs: Gig[];
  /** Changes whenever the gigs do: pages reload their statistics with it. */
  version: number;
  preferences: UserPreferences;
  t: Messages;
  /** Null when it could not be loaded: the gigs still work. */
  account: Account | null;
  openAccount: () => void;
  openCreate: () => void;
  /** Adds a gig from a concert of someone else. */
  openCopy: (concert: AttendedConcert) => void;
  openEdit: (gig: Gig) => void;
  removeGig: (gig: Gig) => Promise<void>;
  /** Loads the gigs again, after a change made by a page. */
  reload: () => Promise<void>;
};

const DashboardContext = createContext<Dashboard | null>(null);

export function useDashboard() {
  const dashboard = useContext(DashboardContext);
  if (!dashboard) throw new Error("useDashboard must be used inside DashboardShell");
  return dashboard;
}

/** `language` is the one of this browser: used until the preferences are known, and by the titles of the tabs. */
export default function DashboardShell({ language, children }: { language: AppLanguage; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [version, setVersion] = useState(0);
  const [preferences, setPreferences] = useState<UserPreferences>({ language, currency: "EUR" });
  const [account, setAccount] = useState<Account | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Gig | null>(null);
  const [copied, setCopied] = useState<AttendedConcert | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountStatus, setAccountStatus] = useState<{ error: boolean; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const t = messages[preferences.language];

  const load = useCallback(async () => {
    setError(null);
    try {
      const [gigList, prefs, currentAccount] = await Promise.all([api.getGigs(), api.getPreferences(), api.getAccount().catch(() => null)]);
      setGigs(gigList.sort((a, b) => b.date.localeCompare(a.date)));
      setPreferences(prefs);
      setAccount(currentAccount);
      setVersion((current) => current + 1);
      setReady(true);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) router.replace(withReturnPath("/login", returnPath(window.location.pathname)));
      else setError(cause ?? true);
    }
  }, [router]);

  useEffect(() => { void load(); }, [load]);

  // The browser follows the account, so that the titles of the tabs and the pages for visitors speak the same language.
  useEffect(() => {
    if (!ready || preferences.language === language) return;
    rememberLanguage(preferences.language).then(() => router.refresh(), () => { /* Tried again at the next visit. */ });
  }, [ready, preferences.language, language, router]);

  const openAccount = useCallback(() => { setAccountStatus(null); setAccountOpen(true); }, []);
  const openCreate = useCallback(() => { setEditing(null); setCopied(null); setEditorOpen(true); }, []);
  const openCopy = useCallback((concert: AttendedConcert) => { setEditing(null); setCopied(concert); setEditorOpen(true); }, []);
  const openEdit = useCallback((gig: Gig) => { setEditing(gig); setEditorOpen(true); }, []);
  const removeGig = useCallback(async (gig: Gig) => {
    if (!window.confirm(t.confirmDelete)) return;
    try { await api.deleteGig(gig.id); await load(); }
    catch (cause) { setError(cause ?? true); }
  }, [t, load]);

  async function saveGig(values: GigValues) {
    if (editing) await api.editGig({ id: editing.id, ...values });
    else await api.addGig(values);
    setEditorOpen(false);
    void load();
  }

  async function savePreferences(next: UserPreferences) {
    const previous = preferences;
    setPreferences(next); setSaving(true); setAccountStatus(null);
    try {
      const saved = await api.updatePreferences(next);
      setPreferences(saved);
      setAccountStatus({ error: false, message: messages[saved.language].prefsSaved });
    } catch (cause) {
      setPreferences(previous);
      setAccountStatus({ error: true, message: errorMessage(cause, messages[previous.language]) });
    } finally { setSaving(false); }
  }

  function exportGigs() {
    try {
      downloadWorkbook(gigsWorkbook(gigs, t), WORKBOOK_NAME);
      setAccountStatus({ error: false, message: t.exported });
    } catch { setAccountStatus({ error: true, message: t.exportError }); }
  }

  const dashboard = useMemo(() => ({ gigs, version, preferences, t, account, openAccount, openCreate, openCopy, openEdit, removeGig, reload: load }), [gigs, version, preferences, t, account, openAccount, openCreate, openCopy, openEdit, removeGig, load]);

  const errorBanner = error !== null && <Alert className="mb-5" retry={{ label: t.retry, onClick: () => void load() }}>{errorMessage(error, t)}</Alert>;

  if (!ready) return <main className="grid min-h-screen place-content-center justify-items-center gap-4 px-4 text-slate-400"><Logo badge />{errorBanner || <p className="text-sm leading-6">{t.loading}</p>}</main>;

  const tabs = [
    { href: "/dashboard", label: t.navHome, icon: "home" as const },
    { href: "/dashboard/gigs", label: t.navGigs, icon: "ticket" as const },
    { href: "/dashboard/feed", label: t.navFeed, icon: "users" as const },
    { href: "/dashboard/stats", label: t.navStats, icon: "chart" as const },
  ];

  return (
    <DashboardContext value={dashboard}>
      <div className="min-h-screen bg-ink text-slate-100">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-white/10 px-4 sm:h-[76px] sm:px-8 lg:px-12 xl:px-20">
          <Logo badge href="/dashboard" />
          <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-white/10 bg-[#0b1220]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl sm:static sm:flex sm:gap-1 sm:border-0 sm:bg-transparent sm:pb-0 sm:backdrop-blur-none" aria-label={t.mainNav}>
            {tabs.map((tab) => {
              const current = pathname === tab.href;
              return (
                <Link className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition sm:min-h-0 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm ${current ? "text-white sm:bg-white/[0.08]" : "text-slate-400 hover:text-white"}`} key={tab.href} href={tab.href} aria-current={current ? "page" : undefined}>
                  <Icon name={tab.icon} className={`size-[22px] sm:hidden ${current ? "text-indigo-300" : ""}`} />
                  {tab.label}
                </Link>
              );
            })}
          </nav>
          <Button variant="secondary" size="small" aria-haspopup="dialog" aria-expanded={accountOpen} aria-controls="account-sidebar" onClick={openAccount}>{t.account}</Button>
        </header>
        <main className="mx-auto w-[calc(100%-30px)] max-w-[1240px] pb-28 pt-6 sm:w-[calc(100%-48px)] sm:py-12">
          {errorBanner}
          {children}
        </main>
      </div>
      <AccountSidebar open={accountOpen} onClose={() => setAccountOpen(false)} preferences={preferences} onChange={(next) => void savePreferences(next)} onExport={exportGigs} canExport={gigs.length > 0} saving={saving} status={accountStatus} account={account} onAccountChange={setAccount} labels={t} />
      {editorOpen && <GigEditor gig={editing} copied={copied} gigs={gigs} language={preferences.language} currency={preferences.currency} onSave={saveGig} onClose={() => setEditorOpen(false)} labels={t} />}
    </DashboardContext>
  );
}
