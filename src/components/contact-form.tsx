"use client";

import { useActionState } from "react";
import { Submit } from "@/components/submit";
import { sendContact } from "@/server/content-actions";

export function ContactForm() {
  const [state, action] = useActionState(sendContact, {});
  return (
    <form className="fields" action={action}>
      {state.error ? <p className="banner bad" role="alert">{state.error}</p> : null}
      {state.ok ? <p className="banner" role="status">{state.ok}</p> : null}
      <label className="hp">
        Company website
        <input name="company_website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="fields two">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Phone
          <input name="phone" />
        </label>
        <label>
          Studio
          <input name="company" />
        </label>
      </div>
      <label>
        Subject
        <input name="subject" required />
      </label>
      <label>
        Message
        <textarea name="body" required />
      </label>
      <Submit pendingLabel="Sending…">Send to the studio</Submit>
    </form>
  );
}
