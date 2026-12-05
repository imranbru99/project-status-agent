import type { Metadata } from "next";

export const metadata: Metadata = { title: "Changelog" };

export default function ChangelogPage() {
  return (
    <section className="wrap section stack">
      <p className="kicker">Changelog</p>
      <h1>Statusfold 1.0</h1>
      <article className="sheet stack">
        <h3>First press</h3>
        <p>Projects, milestones with done and open, weekly notes, and StatusReport rows written by the STATUS_REPORT job.</p>
        <p>The brief states percent done, the overdue count, and the latest note. reportEnabled can pause new briefs.</p>
        <p>Public site, reading desk, studio desk, CSV export, roles, audit, notices, field notes, and media.</p>
        <p>Seeded table: River Kiln Studio is on time. Cedar Annex has one overdue open milestone.</p>
      </article>
    </section>
  );
}
