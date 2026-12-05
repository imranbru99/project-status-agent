import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "If a page fails" };

export default function ServerErrorPage() {
  return (
    <section className="wrap section stack">
      <p className="kicker">Recovery</p>
      <h1>If a page fails, stay on that screen.</h1>
      <p className="lede">
        Unexpected errors render on the page that failed. Statusfold does not publish a /500 route. Use the retry button,
        then check that prisma/dev.db exists and the app was seeded.
      </p>
      <p>
        If the database file is missing, run npm run db:setup from this app directory. For a product question, write{" "}
        {site.email}.
      </p>
      <Link className="btn" href="/">
        Return home
      </Link>
    </section>
  );
}
