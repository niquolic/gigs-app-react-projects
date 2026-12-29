"use client";

import { useRef, type ReactNode } from "react";
import { errorMessage } from "../../lib/error-message";
import type { Messages } from "../../lib/messages";
import Alert from "./alert";
import Dialog from "./dialog";

type ImageDialogProps = {
  title: string;
  hint: string;
  /** Null while it is drawn for the first time. */
  url: string | null;
  alt: string;
  /** Size of the image: its room is kept while it is drawn. */
  width: number;
  height: number;
  loadingLabel: string;
  error: unknown;
  onRetry: () => void;
  /** What can be changed in the image. */
  options: ReactNode;
  /** Shown under the image: an action that failed. */
  notice?: ReactNode;
  actions: ReactNode;
  onClose: () => void;
  labels: Messages;
};

/** Window that shows an image made for the user, beside its options, before they take it. */
export default function ImageDialog({ title, hint, url, alt, width, height, loadingLabel, error, onRetry, options, notice, actions, onClose, labels }: ImageDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const size = { width, height, style: { aspectRatio: `${width} / ${height}` } };
  return (
    <Dialog wide dialogRef={dialogRef} title={title} closeLabel={labels.close} onRequestClose={() => dialogRef.current?.close()} onClose={onClose}>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-8">
        <p className="mb-4 leading-snug">{hint}</p>
        <div className="grid items-start gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8">
          {/* The image stays in sight while its options scroll. */}
          <div className="sm:sticky sm:top-0">{error !== null ? <Alert className="sm:max-w-64" retry={{ label: labels.retry, onClick: onRetry }}>{errorMessage(error, labels)}</Alert>
            : url ? <img className="mx-auto h-[46dvh] w-auto border-2 border-fg sm:h-[56dvh]" src={url} alt={alt} {...size} />
            : <div className="mx-auto grid h-[46dvh] place-items-center border-2 border-dashed p-3 text-center sm:h-[56dvh]" style={size.style} role="status">{loadingLabel}</div>}</div>
          <div className="grid min-w-0 gap-5">{options}</div>
        </div>
        {notice}
      </div>
      <footer className="flex gap-3 border-t-2 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:justify-end sm:px-8 sm:pb-6">{actions}</footer>
    </Dialog>
  );
}
