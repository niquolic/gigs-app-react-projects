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
      className={`flex cursor-pointer flex-col items-center gap-4 border-3 border-dashed border-ink px-5 py-11 text-center transition has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink sm:py-14 ${over ? "bg-mint on-color" : "bg-page on-page"}`}
      onDragOver={(event) => { event.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <Icon name="upload" className="size-10" />
      <span className="type-title hidden text-[1.75rem] sm:block">{title}</span>
      <span className="inline-flex min-h-13 items-center bg-action px-6 font-bold text-on-action">{action}</span>
      <span className="leading-snug">{hint}</span>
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
