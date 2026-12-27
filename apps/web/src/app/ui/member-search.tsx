"use client";

import { useEffect, useId, useState } from "react";
import { api, type Member } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import { BOX, BOX_OK, FOCUS } from "./field";
import MemberList from "./member-list";

const MIN_LENGTH = 2;
const DELAY_MS = 250;

type MemberSearchProps = { /** Loads the results again when it changes, such as after a follow elsewhere. */ version: number; onFollowChange: () => void; labels: Messages };

export default function MemberSearch({ version, onFollowChange, labels }: MemberSearchProps) {
  const hintId = useId();
  const [text, setText] = useState("");
  const [found, setFound] = useState<{ query: string; members: Member[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const query = text.trim();

  useEffect(() => {
    if (query.length < MIN_LENGTH) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const members = await api.searchMembers(query, controller.signal);
        if (!controller.signal.aborted) { setFound({ query, members }); setFailed(false); }
      } catch { if (!controller.signal.aborted) setFailed(true); }
    }, DELAY_MS);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, version]);

  const searching = query.length >= MIN_LENGTH;
  return (
    <>
      <input className={`${BOX} ${BOX_OK} ${FOCUS} block h-12 px-4`} type="search" maxLength={30} autoCapitalize="none" spellCheck={false} aria-label={labels.findMember} aria-describedby={hintId} placeholder={labels.findMemberPlaceholder} value={text} onChange={(event) => setText(event.target.value)} />
      <p className="mt-2 text-xs leading-5 text-slate-400" id={hintId} role="status">
        {searching && failed ? labels.genericError : searching && found?.query === query && !found.members.length ? labels.noMember : labels.findMemberHint}
      </p>
      {searching && found && found.members.length > 0 && <div className="mt-2"><MemberList members={found.members} onFollowChange={onFollowChange} labels={labels} /></div>}
    </>
  );
}
