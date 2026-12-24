"use client";
import { useState } from "react";
import { shareHash, type Trip } from "@/lib/trip";
export default function CopyLink({ t, label = "Copy a link for your team" }: { t: Trip; label?: string }) {
  const [msg, setMsg] = useState("");
  const copy = async () => {
    const url = `${location.origin}/proposal/${shareHash(t)}`;
    try { await navigator.clipboard.writeText(url); setMsg("Link copied. It opens the proposal, without your name or email."); } catch { setMsg(url); }
  };
  return <span className="copy"><button type="button" className="btn ghost" onClick={copy}>{label}</button><span role="status" className="fine">{msg}</span></span>;
}
