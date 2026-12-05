import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <section className="wrap section stack prose">
      <p className="kicker">Terms</p>
      <h1>Use the brief as a record, not a promise to a third party.</h1>
      <p>
        Statusfold shows milestone counts and the weekly note you entered. A percent done is a ratio of rows marked done.
        It is not a forecast, a contract, or a claim that the work will finish on the printed date.
      </p>
      <p>
        You are responsible for the notes and files you upload. Do not place secrets in a weekly note if readers of that
        project should not see them. The reading desk can see non-archived projects.
      </p>
      <p>
        Administrators may remove accounts that do not own projects. Staff may edit the work and may not delete users or
        change roles. Built-in roles stay on the books.
      </p>
      <p>
        The local demo accounts are published on the sign-in page for this studio copy. Replace them before you expose
        the app. Contact {site.email} about the software itself.
      </p>
    </section>
  );
}
