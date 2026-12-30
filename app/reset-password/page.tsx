"use client";

import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isChecking, setIsChecking] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function checkRecoverySession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!isMounted) {
        return;
      }

      setHasRecoverySession(Boolean(session));
      setIsChecking(false);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) {
        return;
      }

      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setHasRecoverySession(Boolean(session));
        setIsChecking(false);
      }

      if (event === "SIGNED_OUT") {
        setHasRecoverySession(false);
        setIsChecking(false);
      }
    });

    checkRecoverySession();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setErrorMessage("");

    if (!hasRecoverySession) {
      setErrorMessage(
        "This password reset link is invalid or expired. Please request a new link."
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        throw error;
      }

      setMessage("Password updated successfully. Redirecting to Sign In...");

      window.setTimeout(() => {
        router.replace("/login");
        router.refresh();
      }, 1400);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update password. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (isChecking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
        <p className="text-slate-400">Checking password reset link...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-white sm:px-6">
      <section className="mx-auto w-full max-w-md">
        <a
          href="/login"
          className="mb-10 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-300"
        >
          ← Back to Sign In
        </a>

        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-xl font-black">
              S
            </div>

            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">
              SkillSync AI
            </p>

            <h1 className="mt-3 text-3xl font-black">Create New Password</h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Choose a new password with at least 6 characters.
            </p>
          </div>

          {!hasRecoverySession && (
            <div className="mb-5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
              Open this page only from the password reset link in your email.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">
                New password
              </span>

              <input
                id="reset-new-password"
                name="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                minLength={6}
                required
                disabled={!hasRecoverySession || isLoading}
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-200">
                Confirm new password
              </span>

              <input
                id="reset-confirm-password"
                name="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Type the same password again"
                autoComplete="new-password"
                minLength={6}
                required
                disabled={!hasRecoverySession || isLoading}
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </label>

            {errorMessage && (
              <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                {errorMessage}
              </p>
            )}

            {message && (
              <p className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={!hasRecoverySession || isLoading}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-5 py-3.5 font-bold text-white transition hover:-translate-y-0.5 hover:shadow-[0_15px_40px_rgba(99,102,241,0.4)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Updating Password..." : "Update Password"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}