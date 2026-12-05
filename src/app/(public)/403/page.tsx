import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Closed" };

export default function ForbiddenPage() {
  return (
    <section className="wrap section stack">
      <p className="kicker">403</p>
      <h1>This fold is closed.</h1>
      <p className="lede">
        You are signed in, and this action is reserved. Administrators edit roles and delete users. Staff can still run
        projects, notes, milestones, and the report job.
      </p>
      <div className="row">
        <Link className="btn" href="/admin">
          Studio desk
        </Link>
        <Link className="btn btn-ghost" href="/desk">
          Reading desk
        </Link>
      </div>
    </section>
  );
}
