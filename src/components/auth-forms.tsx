"use client";

import { useActionState } from "react";
import { loginAction, registerAction } from "@/server/auth-actions";
import { Submit } from "@/components/submit";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(loginAction, {});
  return (
    <form className="fields" action={action}>
      <input type="hidden" name="next" value={next} />
      {state.error ? <p className="banner bad" role="alert">{state.error}</p> : null}
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <Submit>Sign in</Submit>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, {});
  return (
    <form className="fields" action={action}>
      {state.error ? <p className="banner bad" role="alert">{state.error}</p> : null}
      {state.ok ? <p className="banner" role="status">{state.ok}</p> : null}
      <label className="hp">
        Company website
        <input name="company_website" tabIndex={-1} autoComplete="off" />
      </label>
      <label>
        Name
        <input name="name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <div className="fields two">
        <label>
          Title
          <input name="title" />
        </label>
        <label>
          Phone
          <input name="phone" />
        </label>
      </div>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required />
      </label>
      <label>
        Confirm password
        <input name="confirm" type="password" autoComplete="new-password" required />
      </label>
      <Submit>Create a reading account</Submit>
    </form>
  );
}
