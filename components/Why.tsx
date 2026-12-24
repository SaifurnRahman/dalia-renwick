import { WHY } from "@/lib/content";
/** Case-study note. Hidden until someone turns the notes on. */
export default function Why({ id }: { id: keyof typeof WHY }) {
  const w = WHY[id];
  return (
    <aside className="why" aria-label="Design note">
      <p>{w.problem}</p>
      <p className="why-fix">{w.fix}</p>
    </aside>
  );
}
