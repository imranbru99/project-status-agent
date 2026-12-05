import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <section className="wrap section stack">
      <p className="kicker">Studio</p>
      <h1>A desk for the week, not the meeting.</h1>
      <p className="lede">
        Statusfold is a paper-green status desk. Projects hold milestones and a weekly note. A report writes what is
        actually true this week: how much is done, what is late, and what the owner last wrote.
      </p>
      <div className="cards">
        <article className="sheet stack">
          <h3>Who it is for</h3>
          <p>
            Studio leads who send a Friday brief. Readers who should see the same numbers the editors see. Administrators
            who keep accounts, and staff who can edit the work without editing roles or deleting people.
          </p>
        </article>
        <article className="sheet stack">
          <h3>Who made it</h3>
          <p>
            {site.author}. Write to <a href={`mailto:${site.email}`}>{site.email}</a> or visit{" "}
            <a href={site.github}>{site.github}</a>.
          </p>
        </article>
      </div>
      <p>
        The palette is ink on paper green: a warm sheet, a deep green rule, and a late mark only when an open milestone
        has passed its date. Done work stays done, even if the date is behind us.
      </p>
    </section>
  );
}
