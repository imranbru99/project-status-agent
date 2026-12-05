import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth-forms";
import { readParam } from "@/lib/query";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const next = readParam(params.next);
  return (
    <section className="wrap section stack">
      <p className="kicker">Session</p>
      <h1>Open the desk.</h1>
      <div className="cards">
        <LoginForm next={next} />
        <aside className="sheet stack">
          <h3>Seeded accounts</h3>
          <p>admin@statusfold.test / Admin12345!</p>
          <p>staff@statusfold.test / Staff12345!</p>
          <p>user@statusfold.test / User12345!</p>
          <p className="meta">Change these before any public deploy. Staff cannot edit roles or delete users.</p>
          <Link href="/register">Create a reading account</Link>
        </aside>
      </div>
    </section>
  );
}
