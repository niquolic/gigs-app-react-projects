"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import type { AppLanguage } from "@gigs/shared/api/contracts";
import { api, type Account, type Gig, type GigValues, type Preferences, type Subscription } from "../../lib/api";
import { errorMessage } from "../../lib/error-message";
import { gigsWorkbook, WORKBOOK_NAME } from "../../lib/gigs-workbook";
import { messages, type Messages } from "../../lib/messages";
import { rememberPreference } from "../../lib/preference-cookie";
import { ApiError } from "../../lib/request";
import { returnPath, withReturnPath } from "../../lib/return-path";
import { DEFAULT_THEME, isFreeTheme, showTheme, type Theme } from "../../lib/theme";
import { BANDS, type Band } from "../../lib/tones";
import { downloadWorkbook } from "../../lib/xlsx-writer";
import type { AttendedConcert } from "../ui/attendance-button";
import AccountSidebar, { type AccountStatus } from "../ui/account-sidebar";
import Alert from "../ui/alert";
import Button from "../ui/button";
import Container from "../ui/container";
import GigEditor from "../ui/gig-editor";
import Logo from "../ui/logo";
import SiteFooter from "../ui/site-footer";

type Dashboard = {
  /** Every gig of the user, upcoming ones included, newest first. */
  gigs: Gig[];
  /** Changes whenever the gigs do: pages reload their statistics with it. */
  version: number;
  preferences: Preferences;
  t: Messages;
  /** Null when it could not be loaded: the gigs still work. */
  account: Account | null;
  /** Null when it could not be loaded. */
  subscription: Subscription | null;
  showSubscription: (subscription: Subscription) => void;
  openAccount: () => void;
  openCreate: () => void;
  /** Adds a gig from a concert of someone else. */
  openCopy: (concert: AttendedConcert) => void;
  openEdit: (gig: Gig) => void;
  /** Loads the gigs again, after a change made by a page. */
  reload: () => Promise<void>;
};

const DashboardContext = createContext<Dashboard | null>(null);

export function useDashboard() {
  const dashboard = useContext(DashboardContext);
  if (!dashboard) throw new Error("useDashboard must be used inside DashboardShell");
  return dashboard;
}

/** Colour of each page, and the tab of the navigation it belongs to. */
function lookOf(pathname: string): { band: Band; tab?: string } {
  if (pathname === "/dashboard") return { band: "pink", tab: pathname };
  if (pathname === "/dashboard/feed") return { band: "mint", tab: pathname };
  if (pathname === "/dashboard/stats" || pathname === "/dashboard/insights" || pathname === "/dashboard/recap" || pathname === "/dashboard/map") return { band: "sky", tab: "/dashboard/stats" };
  if (pathname.startsWith("/dashboard/subscription")) return { band: "mint" };
  if (pathname === "/dashboard/gigs" || pathname === "/dashboard/import") return { band: "yellow", tab: "/dashboard/gigs" };
  if (pathname === "/dashboard/concert") return { band: "yellow" };
  if (pathname === "/dashboard/artist") return { band: "red" };
  if (pathname === "/dashboard/venue") return { band: "sky" };
  return { band: "pink" };
}

/** `language` and `theme` are the ones of this browser: used until the preferences are known, and by the server. */
export default function DashboardShell({ language, theme, children }: { language: AppLanguage; theme: Theme; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [version, setVersion] = useState(0);
  const [preferences, setPreferences] = useState<Preferences>({ language, currency: "EUR", theme });
  const [account, setAccount] = useState<Account | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Gig | null>(null);
  const [copied, setCopied] = useState<AttendedConcert | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountStatus, setAccountStatus] = useState<AccountStatus | null>(null);
  const [saving, setSaving] = useState(false);

  const t = messages[preferences.language];

  const load = useCallback(async () => {
    setError(null);
    try {
      const [gigList, prefs, currentAccount, currentSubscription] = await Promise.all([api.getGigs(), api.getPreferences(), api.getAccount().catch(() => null), api.getSubscription().catch(() => null)]);
      setGigs(gigList.sort((a, b) => b.date.localeCompare(a.date)));
      setPreferences(prefs);
      setAccount(currentAccount);
      setSubscription(currentSubscription);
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
    rememberPreference("language", preferences.language).then(() => router.refresh(), () => { /* Tried again at the next visit. */ });
  }, [ready, preferences.language, language, router]);

  // The same for the theme, which is shown at once.
  useEffect(() => {
    if (!ready) return;
    showTheme(preferences.theme);
    if (preferences.theme === theme) return;
    rememberPreference("theme", preferences.theme).then(() => router.refresh(), () => { /* Tried again at the next visit. */ });
  }, [ready, preferences.theme, theme, router]);

  /** A theme of the subscription goes with it: the server does the same at the next visit. */
  const showSubscription = useCallback((current: Subscription) => {
    setSubscription(current);
    if (!current.premium) setPreferences((shown) => isFreeTheme(shown.theme) ? shown : { ...shown, theme: DEFAULT_THEME });
  }, []);

  const openAccount = useCallback(() => { setAccountStatus(null); setAccountOpen(true); }, []);
  const openCreate = useCallback(() => { setEditing(null); setCopied(null); setEditorOpen(true); }, []);
  const openCopy = useCallback((concert: AttendedConcert) => { setEditing(null); setCopied(concert); setEditorOpen(true); }, []);
  const openEdit = useCallback((gig: Gig) => { setEditing(gig); setEditorOpen(true); }, []);
  async function saveGig(values: GigValues) {
    if (editing) await api.editGig({ id: editing.id, ...values });
    else await api.addGig(values);
    setEditorOpen(false);
    void load();
  }

  async function deleteGig(gig: Gig) {
    if (!window.confirm(t.confirmDelete)) return;
    setEditorOpen(false);
    try { await api.deleteGig(gig.id); await load(); }
    catch (cause) { setError(cause ?? true); }
  }

  async function savePreferences(next: Preferences) {
    const previous = preferences;
    setPreferences(next); setSaving(true); setAccountStatus(null);
    try {
      const saved = await api.updatePreferences(next);
      setPreferences(saved);
      setAccountStatus({ about: "preferences", error: false, message: messages[saved.language].prefsSaved });
    } catch (cause) {
      setPreferences(previous);
      setAccountStatus({ about: "preferences", error: true, message: errorMessage(cause, messages[previous.language]) });
    } finally { setSaving(false); }
  }

  async function exportGigs() {
    setSaving(true); setAccountStatus(null);
    try {
      // Asked to the server again: it checks the subscription.
      downloadWorkbook(gigsWorkbook(await api.exportGigs(), t), WORKBOOK_NAME);
      setAccountStatus({ about: "export", error: false, message: t.exported });
    } catch (cause) {
      setAccountStatus({ about: "export", error: true, message: cause instanceof ApiError && cause.code === "SUBSCRIPTION_REQUIRED" ? t.exportPremium : t.exportError });
    } finally { setSaving(false); }
  }

  const dashboard = useMemo(() => ({ gigs, version, preferences, t, account, subscription, showSubscription, openAccount, openCreate, openCopy, openEdit, reload: load }), [gigs, version, preferences, t, account, subscription, showSubscription, openAccount, openCreate, openCopy, openEdit, load]);

  const errorBanner = error !== null && <Alert retry={{ label: t.retry, onClick: () => void load() }}>{errorMessage(error, t)}</Alert>;

  if (!ready) return <main className="grid min-h-screen place-content-center justify-items-center gap-4 px-4.5"><Logo />{errorBanner || <p className="type-print" role="status">{t.loading}</p>}</main>;

  const look = lookOf(pathname);
  const tabs = [
    { href: "/dashboard", label: t.navHome },
    { href: "/dashboard/gigs", label: t.navGigs },
    { href: "/dashboard/feed", label: t.navFeed },
    { href: "/dashboard/stats", label: t.navStats },
  ];

  return (
    <DashboardContext value={dashboard}>
      <div className={`min-h-screen pb-24 md:pb-0 ${BANDS[look.band]}`}>
        <div className="on-color bg-band">
          <Container className="flex min-h-19 items-center justify-between gap-4 sm:min-h-21">
            <Logo href="/dashboard" />
            <nav className="on-page fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t-2 bg-page pb-[env(safe-area-inset-bottom)] md:on-color md:static md:flex md:gap-1 md:border-0 md:bg-transparent md:pb-0" aria-label={t.mainNav}>
              {tabs.map(({ href, label }) => {
                const current = look.tab === href;
                return <Link className={`flex min-h-15 items-center justify-center px-1 text-center text-sm font-bold leading-tight md:min-h-11 md:px-3.5 md:text-base ${current ? "bg-action text-on-action" : "underline-offset-4 hover:underline"}`} key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>;
              })}
            </nav>
            <Button variant="secondary" size="small" aria-haspopup="dialog" aria-expanded={accountOpen} aria-controls="account-sidebar" onClick={openAccount}>{t.account}</Button>
          </Container>
        </div>
        <main className="pb-14 sm:pb-20">
          {errorBanner && <div className="bg-band pb-2"><Container>{errorBanner}</Container></div>}
          {children}
        </main>
        <SiteFooter language={preferences.language} labels={t} withdrawable={subscription?.current?.withdrawable} />
      </div>
      <AccountSidebar open={accountOpen} onClose={() => setAccountOpen(false)} preferences={preferences} onChange={(next) => void savePreferences(next)} onExport={() => void exportGigs()} canExport={gigs.length > 0} premium={subscription?.premium !== false} saving={saving} status={accountStatus} account={account} onAccountChange={setAccount} labels={t} />
      {editorOpen && <GigEditor gig={editing} copied={copied} gigs={gigs} language={preferences.language} currency={preferences.currency} onSave={saveGig} onDelete={editing ? () => void deleteGig(editing) : undefined} onClose={() => setEditorOpen(false)} labels={t} />}
    </DashboardContext>
  );
}
