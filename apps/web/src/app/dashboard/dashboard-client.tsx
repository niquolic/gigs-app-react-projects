"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Gig } from "@gigs/shared/types/gig";
import type { AppLanguage, UserPreferences } from "@gigs/shared/api/contracts";
import { api, type VenueStat, type WebGigStats, type YearStat } from "../../lib/api";
import { downloadGigsWorkbook } from "../../lib/gigs-workbook";
import AccountSidebar from "../ui/account-sidebar";
import GigEditor, { type GigValues } from "../ui/gig-editor";

const messages = {
  fr: {
    greeting: "Ton histoire musicale", subtitle: "Retrouve tes concerts, tes statistiques et les souvenirs qui vont avec.",
    add: "Ajouter un concert", total: "Concerts enregistrés", year: "Cette année", spent: "Dépenses totales", spentYear: "Dépenses cette année",
    recent: "Ton historique", noGigs: "Pas encore de concert enregistré.", first: "Ajoute ton premier concert",
    bands: "Groupes les plus vus", countries: "Pays visités", venues: "Lieux les plus fréquentées", venuesError: "Impossible de charger tes salles.", years: "Années avec le plus de concerts", yearsError: "Impossible de charger tes années.", bandsSeen: "Groupes vus", more: "Voir plus", account: "Mon compte", close: "Fermer",
    exportGigs: "Exporter", exportHint: "Tes concerts et tes groupes dans un classeur Excel, à importer dans Google Sheets.", exported: "Classeur téléchargé.", exportError: "Impossible de générer le classeur.",
    language: "Langue", currency: "Devise", cancel: "Annuler", edit: "Modifier", delete: "Supprimer",
    logout: "Se déconnecter", date: "Date", artists: "Artistes", venue: "Salle", city: "Ville",
    country: "Pays", price: "Prix payé", create: "Enregistrer le concert", update: "Enregistrer les modifications",
    loading: "Chargement de ton espace…", error: "Impossible de charger tes données.", retry: "Réessayer",
    confirmDelete: "Supprimer ce concert ? Cette action est définitive.", prefsSaved: "Préférences enregistrées.",
    editGig: "Modifier le concert", savingGig: "Enregistrement…", artistsHint: "Appuie sur Entrée ou tape une virgule après chaque artiste.", artistsPlaceholder: "Ex. Architects", removeArtist: "Retirer",
    venuePlaceholder: "Ex. Le Bataclan", cityPlaceholder: "Ex. Paris", countryPlaceholder: "Ex. France", today: "Aujourd'hui", yesterday: "Hier", priceHint: "Laisse vide si c'était gratuit.",
    artistsRequired: "Ajoute au moins un artiste.", fieldRequired: "Ce champ est obligatoire.", priceInvalid: "Entre un montant valide, par exemple 45,50.", discardGig: "Fermer sans enregistrer ? Tes modifications seront perdues.",
  },
  en: {
    greeting: "Your music story", subtitle: "Your gigs, stats and the memories that come with them.",
    add: "Add a gig", total: "Gigs recorded", year: "This year", spent: "Total spending", spentYear: "Spending this year",
    recent: "Your history", noGigs: "No gigs recorded yet.", first: "Add your first gig",
    bands: "Most-seen bands", countries: "Countries visited", venues: "Most-visited venues", venuesError: "Could not load your venues.", years: "Years with the most gigs", yearsError: "Could not load your years.", bandsSeen: "Bands seen", more: "Show more", account: "My account", close: "Close",
    exportGigs: "Export", exportHint: "Your gigs and bands in an Excel workbook, ready to import into Google Sheets.", exported: "Workbook downloaded.", exportError: "Could not create the workbook.",
    language: "Language", currency: "Currency", cancel: "Cancel", edit: "Edit", delete: "Delete",
    logout: "Log out", date: "Date", artists: "Artists", venue: "Venue", city: "City",
    country: "Country", price: "Price paid", create: "Save gig", update: "Save changes",
    loading: "Loading your space…", error: "Could not load your data.", retry: "Try again",
    confirmDelete: "Delete this gig? This cannot be undone.", prefsSaved: "Preferences saved.",
    editGig: "Edit gig", savingGig: "Saving…", artistsHint: "Press Enter or type a comma after each artist.", artistsPlaceholder: "E.g. Architects", removeArtist: "Remove",
    venuePlaceholder: "E.g. Brixton Academy", cityPlaceholder: "E.g. London", countryPlaceholder: "E.g. England", today: "Today", yesterday: "Yesterday", priceHint: "Leave empty if it was free.",
    artistsRequired: "Add at least one artist.", fieldRequired: "This field is required.", priceInvalid: "Enter a valid amount, such as 45.50.", discardGig: "Close without saving? Your changes will be lost.",
  },
} as const;

function formatMoney(value: number | string | null | undefined, currency: string, language: AppLanguage) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat(language === "fr" ? "fr-FR" : "en-GB", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number.isFinite(amount) ? amount : 0);
}

export default function DashboardClient() {
  const router = useRouter();
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [gigStats, setGigStats] = useState<WebGigStats | null>(null);
  const [bands, setBands] = useState<{ band: string; count: number }[]>([]);
  const [countries, setCountries] = useState<{ country: string; count: number }[]>([]);
  const [hasMoreBands, setHasMoreBands] = useState(false);
  const [bandPage, setBandPage] = useState(0);
  const [venues, setVenues] = useState<VenueStat[]>([]);
  const [hasMoreVenues, setHasMoreVenues] = useState(false);
  const [venuePage, setVenuePage] = useState(-1);
  const [loadingVenues, setLoadingVenues] = useState(false);
  const [venuesError, setVenuesError] = useState(false);
  const [years, setYears] = useState<YearStat[]>([]);
  const [hasMoreYears, setHasMoreYears] = useState(false);
  const [yearPage, setYearPage] = useState(-1);
  const [loadingYears, setLoadingYears] = useState(false);
  const [yearsError, setYearsError] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>({ language: "fr", currency: "EUR" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Gig | null>(null);
  const [notice, setNotice] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountStatus, setAccountStatus] = useState<{ error: boolean; message: string } | null>(null);

  const t = messages[preferences.language];
  const loadVenues = useCallback(async (page: number) => {
    setLoadingVenues(true);
    setVenuesError(false);
    if (page === 0) { setVenues([]); setHasMoreVenues(false); setVenuePage(-1); }
    try {
      const result = await api.getVenueStats(page);
      setVenues((current) => (page === 0 ? result.content : [...current, ...result.content]));
      setVenuePage(page);
      setHasMoreVenues(result.hasNext);
    } catch { setVenuesError(true); }
    finally { setLoadingVenues(false); }
  }, []);

  const loadYears = useCallback(async (page: number) => {
    setLoadingYears(true);
    setYearsError(false);
    if (page === 0) { setYears([]); setHasMoreYears(false); setYearPage(-1); }
    try {
      const result = await api.getYearStats(page);
      setYears((current) => (page === 0 ? result.content : [...current, ...result.content]));
      setYearPage(page);
      setHasMoreYears(result.hasNext);
    } catch { setYearsError(true); }
    finally { setLoadingYears(false); }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [gigList, stats, bandPageResult, countryStats, prefs] = await Promise.all([
        api.getGigs(), api.getGigStats(), api.getBandStats(0), api.getCountryStats(), api.getPreferences(), loadVenues(0), loadYears(0),
      ]);
      setGigs(gigList);
      setGigStats(stats);
      setBands(bandPageResult.content);
      setHasMoreBands(bandPageResult.hasNext);
      setBandPage(0);
      setCountries(countryStats);
      setPreferences(prefs);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      if (message.toLowerCase().includes("session") || message.includes("401")) router.replace("/login");
      else setError(message);
    } finally {
      setLoading(false);
    }
  }, [router, loadVenues, loadYears]);

  useEffect(() => { void load(); }, [load]);

  const openCreate = () => { setEditing(null); setEditorOpen(true); };
  const openEdit = (gig: Gig) => { setEditing(gig); setEditorOpen(true); };

  async function saveGig(values: GigValues) {
    if (editing) await api.editGig({ id: editing.id, ...values });
    else await api.addGig(values);
    setEditorOpen(false);
    void load();
  }

  async function removeGig(gig: Gig) {
    if (!window.confirm(t.confirmDelete)) return;
    try { await api.deleteGig(gig.id); setGigs((current) => current.filter((item) => item.id !== gig.id)); await load(); }
    catch (cause) { setNotice(cause instanceof Error ? cause.message : t.error); }
  }

  async function loadMoreBands() {
    const nextPage = bandPage + 1;
    try {
      const result = await api.getBandStats(nextPage);
      setBands((current) => [...current, ...result.content]);
      setBandPage(nextPage);
      setHasMoreBands(result.hasNext);
    } catch (cause) { setNotice(cause instanceof Error ? cause.message : t.error); }
  }

  const openAccount = () => { setAccountStatus(null); setAccountOpen(true); };

  async function savePreferences(next: UserPreferences) {
    const previous = preferences;
    setPreferences(next); setSaving(true); setAccountStatus(null);
    try {
      const saved = await api.updatePreferences(next);
      setPreferences(saved);
      setAccountStatus({ error: false, message: messages[saved.language].prefsSaved });
    } catch (cause) {
      setPreferences(previous);
      setAccountStatus({ error: true, message: cause instanceof Error ? cause.message : messages[previous.language].error });
    } finally { setSaving(false); }
  }

  function exportGigs() {
    try {
      downloadGigsWorkbook(gigs);
      setAccountStatus({ error: false, message: t.exported });
    } catch { setAccountStatus({ error: true, message: t.exportError }); }
  }

  const sortedGigs = useMemo(() => [...gigs].sort((a, b) => b.date.localeCompare(a.date)), [gigs]);

  if (loading) return <main className="grid min-h-screen place-content-center justify-items-center gap-4 text-slate-400"><span className="flex items-center gap-2 text-xl font-extrabold text-white"><span className="grid size-9 place-items-center rounded-xl bg-indigo-500/15 text-xl text-indigo-300">♫</span> gigs</span><p className="text-sm leading-6 text-slate-400">{t.loading}</p></main>;

  return (
    <main className="min-h-screen bg-[#080d19] text-slate-100">
      <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#080d19]/80 px-4 backdrop-blur-xl sm:h-[76px] sm:px-8 lg:px-12 xl:px-20">
        <Link className="flex items-center gap-2 text-xl font-extrabold text-white" href="/"><span className="grid size-9 place-items-center rounded-xl bg-indigo-500/15 text-xl text-indigo-300">♫</span> gigs</Link>
        <button className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white" type="button" aria-haspopup="dialog" aria-expanded={accountOpen} aria-controls="account-sidebar" onClick={openAccount}>{t.account}</button>
      </header>
      <div className="mx-auto w-[calc(100%-30px)] max-w-[1240px] py-9 sm:w-[calc(100%-48px)] sm:py-14">
        <section className="mb-7 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div><span className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[.18em] text-indigo-300"><i className="size-1.5 rounded-full bg-amber-300" /> TON ESPACE PERSONNEL</span><h1 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl">{t.greeting}<span className="bg-gradient-to-r from-indigo-300 to-amber-200 bg-clip-text text-transparent">.</span></h1><p className="text-sm leading-6 text-slate-400">{t.subtitle}</p></div>
          <button className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 bg-indigo-500 text-white shadow-lg shadow-indigo-950/40 hover:bg-indigo-400" onClick={openCreate}>＋ {t.add}</button>
        </section>
        {error !== null && <div className="mb-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-rose-400/25 bg-rose-400/10 p-4 text-sm text-rose-200 sm:flex-row sm:items-center" role="alert"><span>{error || t.error}</span><button className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white" onClick={() => void load()}>{t.retry}</button></div>}
        {gigStats && <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <article className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#141f34] to-[#0e1626] p-4 sm:p-5"><span className="block text-xs text-slate-400">{t.total}</span><strong className="text-xl font-bold tracking-tight text-white">{gigStats.totalNumberOfGigs ?? 0}</strong><small className="absolute right-4 top-4 text-lg text-indigo-300">♫</small></article>
          <article className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#141f34] to-[#0e1626] p-4 sm:p-5"><span className="block text-xs text-slate-400">{t.year}</span><strong className="text-xl font-bold tracking-tight text-white">{gigStats.totalNumberOfGigsThisYear ?? 0}</strong><small className="absolute right-4 top-4 text-lg text-indigo-300">↗</small></article>
          <article className="relative col-span-2 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#141f34] to-[#0e1626] p-4 sm:p-5 lg:col-span-1"><span className="block text-xs text-slate-400">{t.bandsSeen}</span><strong className="text-xl font-bold tracking-tight text-white">{gigStats.totalNumberOfBands ?? "—"}</strong><small className="absolute right-4 top-4 text-lg text-indigo-300">★</small></article>
          <article className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#141f34] to-[#0e1626] p-4 sm:p-5"><span className="block text-xs text-slate-400">{t.spent}</span><strong className="text-xl font-bold tracking-tight text-white">{formatMoney(gigStats.totalPrice, preferences.currency, preferences.language)}</strong><small className="absolute right-4 top-4 text-lg text-indigo-300">€</small></article>
          <article className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#141f34] to-[#0e1626] p-4 sm:p-5"><span className="block text-xs text-slate-400">{t.spentYear}</span><strong className="text-xl font-bold tracking-tight text-white">{formatMoney(gigStats.priceThisYear, preferences.currency, preferences.language)}</strong><small className="absolute right-4 top-4 text-lg text-indigo-300">◷</small></article>
        </section>}
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.8fr)]">
          <section className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#121c30] to-[#0d1423] p-4 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3"><div><span className="text-[9px] font-bold tracking-[.15em] text-indigo-300">COLLECTION</span><h2 className="mt-1 text-lg font-bold text-white">{t.recent}</h2></div><span className="rounded-lg bg-indigo-400/10 px-3 py-1.5 text-xs text-indigo-200">{gigs.length}</span></div>
            {sortedGigs.length === 0 ? <div className="border-t border-white/[0.07] px-4 py-12 text-center"><span>🎟️</span><h3 className="mb-4 mt-3 text-sm font-semibold text-slate-200">{t.noGigs}</h3><button className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 bg-indigo-500 text-white shadow-lg shadow-indigo-950/40 hover:bg-indigo-400" onClick={openCreate}>{t.first}</button></div> :
              <div className="grid">{sortedGigs.map((gig) => <article className="grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-3 border-t border-white/[0.07] py-4 sm:grid-cols-[68px_minmax(0,1fr)_auto] sm:gap-4" key={gig.id}>
                <div className="border-r border-dashed border-slate-500/40 pr-2 text-center sm:pr-3"><strong className="text-xl font-bold tracking-tight text-white">{new Date(gig.date).getUTCDate()}</strong><span className="mt-1 block text-[10px] text-slate-400">{new Intl.DateTimeFormat(preferences.language === "fr" ? "fr-FR" : "en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(gig.date))}</span></div>
                <div className="min-w-0"><h3 className="mb-4 mt-3 text-sm font-semibold text-slate-200">{gig.bands.join(" · ")}</h3><p className="text-sm leading-6 text-slate-400">{gig.venue} · {gig.city}, {gig.country}</p></div>
                <div className="text-right"><strong className="text-xl font-bold tracking-tight text-white">{formatMoney(gig.price, preferences.currency, preferences.language)}</strong><div className="mt-2 flex justify-end gap-1.5"><button className="grid size-7 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-indigo-400/20" aria-label={t.edit} onClick={() => openEdit(gig)}>✎</button><button className="grid size-7 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-rose-400/20" aria-label={t.delete} onClick={() => void removeGig(gig)}>×</button></div></div>
              </article>)}</div>}
          </section>
          <aside className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
            <section className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#121c30] to-[#0d1423] p-4 sm:p-6"><div className="mb-5 flex items-center justify-between gap-3"><div><span className="text-[9px] font-bold tracking-[.15em] text-indigo-300">TOP 5+</span><h2 className="mt-1 text-lg font-bold text-white">{t.bands}</h2></div></div>
              {bands.length ? <ol className="m-0 list-none p-0">{bands.map((item, index) => <li className="flex items-center gap-3 border-t border-white/[0.07] py-3 text-sm" key={item.band}><span className="grid size-7 place-items-center rounded-lg bg-indigo-400/10 text-[11px] text-indigo-200">{index + 1}</span><span className="min-w-0 flex-1 text-slate-200">{item.band}</span><strong className="text-xl font-bold tracking-tight text-white">{item.count}</strong></li>)}</ol> : <p className="text-sm text-slate-400">—</p>}
              {hasMoreBands && <button className="pt-3 text-xs font-bold text-indigo-300 transition hover:text-white" onClick={() => void loadMoreBands()}>{t.more} →</button>}
            </section>
            <section className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#121c30] to-[#0d1423] p-4 sm:p-6"><div className="mb-5 flex items-center justify-between gap-3"><div><span className="text-[9px] font-bold tracking-[.15em] text-indigo-300">TOP 5</span><h2 className="mt-1 text-lg font-bold text-white">{t.countries}</h2></div></div>
              {countries.length ? <ol className="m-0 list-none p-0">{countries.map((item) => <li className="flex items-center gap-3 border-t border-white/[0.07] py-3 text-sm" key={item.country}><span className="grid size-7 place-items-center rounded-lg bg-indigo-400/10 text-[11px] text-indigo-200">◎</span><span className="min-w-0 flex-1 text-slate-200">{item.country}</span><strong className="text-xl font-bold tracking-tight text-white">{item.count}</strong></li>)}</ol> : <p className="text-sm text-slate-400">—</p>}
            </section>
            <section className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#121c30] to-[#0d1423] p-4 sm:p-6"><div className="mb-5 flex items-center justify-between gap-3"><div><span className="text-[9px] font-bold tracking-[.15em] text-indigo-300">TOP 5+</span><h2 className="mt-1 text-lg font-bold text-white">{t.venues}</h2></div></div>
              {venues.length ? <ol className="m-0 list-none p-0">{venues.map((item, index) => <li className="flex items-center gap-3 border-t border-white/[0.07] py-3 text-sm" key={JSON.stringify([item.venue, item.city])}><span className="grid size-7 place-items-center rounded-lg bg-indigo-400/10 text-[11px] text-indigo-200">{index + 1}</span><span className="min-w-0 flex-1 break-words text-slate-200">{item.venue}<small className="block text-xs text-slate-400">{item.city}</small></span><strong className="text-xl font-bold tracking-tight text-white">{item.count}</strong></li>)}</ol> : !venuesError && <p className="text-sm text-slate-400">—</p>}
              {venuesError && <p className="pt-3 text-sm text-rose-200" role="alert">{t.venuesError}</p>}
              {(hasMoreVenues || venuesError) && <button className="pt-3 text-xs font-bold text-indigo-300 transition hover:text-white disabled:cursor-wait disabled:opacity-60" type="button" disabled={loadingVenues} onClick={() => void loadVenues(venuePage + 1)}>{venuesError ? t.retry : <>{t.more} →</>}</button>}
            </section>
            <section className="min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#121c30] to-[#0d1423] p-4 sm:p-6"><div className="mb-5 flex items-center justify-between gap-3"><div><span className="text-[9px] font-bold tracking-[.15em] text-indigo-300">TOP 5+</span><h2 className="mt-1 text-lg font-bold text-white">{t.years}</h2></div></div>
              {years.length ? <ol className="m-0 list-none p-0">{years.map((item, index) => <li className="flex items-center gap-3 border-t border-white/[0.07] py-3 text-sm" key={item.year}><span className="grid size-7 place-items-center rounded-lg bg-indigo-400/10 text-[11px] text-indigo-200">{index + 1}</span><span className="min-w-0 flex-1 break-words text-slate-200">{item.year}</span><strong className="text-xl font-bold tracking-tight text-white">{item.count}</strong></li>)}</ol> : !yearsError && <p className="text-sm text-slate-400">—</p>}
              {yearsError && <p className="pt-3 text-sm text-rose-200" role="alert">{t.yearsError}</p>}
              {(hasMoreYears || yearsError) && <button className="pt-3 text-xs font-bold text-indigo-300 transition hover:text-white disabled:cursor-wait disabled:opacity-60" type="button" disabled={loadingYears} onClick={() => void loadYears(yearPage + 1)}>{yearsError ? t.retry : <>{t.more} →</>}</button>}
            </section>
          </aside>
        </div>
        {notice && <p className="mt-4 text-sm text-indigo-200" role="status">{notice}</p>}
      </div>
      <AccountSidebar
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        preferences={preferences}
        onChange={(next) => void savePreferences(next)}
        onExport={exportGigs}
        canExport={gigs.length > 0}
        saving={saving}
        status={accountStatus}
        labels={t}
      />
      {editorOpen && <GigEditor
        gig={editing}
        gigs={gigs}
        language={preferences.language}
        currency={preferences.currency}
        onSave={saveGig}
        onClose={() => setEditorOpen(false)}
        labels={t}
      />}
    </main>
  );
}
