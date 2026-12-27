"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import { downloadBlob } from "../../lib/download";
import { isUpcoming } from "../../lib/format";
import { profilePath } from "../../lib/return-path";
import { STORY_NAME, storyImage } from "../../lib/story-image";
import { useDashboard } from "../dashboard/dashboard-shell";
import Alert from "./alert";
import Button from "./button";
import Dialog from "./dialog";
import Icon from "./line-icon";

/** Button that opens the image of the user's figures. Hidden until there is a gig to talk about. */
export default function ShareStory({ className = "" }: { className?: string }) {
  const { gigs, t } = useDashboard();
  const [open, setOpen] = useState(false);

  if (gigs.every((gig) => isUpcoming(gig.date))) return null;
  return (
    <>
      <Button variant="secondary" size="medium" className={`gap-2 ${className}`} aria-haspopup="dialog" onClick={() => setOpen(true)}><Icon name="share" className="size-4" />{t.share}</Button>
      {open && <StoryDialog onClose={() => setOpen(false)} />}
    </>
  );
}

/** Phones open their share menu; a computer has no story app to share with, so it only downloads. */
function canShare(file: File) {
  return window.matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: [file] }));
}

function StoryDialog({ onClose }: { onClose: () => void }) {
  const { account, t } = useDashboard();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [story, setStory] = useState<{ file: File; url: string } | null>(null);
  const [error, setError] = useState<"load" | "share" | null>(null);

  const profileAddress = account?.profile.isPublic ? window.location.host + profilePath(account.login) : undefined;

  const load = useCallback(async () => {
    setError(null);
    try {
      const [stats, bands, venues] = await Promise.all([api.getGigStats(), api.getBandStats(0), api.getVenueStats(0)]);
      const image = await storyImage({ totalGigs: stats.totalNumberOfGigs, topBands: bands.content, topVenue: venues.content[0], profileAddress }, t);
      setStory({ file: new File([image], STORY_NAME, { type: image.type }), url: URL.createObjectURL(image) });
    } catch { setError("load"); }
  }, [profileAddress, t]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => () => { if (story) URL.revokeObjectURL(story.url); }, [story]);

  // The image is ready before the tap: browsers refuse to share after a wait.
  async function share(file: File) {
    setError(null);
    try { await navigator.share({ files: [file] }); }
    catch (cause) { if (!(cause instanceof DOMException && cause.name === "AbortError")) setError("share"); }
  }

  const shareable = story !== null && canShare(story.file);

  return (
    <Dialog dialogRef={dialogRef} title={t.storyDialog} eyebrow={t.share} closeLabel={t.close} onRequestClose={() => dialogRef.current?.close()} onClose={onClose}>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-7">
        <p className="mb-4 text-sm leading-6 text-slate-400">{t.storyHint}</p>
        {error === "load" ? <Alert retry={{ label: t.retry, onClick: () => void load() }}>{t.genericError}</Alert>
          : story ? <img className="mx-auto h-[52dvh] w-auto rounded-2xl border border-white/10" src={story.url} alt={t.storyAlt} width={1080} height={1920} />
          : <div className="mx-auto grid aspect-[9/16] h-[52dvh] place-items-center rounded-2xl border border-white/10 text-sm text-slate-400" role="status">{t.storyLoading}</div>}
        {error === "share" && <Alert className="mt-4">{t.storyShareError}</Alert>}
      </div>
      <footer className="flex gap-3 border-t border-white/10 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:justify-end sm:px-7 sm:pb-5">
        <Button variant={shareable ? "secondary" : "primary"} size="large" className="flex-1 sm:flex-none" disabled={!story} onClick={() => story && downloadBlob(story.file, STORY_NAME)}>{t.download}</Button>
        {shareable && <Button size="large" className="flex-1 sm:flex-none" onClick={() => void share(story.file)}>{t.share}</Button>}
      </footer>
    </Dialog>
  );
}
