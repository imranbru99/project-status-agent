import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <section className="wrap section stack">
      <p className="kicker">Reading account</p>
      <h1>Join as a reader.</h1>
      <p className="lede">
        New accounts land on the reading desk. They can follow projects and edit a weekly note only on work they own.
        An administrator promotes someone to staff.
      </p>
      <RegisterForm />
      <Link href="/login">Already have an account</Link>
    </section>
  );
}
