"use client";

import { useState, type DragEvent } from "react";
import Icon from "./line-icon";

type FileDropProps = { accept: string; title: string; action: string; hint: string; onFile: (file: File) => void };

/** Area that takes one file, dropped or chosen. */
export default function FileDrop({ accept, title, action, hint, onFile }: FileDropProps) {
  const [over, setOver] = useState(false);

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    const [file] = event.dataTransfer.files;
    if (file) onFile(file);
  }

  return (
    <label
      className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-5 py-12 text-center transition has-focus-visible:border-indigo-400 has-focus-visible:ring-4 has-focus-visible:ring-indigo-400/15 sm:py-16 ${over ? "border-indigo-400 bg-indigo-400/10" : "border-white/15 bg-white/[0.02] hover:border-white/30"}`}
      onDragOver={(event) => { event.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-indigo-400/15 text-indigo-200"><Icon name="upload" className="size-7" /></span>
      <span className="hidden text-lg font-bold text-white sm:block">{title}</span>
      <span className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40">{action}</span>
      <span className="text-xs leading-5 text-slate-400">{hint}</span>
      <input
        className="sr-only" type="file" accept={accept} aria-label={action}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // The same file can be chosen again after a correction.
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
    </label>
  );
}
