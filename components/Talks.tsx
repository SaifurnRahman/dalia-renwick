"use client";
import { useRouter } from "next/navigation";
import { TALKS } from "@/lib/content";
import { setTrip } from "@/lib/trip";
export default function Talks() {
  const router = useRouter();
  return <>{TALKS.map((t, i) => (
    <section key={t.id} id={i === 0 ? "talks" : undefined} className={`stop talk ${i === 1 ? "right" : ""}`} data-cam={t.cam}>
      <div className="words">
        <h2>{t.title}</h2>
        <p className="lead">{t.who}</p>
        <p>{t.body}</p>
        <p><strong>{t.leave}</strong></p>
        <button type="button" className="btn ghost" onClick={() => { setTrip({ talk: t.id }); router.push("/book"); }}>Price this talk</button>
      </div>
    </section>
  ))}</>;
}
