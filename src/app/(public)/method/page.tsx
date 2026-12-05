import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Method" };

export default function MethodPage() {
  return (
    <section className="wrap section stack">
      <p className="kicker">Counting rules</p>
      <h1>Percent, overdue, and the latest note.</h1>
      <p className="lede">
        The generator does not invent a mood. It counts rows and quotes the note that is already on the project.
      </p>
      <article className="sheet stack">
        <h2>Done</h2>
        <p>
          A milestone is done only when its status is done. The percent is that count divided by every milestone on the
          project, multiplied by 100, and rounded to the nearest whole number. A project with no milestones is 0%.
        </p>
      </article>
      <article className="sheet stack">
        <h2>Overdue</h2>
        <p>
          An overdue milestone is open and its due date is before today in UTC. A due date of today is still on time. A
          done milestone is never overdue, even when the date has passed. The brief names the late titles when the count
          is above zero.
        </p>
      </article>
      <article className="sheet stack">
        <h2>Latest note</h2>
        <p>
          The weekly note is stored on the project. Blank space becomes the sentence “No weekly note is on file.” Line
          breaks in the note become spaces inside the brief so the summary stays one paragraph.
        </p>
      </article>
      <article className="sheet stack">
        <h2>Week start</h2>
        <p>
          weekStart is Monday at 00:00 UTC. The body begins “Statusfold week of” and that date. Running the job again in
          the same week files another brief. It does not erase the earlier one.
        </p>
      </article>
      <p>
        The same function feeds the homepage, the CSV, and the STATUS_REPORT job. <Link href="/samples">The sample page</Link>{" "}
        shows the seeded projects with those numbers.
      </p>
    </section>
  );
}
