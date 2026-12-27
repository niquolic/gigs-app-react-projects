"use client";

import { useEffect, useId, type ReactNode, type RefObject } from "react";
import Button from "./button";

type DialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  title: string;
  eyebrow: string;
  closeLabel: string;
  /** Called by the cross, Escape and a click outside. It closes the dialog, or refuses to. */
  onRequestClose: () => void;
  /** Called once the dialog is closed. */
  onClose: () => void;
  children: ReactNode;
};

/** Open as soon as it is rendered: a panel at the bottom of a phone, a centered window elsewhere. */
export default function Dialog({ dialogRef, title, eyebrow, closeLabel, onRequestClose, onClose, children }: DialogProps) {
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
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-none w-full max-w-none translate-y-0 overflow-visible rounded-t-3xl border border-white/15 bg-[#111a2b] p-0 text-slate-100 opacity-100 shadow-2xl shadow-black/50 outline-none transition duration-200 backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm starting:open:translate-y-6 starting:open:opacity-0 motion-reduce:transition-none sm:inset-0 sm:m-auto sm:h-fit sm:max-w-xl sm:rounded-3xl"
    >
      <div className="flex max-h-[92dvh] flex-col sm:max-h-[90dvh]">
        <header className="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-7 sm:pt-7">
          <div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-indigo-300">{eyebrow}</p><h2 className="mt-1 text-xl font-bold tracking-tight text-white" id={titleId}>{title}</h2></div>
          <Button variant="icon" className="size-10 rounded-xl hover:bg-white/10 hover:text-white" onClick={onRequestClose} aria-label={closeLabel}>×</Button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
