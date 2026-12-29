"use client";

import { useCallback, useState } from "react";
import { api } from "../../lib/api";
import { downloadBlob } from "../../lib/download";
import { isUpcoming } from "../../lib/format";
import { once } from "../../lib/once";
import { profilePath } from "../../lib/return-path";
import { isFreeDesign, STORY_HEIGHT, STORY_NAME, STORY_WIDTH, storyImage, type StoryDesign, type StoryStats } from "../../lib/story-image";
import { useImage } from "../../lib/use-image";
import { useDashboard } from "../(member)/dashboard-shell";
import Alert from "./alert";
import Button from "./button";
import ImageDialog from "./image-dialog";
import StoryModelChoice from "./story-model-choice";
import ThemeChoice from "./theme-choice";

/** What everyone can share. */
async function loadFreeStats(): Promise<StoryStats> {
  const [stats, bands, venues] = await Promise.all([api.getGigStats(), api.getBandStats(0), api.getVenueStats(0)]);
  return { totalGigs: stats.totalNumberOfGigs, topBands: bands.content, topVenue: venues.content[0] ?? null };
}

type ShareStoryProps = { className?: string; /** Year of the image, for subscribers. By default, all the gigs. */ year?: number };

/** Button that opens the image of the user's figures. Hidden until there is a gig to talk about. */
export default function ShareStory({ className = "", year }: ShareStoryProps) {
  const { gigs, t } = useDashboard();
  const [open, setOpen] = useState(false);

  if (gigs.every((gig) => isUpcoming(gig.date))) return null;
  return (
    <>
      <Button variant="secondary" size="large" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)}>{t.share}</Button>
      {open && <StoryDialog year={year} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Phones open their share menu; a computer has no story app to share with, so it only downloads. */
function canShare(file: File) {
  return window.matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: [file] }));
}

function StoryDialog({ year, onClose }: { year?: number; onClose: () => void }) {
  const { account, preferences: { language, theme }, subscription, t } = useDashboard();
  const [design, setDesign] = useState<StoryDesign>({ model: "ticket", theme });
  const [shareFailed, setShareFailed] = useState(false);
  // When it is not known, the server decides.
  const premium = subscription?.premium !== false;

  const profileAddress = account?.profile.isPublic ? window.location.host + profilePath(account.login) : undefined;
  const title = year === undefined ? t.storyTitle : `${t.recapStory} ${year}`;
  const free = year === undefined && isFreeDesign(design);

  // The figures are asked for once, then drawn again for each choice.
  const [loadStats] = useState(() => ({ free: once(loadFreeStats), premium: once(() => api.getStory(year)) }));
  const { image: story, error, reload } = useImage(useCallback(
    async () => storyImage(await loadStats[free ? "free" : "premium"](), { ...design, title, profileAddress, language, labels: t }),
    [loadStats, free, design, title, profileAddress, language, t],
  ));
  const file = story && new File([story.image], STORY_NAME, { type: story.image.type });

  // The image is ready before the tap: browsers refuse to share after a wait.
  async function share(shared: File) {
    setShareFailed(false);
    try { await navigator.share({ files: [shared] }); }
    catch (cause) { if (!(cause instanceof DOMException && cause.name === "AbortError")) setShareFailed(true); }
  }

  const shareable = file !== null && canShare(file);

  return (
    <ImageDialog
      title={t.storyDialog} hint={t.storyHint} url={story?.url ?? null} alt={t.storyAlt} width={STORY_WIDTH} height={STORY_HEIGHT} loadingLabel={t.storyLoading}
      error={error} onRetry={() => void reload()} onClose={onClose} labels={t}
      options={<>
        <StoryModelChoice value={design.model} theme={design.theme} premium={premium} onChange={(model) => setDesign({ ...design, model })} labels={t} />
        <ThemeChoice name="story-theme" legend={t.colors} value={design.theme} premium={premium} onChange={(chosen) => setDesign({ ...design, theme: chosen })} labels={t} />
      </>}
      notice={shareFailed && <Alert className="mt-4">{t.storyShareError}</Alert>}
      actions={<>
        <Button variant={shareable ? "secondary" : "primary"} size="large" className="flex-1 sm:flex-none" disabled={!file} onClick={() => file && downloadBlob(file, STORY_NAME)}>{t.download}</Button>
        {shareable && <Button size="large" className="flex-1 sm:flex-none" onClick={() => void share(file)}>{t.share}</Button>}
      </>}
    />
  );
}
