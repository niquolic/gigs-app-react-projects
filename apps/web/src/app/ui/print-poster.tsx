"use client";

import { useCallback, useState } from "react";
import { api, type PublicGig } from "../../lib/api";
import { downloadBlob } from "../../lib/download";
import { errorMessage } from "../../lib/error-message";
import { once } from "../../lib/once";
import { useAction } from "../../lib/use-action";
import { useImage } from "../../lib/use-image";
import { POSTER_PREVIEW, posterName, posterPdf, posterPreview, type Poster } from "../../lib/year-poster";
import { useDashboard } from "../(member)/dashboard-shell";
import Alert from "./alert";
import Button from "./button";
import ImageDialog from "./image-dialog";
import ThemeChoice from "./theme-choice";

/** Button that opens the poster of a year, with all its tickets. For subscribers: the server only gives them the gigs. */
export default function PrintPoster({ year }: { year: number }) {
  const { t } = useDashboard();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" size="large" aria-haspopup="dialog" onClick={() => setOpen(true)}>{t.poster}</Button>
      {open && <PosterDialog year={year} onClose={() => setOpen(false)} />}
    </>
  );
}

function PosterDialog({ year, onClose }: { year: number; onClose: () => void }) {
  const { preferences, subscription, t } = useDashboard();
  const { language } = preferences;
  const [theme, setTheme] = useState(preferences.theme);
  const { busy, error: writeError, run } = useAction();

  const [loadGigs] = useState(() => once<PublicGig[]>(() => api.getRecapGigs(year)));
  const loadPoster = useCallback(async (): Promise<Poster> => ({ year, gigs: await loadGigs(), theme, language, labels: t }), [year, loadGigs, theme, language, t]);
  const { image, error, reload } = useImage(useCallback(async () => posterPreview(await loadPoster()), [loadPoster]));

  return (
    <ImageDialog
      title={t.posterDialog} hint={t.posterHint} url={image?.url ?? null} alt={`${t.posterAlt} ${year}`} {...POSTER_PREVIEW} loadingLabel={t.posterLoading}
      error={error} onRetry={() => void reload()} onClose={onClose} labels={t}
      options={<ThemeChoice name="poster-theme" legend={t.colors} value={theme} premium={subscription?.premium !== false} disabled={busy} onChange={setTheme} labels={t} />}
      notice={writeError !== null && <Alert className="mt-4">{errorMessage(writeError, t)}</Alert>}
      actions={<Button size="large" className="flex-1 sm:flex-none" disabled={!image || busy} onClick={() => void run(async () => downloadBlob(await posterPdf(await loadPoster()), posterName(year)))}>{busy ? t.posterWriting : t.posterDownload}</Button>}
    />
  );
}
