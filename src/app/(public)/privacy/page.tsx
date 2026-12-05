import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <section className="wrap section stack prose">
      <p className="kicker">Privacy</p>
      <h1>What the desk stores.</h1>
      <p>
        Statusfold keeps accounts, projects, milestones, weekly notes, filed briefs, notifications, audit rows, contact
        messages, and uploaded files in a SQLite database on the machine that runs it. Passwords are stored as bcrypt
        hashes. The session is a jose JWT in an httpOnly cookie named sf_session.
      </p>
      <p>
        The cookie lasts seven days. Signing out clears it. Changing a password, role, or active flag bumps the session
        version so older cookies stop working. Sign-in failures are written to the audit log and slow down after eight
        attempts in fifteen minutes.
      </p>
      <p>
        Contact messages include the name, email, phone, studio, subject, and body you submit. They are visible to staff
        and administrators on the messages page. Files uploaded in the studio are served only to signed-in people.
      </p>
      <p>
        Questions about a record go to {site.author} at {site.email}.
      </p>
    </section>
  );
}
