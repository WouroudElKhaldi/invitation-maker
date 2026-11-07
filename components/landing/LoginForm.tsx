"use client";
import { useActionState, useState } from "react";
import { signIn } from "@/app/login/actions";

export default function LoginForm() {
  const [error, action, pending] = useActionState(signIn, "");
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="auth-form">
      <label className="auth-field"><span>Email</span>
        <input name="email" type="email" autoComplete="username" required autoFocus />
      </label>
      <label className="auth-field"><span>Password</span>
        <span className="auth-pass">
          <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required />
          <button type="button" onClick={() => setShow(!show)} aria-pressed={show}>{show ? "Hide" : "Show"}</button>
        </span>
      </label>
      <label className="auth-check"><input type="checkbox" name="remember" /> Keep me signed in for 30 days</label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="auth-submit" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
