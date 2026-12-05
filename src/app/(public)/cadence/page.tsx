import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cadence" };

const steps = [
  ["Monday", "The week start is fixed. Editors look at open milestones whose dates have slipped."],
  ["Midweek", "Owners rewrite the weekly note when the promise changes. The next brief will quote the new text."],
  ["When you file", "Queue STATUS_REPORT for one project or the whole table. Run pending jobs from the studio desk or with npm run jobs."],
  ["If the flag is off", "reportEnabled false means the job records that briefs were left unchanged. Old StatusReport rows stay."],
  ["Friday reading", "Readers open the desk. They see the filed brief and the live count, which can differ after a note edit."],
];

export default function CadencePage() {
  return (
    <section className="wrap section stack">
      <p className="kicker">A week on the desk</p>
      <h1>The fold has a cadence.</h1>
      <p className="lede">
        Statusfold expects a weekly note and a filed brief. Milestones move whenever the work does. The report is the
        moment those facts are written down together.
      </p>
      <ol className="stack">
        {steps.map(([title, body]) => (
          <li className="sheet stack" key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
