"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import Button from "@/components/ui/Button";
import { registerAction } from "@/backend/actions/auth.actions";

export default function RegisterForm({ callbackUrl = "/" }: { callbackUrl?: string }) {
  const [state, formAction, pending] = useActionState(registerAction, null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Create an account</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Join to track orders, save your wishlist, and check out faster.
      </p>

      {state && (
        <div
          role="alert"
          className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
            state.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.message}{" "}
          {state.success && (
            <Link
              href={`/login${callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
              className="font-semibold underline"
            >
              Sign in now →
            </Link>
          )}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4" noValidate>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <div>
          <label htmlFor="register-name" className="block text-sm font-medium">
            Full Name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-describedby={state?.fieldErrors?.name ? "register-name-error" : undefined}
            className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
            placeholder="Alex Sharma"
          />
          {state?.fieldErrors?.name && (
            <p id="register-name-error" role="alert" className="mt-1 text-xs text-red-600">
              {state.fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={state?.fieldErrors?.email ? "register-email-error" : undefined}
            className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
            placeholder="you@example.com"
          />
          {state?.fieldErrors?.email && (
            <p id="register-email-error" role="alert" className="mt-1 text-xs text-red-600">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-password" className="block text-sm font-medium">
            Password
          </label>
          <input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby={state?.fieldErrors?.password ? "register-password-error" : undefined}
            className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
            placeholder="Minimum 6 characters"
          />
          {state?.fieldErrors?.password && (
            <p id="register-password-error" role="alert" className="mt-1 text-xs text-red-600">
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-confirm" className="block text-sm font-medium">
            Confirm Password
          </label>
          <input
            id="register-confirm"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            aria-describedby={
              state?.fieldErrors?.confirmPassword ? "register-confirm-error" : undefined
            }
            className="mt-1.5 w-full rounded-lg border border-[var(--border)] px-3.5 py-2.5 text-sm focus:border-[var(--primary)] focus:outline-none"
            placeholder="Re-enter password"
          />
          {state?.fieldErrors?.confirmPassword && (
            <p id="register-confirm-error" role="alert" className="mt-1 text-xs text-red-600">
              {state.fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>

        <Button type="submit" disabled={pending} className="w-full" size="lg">
          {pending ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--border)]" />
        <span className="text-xs uppercase text-[var(--muted)]">or</span>
        <div className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        size="lg"
        onClick={() => signIn("google", { callbackUrl })}
      >
        Continue with Google
      </Button>

      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        Already have an account?{" "}
        <Link
          href={`/login${callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
          className="font-medium text-[var(--primary)] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
