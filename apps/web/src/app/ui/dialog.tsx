"use client";

import { useEffect, useId, type ReactNode, type RefObject } from "react";
import Button from "./button";
import Icon from "./line-icon";

type DialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  title: string;
  closeLabel: string;
  /** Called by the cross, Escape and a click outside. It closes the dialog, or refuses to. */
  onRequestClose: () => void;
  /** Called once the dialog is closed. */
  onClose: () => void;
  children: ReactNode;
  /** Shown beside the content, on a large screen only. */
  aside?: ReactNode;
  /** For a content on two columns. */
  wide?: boolean;
};

/** Open as soon as it is rendered: a panel at the bottom of a phone, a centered window elsewhere. */
export default function Dialog({ dialogRef, title, closeLabel, onRequestClose, onClose, children, aside, wide = false }: DialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
  }, [dialogRef]);

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onRequestClose(); }}
      onClose={onClose}
      onMouseDown={(event) => { if (event.target === event.currentTarget) onRequestClose(); }}
      className={`on-page fixed inset-x-0 bottom-0 top-auto m-0 max-h-none w-full max-w-none translate-y-0 overflow-visible bg-page p-0 opacity-100 outline-none transition duration-200 backdrop:bg-ink/70 starting:open:translate-y-6 starting:open:opacity-0 motion-reduce:transition-none sm:inset-0 sm:m-auto sm:h-fit ${wide ? "sm:max-w-3xl" : "sm:max-w-xl"} ${aside ? "lg:max-w-[1060px]" : ""}`}
    >
      <div className={aside ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]" : undefined}>
        <div className="flex max-h-[92dvh] min-w-0 flex-col sm:max-h-[90dvh]">
          <header className="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-8 sm:pt-8">
            <h2 className="type-title text-[1.7rem]" id={titleId}>{title}</h2>
            <Button variant="icon" className="-mr-2 -mt-2" onClick={onRequestClose} aria-label={closeLabel}><Icon name="close" className="size-5" /></Button>
          </header>
          {children}
        </div>
        {aside && <div className="hidden min-w-0 lg:block">{aside}</div>}
      </div>
    </dialog>
  );
}
