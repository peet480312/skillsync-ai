"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { clearSkillProfile } from "@/lib/skillProfileStorage";

type AnalysisRecord = {
  id: string;
  selected_skills: string[];
  target_role: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  recommendations: unknown;
  created_at: string;
};

type ProfileRecord = {
  full_name: string | null;
  email: string | null;
  selected_skills: string[];
  target_role: string | null;
};

function formatDate(dateValue: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateValue));
}

function getRecommendations(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(
    (recommendation): recommendation is string =>
      typeof recommendation === "string",
  );
}

function formatRecommendation(recommendation: string) {
  const learnMatch = recommendation.match(
    /^Learn (.+?) first because it contributes (\d+) points toward the (.+?) role\.$/,
  );

  if (learnMatch) {
    const [, skillName, points, roleName] = learnMatch;

    return `Prioritize ${skillName} because it contributes ${points} points to the ${roleName} role.`;
  }

  const startMatch = recommendation.match(
    /^Start with (.+?) because it contributes (\d+) points toward this role\.$/,
  );

  if (startMatch) {
    const [, skillName, points] = startMatch;

    return `Prioritize ${skillName} because it contributes ${points} points to this role.`;
  }

  return recommendation;
}

function formatRole(role: string | null | undefined) {
  const roleLabels: Record<string, string> = {
    "ai-engineer": "AI Engineer",
    "frontend-developer": "Frontend Developer",
    "data-analyst": "Data Analyst",
  };

  if (!role) {
    return "Not selected";
  }

  return (
    roleLabels[role] ??
    role
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  );
}

export default function DashboardPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] =
    useState<AnalysisRecord | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [deletingAnalysisId, setDeletingAnalysisId] = useState<string | null>(
    null,
  );

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const user = session?.user ?? null;

        if (!user) {
          router.replace("/login");
          return;
        }

        const [profileResponse, analysesResponse] = await Promise.all([
          supabase
            .from("profiles")
            .select("full_name, email, selected_skills, target_role")
            .eq("id", user.id)
            .maybeSingle(),

          supabase
            .from("skill_analyses")
            .select(
              "id, selected_skills, target_role, match_score, matched_skills, missing_skills, recommendations, created_at",
            )
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
        ]);

        if (profileResponse.error) {
          throw profileResponse.error;
        }

        if (analysesResponse.error) {
          throw analysesResponse.error;
        }

        const loadedAnalyses = analysesResponse.data ?? [];

        setProfile(profileResponse.data);
        setAnalyses(loadedAnalyses);
        setSelectedAnalysis(loadedAnalyses[0] ?? null);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load your dashboard data.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboardData();
  }, [router]);

  const latestAnalysis = analyses[0] ?? null;

  const dashboardStats = useMemo(
    () => [
      {
        label: "Saved Analyses",
        value: analyses.length.toString(),
        description: "Your career match history",
      },
      {
        label: "Latest Match",
        value: latestAnalysis ? `${latestAnalysis.match_score}%` : "—",
        description: "Your most recent score",
      },
      {
        label: "Saved Skills",
        value: profile?.selected_skills?.length?.toString() ?? "0",
        description: "Skills in your profile",
      },
      {
        label: "Target Role",
        value: formatRole(profile?.target_role),
        description: "Current career direction",
      },
    ],
    [analyses.length, latestAnalysis, profile],
  );

  const selectedRecommendations = useMemo(() => {
    if (!selectedAnalysis) {
      return [];
    }

    return getRecommendations(selectedAnalysis.recommendations).map(
      formatRecommendation,
    );
  }, [selectedAnalysis]);

  async function handleSignOut() {
    setIsSigningOut(true);
    setErrorMessage("");
    setMessage("");

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      clearSkillProfile();

      window.location.href = "/login";
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
      setIsSigningOut(false);
    }
  }

  async function handleDeleteAnalysis(analysisId: string) {
    const analysisToDelete = analyses.find(
      (analysis) => analysis.id === analysisId,
    );

    if (!analysisToDelete) {
      return;
    }

    const confirmed = window.confirm(
      `Delete this ${formatRole(analysisToDelete.target_role)} analysis permanently?`,
    );

    if (!confirmed) {
      return;
    }

    setErrorMessage("");
    setMessage("");
    setDeletingAnalysisId(analysisId);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const user = session?.user ?? null;

      if (!user) {
        router.push("/login");
        return;
      }

      const { error } = await supabase
        .from("skill_analyses")
        .delete()
        .eq("id", analysisId)
        .eq("user_id", user.id);

      if (error) {
        throw error;
      }

      const nextAnalyses = analyses.filter(
        (analysis) => analysis.id !== analysisId,
      );

      setAnalyses(nextAnalyses);

      if (selectedAnalysis?.id === analysisId) {
        setSelectedAnalysis(nextAnalyses[0] ?? null);
      }

      setMessage("Analysis deleted successfully.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete this analysis.",
      );
    } finally {
      setDeletingAnalysisId(null);
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-center text-slate-400">
            Loading your SkillSync AI dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-lg font-black">
              S
            </div>

            <div>
              <p className="text-lg font-black">
                SkillSync <span className="text-indigo-400">AI</span>
              </p>

              <p className="text-xs text-slate-500">Personal Dashboard</p>
            </div>
          </a>

          <div className="flex items-center gap-3">
            <a
              href="/#skill-form"
              className="hidden rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/20 sm:block"
            >
              Analyze Skills
            </a>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSigningOut ? "Signing out..." : "Sign Out"}
            </button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden px-5 pb-16 pt-12 md:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_5%,rgba(79,70,229,0.24),transparent_32%),radial-gradient(circle_at_85%_25%,rgba(6,182,212,0.14),transparent_28%)]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
                My Career Dashboard
              </p>

              <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
                Welcome back, {profile?.full_name || "SkillSync User"}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
                Review your saved skill profile, compare past analyses, and
                identify the missing skills with the highest score contribution.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/10 px-5 py-3 text-sm font-semibold text-emerald-300">
              Signed in · Cloud saving available
            </div>
          </div>

          {errorMessage && (
            <div className="mb-6 rounded-2xl border border-red-400/30 bg-red-400/10 px-5 py-4 text-sm text-red-300">
              {errorMessage}
            </div>
          )}

          {message && (
            <div className="mb-6 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-5 py-4 text-sm text-emerald-300">
              {message}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {dashboardStats.map((stat) => (
              <article
                key={stat.label}
                className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.2)]"
              >
                <p className="text-sm font-semibold text-slate-400">
                  {stat.label}
                </p>

                <p className="mt-3 break-words text-3xl font-black text-white">
                  {stat.value}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {stat.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
                    Current Profile
                  </p>

                  <h2 className="mt-3 text-2xl font-black">
                    Your Saved Career Direction
                  </h2>
                </div>

                <a
                  href="/profile"
                  className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-center text-sm font-bold text-indigo-200 transition hover:border-indigo-400/60 hover:bg-indigo-500/20"
                >
                  Edit Profile
                </a>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email
                  </p>

                  <p className="mt-1 break-all text-slate-200">
                    {profile?.email || "No email found"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Target Role
                  </p>

                  <p className="mt-1 text-xl font-bold text-cyan-300">
                    {formatRole(profile?.target_role)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Selected Skills
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {profile?.selected_skills?.length ? (
                      profile.selected_skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1.5 text-sm font-medium text-indigo-200"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No saved skills yet.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
                    Analysis History
                  </p>

                  <h2 className="mt-2 text-2xl font-black">
                    Your Saved Results
                  </h2>
                </div>

                <a
                  href="/#skill-form"
                  className="rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-2 text-center text-sm font-bold text-white transition hover:-translate-y-0.5"
                >
                  New Analysis
                </a>
              </div>

              <div className="mt-6 space-y-3">
                {analyses.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center">
                    <p className="font-semibold text-slate-300">
                      No saved analyses yet.
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      Analyze your skills from the home page to create your
                      first history record.
                    </p>
                  </div>
                ) : (
                  analyses.map((analysis) => {
                    const isSelected = selectedAnalysis?.id === analysis.id;
                    const isDeleting = deletingAnalysisId === analysis.id;

                    return (
                      <article
                        key={analysis.id}
                        className={`rounded-2xl border p-4 transition ${
                          isSelected
                            ? "border-cyan-400/50 bg-cyan-400/10"
                            : "border-white/10 bg-black/20"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedAnalysis(analysis)}
                          className="w-full text-left"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="font-bold text-white">
                                {formatRole(analysis.target_role)}
                              </p>

                              <p className="mt-1 text-sm text-slate-500">
                                {formatDate(analysis.created_at)}
                              </p>
                            </div>

                            <div className="rounded-xl bg-cyan-400/10 px-3 py-2 text-right">
                              <p className="text-xl font-black text-cyan-300">
                                {analysis.match_score}%
                              </p>

                              <p className="text-[11px] text-slate-500">
                                Match
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                              style={{ width: `${analysis.match_score}%` }}
                            />
                          </div>
                        </button>

                        <div className="mt-4 flex justify-end border-t border-white/10 pt-3">
                          <button
                            type="button"
                            onClick={() => handleDeleteAnalysis(analysis.id)}
                            disabled={isDeleting}
                            className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-400/20 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isDeleting ? "Deleting..." : "Delete Analysis"}
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          {selectedAnalysis && (
            <section className="mt-8 rounded-3xl border border-indigo-400/25 bg-indigo-500/[0.07] p-6 shadow-[0_25px_80px_rgba(30,41,59,0.35)]">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
                    Selected Result
                  </p>

                  <h2 className="mt-2 text-3xl font-black">
                    {formatRole(selectedAnalysis.target_role)}
                  </h2>

                  <p className="mt-2 text-sm text-slate-400">
                    Saved on {formatDate(selectedAnalysis.created_at)}
                  </p>
                </div>

                <div className="rounded-2xl border border-cyan-400/25 bg-cyan-400/10 px-6 py-4 text-center">
                  <p className="text-4xl font-black text-cyan-300">
                    {selectedAnalysis.match_score}%
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-300">
                    Match Score
                  </p>
                </div>
              </div>

              <p className="mt-6 text-sm leading-relaxed text-slate-400">
                Only skills required for the selected role are included in this
                match score.
              </p>

              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="text-lg font-black text-emerald-300">
                    Matched Skills ({selectedAnalysis.matched_skills.length})
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedAnalysis.matched_skills.length ? (
                      selectedAnalysis.matched_skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-sm font-semibold text-emerald-200"
                        >
                          ✓ {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No matched skills in this result.
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-black text-red-300">
                    Missing Skills ({selectedAnalysis.missing_skills.length})
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedAnalysis.missing_skills.length ? (
                      selectedAnalysis.missing_skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1.5 text-sm font-semibold text-red-200"
                        >
                          + {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No missing skills in this result.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                <h3 className="text-lg font-black text-white">
                  Priority Skill Recommendations
                </h3>

                <div className="mt-4 space-y-3">
                  {selectedRecommendations.length ? (
                    selectedRecommendations.map((recommendation) => (
                      <p
                        key={recommendation}
                        className="flex gap-3 text-sm leading-relaxed text-slate-300"
                      >
                        <span className="text-cyan-300">•</span>
                        {recommendation}
                      </p>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">
                      No recommendations found for this analysis.
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}