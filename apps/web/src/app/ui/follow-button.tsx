"use client";

import { useState } from "react";
import { api } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import Button from "./button";

type FollowButtonProps = { login: string; followed: boolean; onChange: (followed: boolean) => void; size?: "small" | "large"; labels: Messages };

export default function FollowButton({ login, followed, onChange, size = "small", labels }: FollowButtonProps) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const label = followed ? labels.unfollow : labels.follow;

  async function toggle() {
    setBusy(true); setFailed(false);
    try { await (followed ? api.unfollow(login) : api.follow(login)); onChange(!followed); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <Button variant={followed ? "secondary" : "primary"} size={size} className="whitespace-nowrap" disabled={busy} aria-label={`${label} ${login}`} onClick={() => void toggle()}>{label}</Button>
      {failed && <span className="text-sm font-bold text-danger" role="alert">{labels.genericError}</span>}
    </span>
  );
}
