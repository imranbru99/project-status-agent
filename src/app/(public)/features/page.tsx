import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Features" };

const features = [
  ["Milestones", "Each milestone has a title, a due date, and a status of done or open. Nothing else counts as finished."],
  ["Weekly note", "The project keeps one current note. The brief quotes it as the latest note, whitespace collapsed into a sentence."],
  ["Real summary", "Percent done is rounded from done divided by all milestones. Zero milestones is zero percent. Overdue counts only open items before today."],
  ["STATUS_REPORT", "A job writes that paragraph into StatusReport with the Monday week start. Owners get a notice."],
  ["reportEnabled", "Turn the flag off and the same job completes without filing a new brief."],
  ["CSV", "Editors download a spreadsheet of code, owner, percent, overdue count, note, and the latest brief week."],
  ["Roles", "Administrators edit roles and delete users. Staff run projects, notes, milestones, and jobs. Readers use the desk."],
  ["Studio pages", "Field notes, pricing, testimonials, contact messages, files, and an audit log sit beside the fold."],
];

export default function FeaturesPage() {
  return (
    <section className="wrap section stack">
      <p className="kicker">What is on the sheet</p>
      <h1>Eight things the desk actually does.</h1>
      <div className="cards">
        {features.map(([title, body]) => (
          <article className="sheet stack" key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <Link className="btn" href="/method">
        Read the counting rules
      </Link>
    </section>
  );
}
