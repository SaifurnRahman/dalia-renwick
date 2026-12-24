"use client";
import { useEffect, useState } from "react";
export default function WhyToggle() {
  const [on, setOn] = useState(false);
  useEffect(() => { try { if (sessionStorage.getItem("why") === "1") setOn(true); } catch {} }, []);
  useEffect(() => { document.documentElement.dataset.why = on ? "on" : "off"; try { sessionStorage.setItem("why", on ? "1" : "0"); } catch {} }, [on]);
  return <button type="button" className="why-toggle" aria-pressed={on} aria-label={on ? "Hide the design notes" : "Why it's built this way"} onClick={() => setOn(!on)}>{on ? "Hide the design notes" : "Why it's built this way"}</button>;
}
