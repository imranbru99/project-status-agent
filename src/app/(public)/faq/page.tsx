import type { Metadata } from "next";

export const metadata: Metadata = { title: "FAQ" };

const faqs = [
  ["Is a finished late milestone overdue?", "No. Overdue means the status is still open and the due date is before today (UTC)."],
  ["What if there are no milestones?", "The brief says 0% (0 of 0) and overdue is 0. Add milestones before you treat the percent as progress."],
  ["Does the homepage use the filed brief?", "The large paragraph is computed live. The sample page also prints the last StatusReport body, which can lag a note edit until the next job."],
  ["Who can delete a user?", "Only an active administrator with users.delete. You cannot delete yourself, the last administrator, or someone who still owns a project."],
  ["Can staff edit roles?", "No. The STAFF role cannot receive users.delete or roles.manage, and the pages redirect anyone who is not an administrator."],
  ["What does reportEnabled do?", "It is a setting. Off means STATUS_REPORT completes with the sentence that briefs were left unchanged."],
  ["Where is the CSV?", "Signed-in editors with reports.export download it from the projects page. The file is statusfold-projects.csv."],
];

export default function FaqPage() {
  return (
    <section className="wrap section stack">
      <p className="kicker">FAQ</p>
      <h1>Short answers from the counting rules.</h1>
      {faqs.map(([q, a]) => (
        <article className="sheet stack" key={q}>
          <h3>{q}</h3>
          <p>{a}</p>
        </article>
      ))}
    </section>
  );
}
