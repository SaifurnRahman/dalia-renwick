import Link from "next/link";
import DateCheck from "@/components/DateCheck";
import Flight from "@/components/Flight";
import HomeDates from "@/components/HomeDates";
import Talks from "@/components/Talks";
import Why from "@/components/Why";
import { FAQ } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Flight />
      <section className="stop hero" data-cam="hero">
        <div className="words">
          <h1>Get good at being lost.</h1>
          <p className="lead">Dalia Renwick drew maps for ten years. Now she speaks to teams whose plan has stopped matching the ground.</p>
          <DateCheck />
          <Why id="date" />
        </div>
      </section>

      <section className="stop ridge" data-cam="ridge">
        <div className="words">
          <h2>Every company has a map of how things used to be.</h2>
          <p className="lead">Budgets shift. People leave. The market walks off the edge of the page. Dalia talks about the week after that, when everyone is looking at you and the old map is no help.</p>
        </div>
      </section>

      <Talks />

      <section className="stop dates" id="dates" data-cam="dates">
        <div className="sheet wide">
          <h2>See what's open before you write to anyone</h2>
          <p className="lead">Pick any open day to get the full price. You can hold it for seven days with your name and email.</p>
          <HomeDates />
          <Why id="fee" />
        </div>
      </section>

      <section className="stop about" data-cam="about">
        <div className="sheet wide about-grid">
          <figure className="photo desk"><img src="/photos/desk.webp" width={1536} height={1024} alt="Dalia drawing a magenta route across a paper map at her drafting table" loading="lazy" /></figure>
          <div>
            <h2>Ten years of drawing other people's routes</h2>
            <p>Dalia trained as a cartographer in Vancouver and spent ten years making trail maps, sea charts and one very wrong map of a car park. She started writing about the mistakes. The letters became <em>Wrong Turns</em>, and the invitations to speak followed.</p>
            <p>She draws a real map live in every talk. Your team keeps it.</p>
          </div>
        </div>
      </section>

      <section className="stop stage" data-cam="about">
        <figure className="photo wide-photo"><img src="/photos/stage.webp" width={1536} height={1024} alt="Dalia on stage, one hand tracing a route in front of a screen of contour lines" loading="lazy" />
          <figcaption>The speaking reel is in production.</figcaption></figure>
      </section>

      <section className="stop faq" id="questions" data-cam="dates">
        <div className="sheet wide faq-grid">
          <h2>What planners ask first</h2>
          <div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      <section className="stop end" data-cam="end">
        <div className="words">
          <h2>Pick a date. The rest can wait.</h2>
          <p className="lead">Two fields hold it for seven days. No payment, no call, no obligation.</p>
          <Link href="/book" className="btn big">Book Dalia</Link>
        </div>
      </section>
    </>
  );
}
