"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";

export default function Header() {
  const path = usePathname().replace(/\/$/, "") || "/";
  const booking = path !== "/" && path !== "/book";
  return (
    <header className="top">
      <Link href="/" className="brand" aria-label="Dalia Renwick, home"><Logo /><span>Dalia Renwick</span></Link>
      <nav aria-label="Main">
        <Link href="/#talks">Talks</Link>
        <Link href="/#dates">Open dates</Link>
        <Link href="/#questions">Questions</Link>
      </nav>
      {!booking && path !== "/book" && <Link href="/book" className="btn small">Book Dalia</Link>}
    </header>
  );
}
