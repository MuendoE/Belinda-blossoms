"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, type FormState } from "@/app/actions/auth";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(mode === "login" ? login : register, undefined);
  const nextQuery = next !== "/account" ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      {mode === "register" && (
        <div>
          <label htmlFor="name" className="label">Your name</label>
          <input id="name" name="name" autoComplete="name" required className="field" />
        </div>
      )}
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field" />
      </div>
      {mode === "register" && (
        <div>
          <label htmlFor="phone" className="label">
            Mobile number <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className="field" />
          <p className="hint">We&rsquo;ll use it for delivery updates only.</p>
        </div>
      )}
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "register" ? 8 : undefined} className="field" />
        {mode === "register" && <p className="hint">At least 8 characters.</p>}
      </div>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-protea-tint px-4 py-3 text-sm font-medium text-protea-deep">
          {state.error}
        </p>
      )}

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? (mode === "login" ? "Signing in…" : "Creating account…") : mode === "login" ? "Sign in" : "Create account"}
      </button>

      <p className="text-center text-sm text-muted">
        {mode === "login" ? (
          <>New here? <Link href={`/register${nextQuery}`} className="font-semibold text-ink underline underline-offset-2">Create an account</Link></>
        ) : (
          <>Already have an account? <Link href={`/login${nextQuery}`} className="font-semibold text-ink underline underline-offset-2">Sign in</Link></>
        )}
      </p>
    </form>
  );
}
