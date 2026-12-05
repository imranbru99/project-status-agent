"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f3f0e4", color: "#17241c", padding: "2rem" }}>
        <h1>Statusfold could not open.</h1>
        <p>The root layout failed. Retry the request. There is no /500 page.</p>
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
