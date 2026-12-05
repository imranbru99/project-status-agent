"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap section stack">
      <p className="kicker">Fold interrupted</p>
      <h1>This page could not finish.</h1>
      <p className="lede">The studio hit an unexpected error. Try the page again, or return home. There is no separate 500 address.</p>
      <button className="btn" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
