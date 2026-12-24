"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { bus } from "@/lib/bus";

const ROUTES: Record<string, string> = { "/book": "book", "/book/held": "held", "/book/details": "details", "/proposal": "proposal", "/agreement": "agreement", "/pay": "pay", "/booked": "booked" };

export default function World() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"wait" | "on" | "off">("wait");
  const path = usePathname().replace(/\/$/, "") || "/";
  useEffect(() => { if (ROUTES[path]) bus.go(ROUTES[path]); else if (path === "/" && scrollY < 40) bus.go("hero"); }, [path]);
  useEffect(() => {
    let stop: (() => void) | undefined, dead = false;
    const go = () => import("@/lib/engine").then(async (m) => {
      if (dead || !ref.current) return;
      stop = await m.start(ref.current, { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, onReady: () => setState("on"), onFail: () => setState("off") });
      if (dead) stop?.();
    }).catch(() => setState("off"));
    // words first, map second
    const idle = typeof window.requestIdleCallback === "function";
    const id = idle ? window.requestIdleCallback(go, { timeout: 900 }) : (setTimeout(go, 250) as unknown as number);
    return () => { dead = true; if (idle) window.cancelIdleCallback(id); else clearTimeout(id); stop?.(); };
  }, []);
  return <div className="world" data-state={state} data-page={path === "/" ? "home" : "inner"} aria-hidden="true"><canvas ref={ref} /></div>;
}
