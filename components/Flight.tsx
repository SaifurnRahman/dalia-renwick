"use client";
import { useEffect } from "react";
import { bus } from "@/lib/bus";
/** Ties the scroll position to the camera: each [data-cam] section is a stop. */
export default function Flight() {
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0; const s = [...document.querySelectorAll<HTMLElement>("[data-cam]")]; if (!s.length) return;
      const mid = innerHeight * 0.5;
      const y = s.map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 - mid; });
      let i = 0; for (let j = 0; j < y.length; j++) if (y[j] <= 0) i = j;
      if (y[0] > 0 || i === y.length - 1) { bus.go(s[i].dataset.cam!); return; }
      // rest at each stop, fly in between
      const t = -y[i] / Math.max(1, y[i + 1] - y[i]);
      bus.mix(s[i].dataset.cam!, s[i + 1].dataset.cam!, Math.min(1, Math.max(0, (t - 0.18) / 0.64)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  return null;
}
