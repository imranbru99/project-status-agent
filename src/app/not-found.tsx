import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap section stack">
      <p className="kicker">Missing sheet</p>
      <h1>That page is not on the table.</h1>
      <p className="lede">The address does not match a public page, a project, or a filed brief.</p>
      <Link className="btn" href="/">
        Back to the fold
      </Link>
    </main>
  );
}
