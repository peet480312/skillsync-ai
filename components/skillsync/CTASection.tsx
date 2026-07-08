"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function CTASection() {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function checkAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!isMounted) {
        return;
      }

      setIsSignedIn(Boolean(session?.user));
      setIsCheckingAuth(false);
    }

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) {
        return;
      }

      setIsSignedIn(Boolean(session?.user));
      setIsCheckingAuth(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <section
      id="cta"
      className="relative overflow-hidden border-b border-white/10 bg-slate-950 px-5 py-20 md:px-8"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(99,102,241,0.18),transparent_34%),radial-gradient(circle_at_20%_80%,rgba(6,182,212,0.1),transparent_28%)]" />

      <div className="relative z-10 mx-auto max-w-5xl text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />

          <span className="text-sm font-semibold text-emerald-300">
            Interactive Skill Matching
          </span>
        </div>

        <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
          Ready to Explore Your{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
            Career Direction?
          </span>
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
          Select your current skills and a target role to calculate a weighted
          match score, identify skill gaps, and get priority skill
          recommendations based on your selected skills.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
          <a
            href="#skill-form"
            className="group flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-500 px-8 py-4 text-base font-bold text-white shadow-[0_18px_45px_rgba(99,102,241,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(99,102,241,0.5)]"
          >
            Go to Skill Analysis
            <svg
              className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </a>

          <a
            href={isSignedIn ? "/dashboard" : "/login"}
            className="flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] px-8 py-4 text-base font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-300"
          >
            {isCheckingAuth
              ? "Checking Dashboard Access..."
              : isSignedIn
                ? "Open My Dashboard"
                : "Sign in to View Dashboard"}
          </a>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-4 text-left md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm font-bold text-cyan-300">
              01. Select Your Skills
            </p>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Choose the technical skills you currently have.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm font-bold text-indigo-300">
              02. Choose a Target Role
            </p>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Select AI Engineer, Frontend Developer, or Data Analyst.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-sm font-bold text-emerald-300">
              03. Review Match Results
            </p>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Review your weighted score and skill gaps. Analysis history is
              saved after analysis when signed in.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}