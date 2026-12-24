import Link from "next/link";
import Logo from "./Logo";
export default function Footer() {
  return (
    <footer className="foot">
      <nav className="foot-nav" aria-label="Footer"><Link href="/#talks">Talks</Link><Link href="/#dates">Open dates</Link><Link href="/#questions">Questions</Link><Link href="/book">Book Dalia</Link></nav>
      <div className="foot-in">
        <Logo kind="dark" width={280} />
        <p><strong>This is a concept project by SaifurHub.</strong> Dalia Renwick is a fictional person. The dates, fees and bookings are sample data, and nothing you type leaves your browser.</p>
        <a href="https://saifurhub.com/studio" className="link">Get a site like this from SaifurHub</a>
      </div>
    </footer>
  );
}
