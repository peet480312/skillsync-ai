"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { supabase } from "@/lib/supabase/client";
import { clearSkillProfile } from "@/lib/skillProfileStorage";

import {
  availableSkills,
  careerRoles,
} from "@/data/careerRoles";

import {
  calculateWeightedMatch,
  getMatchStatus,
} from "@/lib/matchSkills";

// ==========================================
// TYPES
// ==========================================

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
  selected_skills: string[] | null;
  target_role: string | null;
};

type SortOption =
  | "newest"
  | "oldest"
  | "highest"
  | "lowest";

const INITIAL_HISTORY_LIMIT = 6;
const HISTORY_BATCH_SIZE = 100;

// ==========================================
// STYLE HELPERS
// ==========================================

const sectionClassName =
  "min-w-0 rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.2)] md:p-6";

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60";

const smallButtonClassName =
  "rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-50";

const primaryButtonClassName =
  "rounded-xl bg-linear-to-r from-indigo-500 to-blue-500 px-5 py-3 text-center text-sm font-bold text-white transition hover:-translate-y-0.5 hover:shadow-[0_15px_40px_rgba(99,102,241,0.3)]";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function formatDate(dateValue: string) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getErrorText(
  error: unknown,
  fallback: string
) {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return fallback;
}

function getStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(
    new Set(
      value.filter(
        (item): item is string =>
          typeof item === "string"
      )
    )
  );
}

function findCareerRole(
  role: string | null | undefined
) {
  if (!role) {
    return undefined;
  }

  const normalizedRole =
    role.trim().toLowerCase();

  return careerRoles.find(
    (career) =>
      career.id.toLowerCase() === normalizedRole ||
      career.title.toLowerCase() === normalizedRole
  );
}

function formatRole(
  role: string | null | undefined
) {
  if (!role?.trim()) {
    return "Not selected";
  }

  const matchedRole = findCareerRole(role);

  if (matchedRole) {
    return matchedRole.title;
  }

  if (!role.includes("-")) {
    return role;
  }

  return role
    .split("-")
    .map(
      (word) =>
        word.charAt(0).toUpperCase() +
        word.slice(1)
    )
    .join(" ");
}

function getRoleKey(
  role: string | null | undefined
) {
  return (
    findCareerRole(role)?.id ??
    role?.trim().toLowerCase() ??
    ""
  );
}

function getRecommendations(value: unknown) {
  return getStringArray(value);
}

function formatRecommendation(
  recommendation: string
) {
  const learnMatch = recommendation.match(
    /^Learn (.+?) first because it contributes (\d+) points toward the (.+?) role\.$/
  );

  if (learnMatch) {
    const [, skillName, points, roleName] =
      learnMatch;

    return `Prioritize ${skillName} because it contributes ${points} points to the ${roleName} role.`;
  }

  const startMatch = recommendation.match(
    /^Start with (.+?) because it contributes (\d+) points toward this role\.$/
  );

  if (startMatch) {
    const [, skillName, points] = startMatch;

    return `Prioritize ${skillName} because it contributes ${points} points to this role.`;
  }

  return recommendation;
}

function getScoreClassName(percentage: number) {
  if (percentage >= 85) {
    return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
  }

  if (percentage >= 60) {
    return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";
  }

  if (percentage >= 40) {
    return "border-amber-400/20 bg-amber-400/10 text-amber-300";
  }

  return "border-red-400/20 bg-red-400/10 text-red-300";
}

function getProgressClassName(
  percentage: number
) {
  if (percentage >= 85) {
    return "from-emerald-500 to-cyan-400";
  }

  if (percentage >= 60) {
    return "from-indigo-500 to-cyan-400";
  }

  if (percentage >= 40) {
    return "from-amber-500 to-yellow-300";
  }

  return "from-red-500 to-orange-400";
}

function getSafePercentage(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, value));
}

// ==========================================
// LOAD ANALYSIS HISTORY
// ==========================================

async function loadAnalysisHistory(
  userId: string
): Promise<AnalysisRecord[]> {
  const allAnalyses: AnalysisRecord[] = [];

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("skill_analyses")
      .select(
        "id, selected_skills, target_role, match_score, matched_skills, missing_skills, recommendations, created_at"
      )
      .eq("user_id", userId)
      .order("created_at", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      })
      .range(
        offset,
        offset + HISTORY_BATCH_SIZE - 1
      );

    if (error) {
      throw error;
    }

    const batch = (data ?? []) as AnalysisRecord[];

    allAnalyses.push(...batch);

    if (batch.length < HISTORY_BATCH_SIZE) {
      break;
    }

    offset += HISTORY_BATCH_SIZE;
  }

  return allAnalyses;
}

// ==========================================
// SCORE PROGRESS BAR
// ==========================================

function ScoreProgress({
  percentage,
  label = "Match score",
}: {
  percentage: number;
  label?: string;
}) {
  const safePercentage =
    getSafePercentage(percentage);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={safePercentage}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-slate-950"
    >
      <div
        className={`h-full rounded-full bg-linear-to-r transition-all duration-500 ${getProgressClassName(
          safePercentage
        )}`}
        style={{
          width: `${safePercentage}%`,
        }}
      />
    </div>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function DashboardPage() {
  const router = useRouter();

  // Account

  const [accountId, setAccountId] =
    useState("");

  const [profile, setProfile] =
    useState<ProfileRecord | null>(null);

  // Analysis history

  const [analyses, setAnalyses] =
    useState<AnalysisRecord[]>([]);

  const [
    selectedAnalysisId,
    setSelectedAnalysisId,
  ] = useState<string | null>(null);

  // Search and filters

  const [historySearch, setHistorySearch] =
    useState("");

  const [historyRole, setHistoryRole] =
    useState("all");

  const [sortOption, setSortOption] =
    useState<SortOption>("newest");

  const [historyLimit, setHistoryLimit] =
    useState(INITIAL_HISTORY_LIMIT);

  // Loading and account operations

  const [isLoading, setIsLoading] =
    useState(true);

  const [hasLoaded, setHasLoaded] =
    useState(false);

  const [isSigningOut, setIsSigningOut] =
    useState(false);

  const [
    deletingAnalysisId,
    setDeletingAnalysisId,
  ] = useState<string | null>(null);

  // Feedback

  const [message, setMessage] =
    useState("");

  const [errorMessage, setErrorMessage] =
    useState("");

  const [accountError, setAccountError] =
    useState("");

  const isBusy =
    isSigningOut ||
    deletingAnalysisId !== null;

  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (!isMounted) {
          return;
        }

        if (
          !user &&
          (
            !userError ||
            userError.name ===
              "AuthSessionMissingError"
          )
        ) {
          router.replace("/login");
          return;
        }

        if (userError) {
          throw userError;
        }

        if (!user) {
          router.replace("/login");
          return;
        }

        const [
          profileResponse,
          loadedAnalyses,
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select(
              "full_name, email, selected_skills, target_role"
            )
            .eq("id", user.id)
            .maybeSingle(),

          loadAnalysisHistory(user.id),
        ]);

        if (profileResponse.error) {
          throw profileResponse.error;
        }

        if (!isMounted) {
          return;
        }

        const loadedProfile =
          profileResponse.data as ProfileRecord | null;

        const metadataName =
          typeof user.user_metadata.full_name ===
          "string"
            ? user.user_metadata.full_name
            : "";

        setAccountId(user.id);

        setProfile({
          full_name:
            loadedProfile?.full_name ??
            metadataName,

          email:
            user.email ??
            loadedProfile?.email ??
            "",

          selected_skills: getStringArray(
            loadedProfile?.selected_skills
          ),

          target_role:
            loadedProfile?.target_role ?? null,
        });

        setAnalyses(loadedAnalyses);

        setSelectedAnalysisId(
          loadedAnalyses[0]?.id ?? null
        );

        setHasLoaded(true);
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            getErrorText(
              error,
              "Unable to load your dashboard data."
            )
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, [router]);

  // ==========================================
  // CURRENT SAVED PROFILE
  // ==========================================

  const savedSkills = useMemo(
    () =>
      getStringArray(
        profile?.selected_skills
      ),
    [profile]
  );

  const currentTargetRole = useMemo(
    () =>
      findCareerRole(
        profile?.target_role
      ),
    [profile]
  );

  // ==========================================
  // CURRENT TARGET MATCH
  // ==========================================

  const currentTargetMatch = useMemo(() => {
    if (
      !currentTargetRole ||
      savedSkills.length === 0
    ) {
      return null;
    }

    return calculateWeightedMatch(
      currentTargetRole,
      savedSkills
    );
  }, [
    currentTargetRole,
    savedSkills,
  ]);

  // ==========================================
  // BEST CURRENT CAREER MATCH
  // ==========================================

  const currentCareerMatches = useMemo(() => {
    if (savedSkills.length === 0) {
      return [];
    }

    return careerRoles
      .map((role) => ({
        role,
        result: calculateWeightedMatch(
          role,
          savedSkills
        ),
      }))
      .sort(
        (firstMatch, secondMatch) =>
          secondMatch.result.percentage -
          firstMatch.result.percentage
      );
  }, [savedSkills]);

  const bestCareerMatch =
    currentCareerMatches[0] ?? null;

  const bestMatchCount = bestCareerMatch
    ? currentCareerMatches.filter(
        (match) =>
          match.result.percentage ===
          bestCareerMatch.result.percentage
      ).length
    : 0;

  // ==========================================
  // CURRENT SKILL RECOMMENDATIONS
  // ==========================================

  const currentRecommendations = useMemo(() => {
    if (!currentTargetMatch) {
      return [];
    }

    return [
      ...currentTargetMatch.missingSkills,
    ]
      .sort(
        (firstSkill, secondSkill) =>
          secondSkill.weight -
          firstSkill.weight
      )
      .slice(0, 3);
  }, [currentTargetMatch]);

  // ==========================================
  // HISTORICAL ANALYSIS STATISTICS
  // ==========================================

  const latestAnalysis =
    analyses[0] ?? null;

  const highestScore = useMemo(() => {
    if (analyses.length === 0) {
      return null;
    }

    return analyses.reduce(
      (highest, analysis) =>
        Math.max(
          highest,
          analysis.match_score
        ),
      analyses[0].match_score
    );
  }, [analyses]);

  const averageScore = useMemo(() => {
    if (analyses.length === 0) {
      return null;
    }

    const totalScore = analyses.reduce(
      (total, analysis) =>
        total + analysis.match_score,
      0
    );

    return (
      totalScore / analyses.length
    ).toFixed(1);
  }, [analyses]);

  const dashboardStats = [
    {
      label: "Saved Analyses",
      value: analyses.length,
      description: "Your career match history",
      color: "text-indigo-300",
    },
    {
      label: "Latest Match",
      value: latestAnalysis
        ? `${latestAnalysis.match_score}%`
        : "—",
      description: "Most recent saved result",
      color: "text-cyan-300",
    },
    {
      label: "Highest Match",
      value:
        highestScore !== null
          ? `${highestScore}%`
          : "—",
      description: "Highest saved score",
      color: "text-emerald-300",
    },
    {
      label: "Average Match",
      value:
        averageScore !== null
          ? `${averageScore}%`
          : "—",
      description: "Average across saved analyses",
      color: "text-amber-300",
    },
    {
      label: "Saved Skills",
      value: savedSkills.length,
      description: "Skills in your profile",
      color: "text-cyan-300",
    },
    {
      label: "Target Role",
      value: formatRole(
        profile?.target_role
      ),
      description: "Current career direction",
      color: "text-indigo-300",
    },
    {
      label: "Career Paths",
      value: careerRoles.length,
      description: "Available career options",
      color: "text-white",
    },
    {
      label: "Available Skills",
      value: availableSkills.length,
      description: "Skills in the platform",
      color: "text-white",
    },
  ];

  // ==========================================
  // HISTORY CAREER OPTIONS
  // ==========================================

  const historyRoleOptions = useMemo(() => {
    const roles = new Map<string, string>();

    analyses.forEach((analysis) => {
      roles.set(
        getRoleKey(analysis.target_role),
        formatRole(analysis.target_role)
      );
    });

    return Array.from(
      roles,
      ([id, label]) => ({
        id,
        label,
      })
    ).sort(
      (firstRole, secondRole) =>
        firstRole.label.localeCompare(
          secondRole.label
        )
    );
  }, [analyses]);

  // ==========================================
  // FILTER AND SORT HISTORY
  // ==========================================

  const filteredAnalyses = useMemo(() => {
    const query =
      historySearch.trim().toLowerCase();

    const filtered = analyses.filter(
      (analysis) => {
        const roleName = formatRole(
          analysis.target_role
        ).toLowerCase();

        const matchesSearch =
          roleName.includes(query) ||
          getStringArray(
            analysis.selected_skills
          ).some((skill) =>
            skill.toLowerCase().includes(query)
          );

        const matchesRole =
          historyRole === "all" ||
          getRoleKey(
            analysis.target_role
          ) === historyRole;

        return (
          matchesSearch &&
          matchesRole
        );
      }
    );

    return filtered.sort(
      (firstAnalysis, secondAnalysis) => {
        const firstDate =
          Date.parse(
            firstAnalysis.created_at
          ) || 0;

        const secondDate =
          Date.parse(
            secondAnalysis.created_at
          ) || 0;

        switch (sortOption) {
          case "oldest":
            return firstDate - secondDate;

          case "highest":
            return (
              secondAnalysis.match_score -
                firstAnalysis.match_score ||
              secondDate - firstDate
            );

          case "lowest":
            return (
              firstAnalysis.match_score -
                secondAnalysis.match_score ||
              secondDate - firstDate
            );

          default:
            return secondDate - firstDate;
        }
      }
    );
  }, [
    analyses,
    historySearch,
    historyRole,
    sortOption,
  ]);

  const visibleAnalyses =
    filteredAnalyses.slice(
      0,
      historyLimit
    );

  // ==========================================
  // SELECTED HISTORICAL RESULT
  // ==========================================

  const selectedAnalysis = useMemo(
    () =>
      analyses.find(
        (analysis) =>
          analysis.id === selectedAnalysisId
      ) ??
      analyses[0] ??
      null,
    [analyses, selectedAnalysisId]
  );

  const selectedRecommendations =
    useMemo(() => {
      if (!selectedAnalysis) {
        return [];
      }

      return getRecommendations(
        selectedAnalysis.recommendations
      ).map(formatRecommendation);
    }, [selectedAnalysis]);

  const selectedMatchedSkills =
    getStringArray(
      selectedAnalysis?.matched_skills
    );

  const selectedMissingSkills =
    getStringArray(
      selectedAnalysis?.missing_skills
    );

  const selectedAnalysisSkills =
    getStringArray(
      selectedAnalysis?.selected_skills
    );

  // ==========================================
  // RESET HISTORY FILTERS
  // ==========================================

  function resetHistoryFilters() {
    setHistorySearch("");
    setHistoryRole("all");
    setSortOption("newest");
    setHistoryLimit(
      INITIAL_HISTORY_LIMIT
    );
  }

  // ==========================================
  // SIGN OUT
  // ==========================================

  async function handleSignOut() {
    if (isBusy) {
      return;
    }

    setIsSigningOut(true);
    setAccountError("");

    try {
      const { error } =
        await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      clearSkillProfile();

      window.location.href = "/login";
    } catch (error) {
      setAccountError(
        getErrorText(
          error,
          "Unable to sign out."
        )
      );

      setIsSigningOut(false);
    }
  }

  // ==========================================
  // DELETE ANALYSIS
  // ==========================================

  async function handleDeleteAnalysis(
    analysisId: string
  ) {
    if (isBusy) {
      return;
    }

    const analysisToDelete =
      analyses.find(
        (analysis) =>
          analysis.id === analysisId
      );

    if (!analysisToDelete) {
      return;
    }

    const confirmed = window.confirm(
      `Delete this ${formatRole(
        analysisToDelete.target_role
      )} analysis permanently? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setMessage("");
    setErrorMessage("");
    setDeletingAnalysisId(analysisId);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (
        !user &&
        (
          !userError ||
          userError.name ===
            "AuthSessionMissingError"
        )
      ) {
        router.replace("/login");
        return;
      }

      if (userError) {
        throw userError;
      }

      if (!user) {
        router.replace("/login");
        return;
      }

      if (user.id !== accountId) {
        throw new Error(
          "Your signed-in account has changed. Please reload the dashboard."
        );
      }

      const {
        data: deletedAnalysis,
        error,
      } = await supabase
        .from("skill_analyses")
        .delete()
        .eq("id", analysisId)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (!deletedAnalysis) {
        throw new Error(
          "The analysis could not be deleted or was already removed. Please reload your dashboard."
        );
      }

      const nextAnalyses =
        analyses.filter(
          (analysis) =>
            analysis.id !== analysisId
        );

      setAnalyses(nextAnalyses);

      if (
        selectedAnalysis?.id === analysisId
      ) {
        setSelectedAnalysisId(
          nextAnalyses[0]?.id ?? null
        );
      }

      const remainingRole =
        nextAnalyses.some(
          (analysis) =>
            getRoleKey(
              analysis.target_role
            ) === historyRole
        );

      if (
        historyRole !== "all" &&
        !remainingRole
      ) {
        setHistoryRole("all");
      }

      setMessage(
        "Analysis deleted successfully."
      );
    } catch (error) {
      setErrorMessage(
        getErrorText(
          error,
          "Unable to delete this analysis."
        )
      );
    } finally {
      setDeletingAnalysisId(null);
    }
  }

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">
        <div className="text-center">

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-cyan-400" />

          <h2 className="mt-6 text-xl font-bold">
            Loading Your Dashboard
          </h2>

          <p className="mt-3 text-sm text-slate-400">
            Retrieving your career profile and
            saved analyses...
          </p>

        </div>
      </main>
    );
  }

  // ==========================================
  // LOAD ERROR STATE
  // ==========================================

  if (!hasLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">

        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900/60 p-8 text-center">

          <h1 className="text-2xl font-black">
            Unable to Load Dashboard
          </h1>

          <p
            role="alert"
            className="mt-4 text-sm leading-relaxed text-red-300"
          >
            {errorMessage ||
              "Please sign in to access your dashboard."}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">

            <button
              type="button"
              onClick={() =>
                window.location.reload()
              }
              className={smallButtonClassName}
            >
              Try Again
            </button>

            <a
              href="/login"
              className={primaryButtonClassName}
            >
              Back to Sign In
            </a>

          </div>

        </div>

      </main>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* HEADER */}

      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-8">

          <a
            href="/"
            className="flex items-center gap-3"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-cyan-400 text-lg font-black">
              S
            </div>

            <div>

              <p className="text-lg font-black">
                SkillSync{" "}
                <span className="text-indigo-400">
                  AI
                </span>
              </p>

              <p className="text-xs text-slate-500">
                Personal Dashboard
              </p>

            </div>

          </a>

          <div className="flex flex-wrap items-center gap-3">

            <a
              href="/#skill-form"
              className="hidden rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/20 sm:block"
            >
              Analyze Skills
            </a>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={isBusy}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSigningOut
                ? "Signing out..."
                : "Sign Out"}
            </button>

          </div>

        </div>

      </header>

      {/* MAIN CONTENT */}

      <section className="relative overflow-hidden px-5 pb-16 pt-12 md:px-8">

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_5%,rgba(79,70,229,0.24),transparent_32%),radial-gradient(circle_at_85%_25%,rgba(6,182,212,0.14),transparent_28%)]" />

        <div className="relative mx-auto max-w-7xl">

          {/* WELCOME HEADER */}

          <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">

            <div>

              <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
                My Career Dashboard
              </p>

              <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
                Welcome back,{" "}
                {profile?.full_name ||
                  "SkillSync User"}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
                Explore your current career matches,
                manage your skills, review saved
                analyses, and discover which skills
                you should improve next.
              </p>

            </div>

            <div className="flex flex-wrap gap-3">

              <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-4 py-2 text-xs font-bold text-emerald-300">
                Cloud Profile Connected
              </span>

              <span className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-300">
                Free Skill Analysis
              </span>

            </div>

          </div>

          {accountError && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-red-400/30 bg-red-400/10 px-5 py-4 text-sm text-red-300"
            >
              {accountError}
            </div>
          )}

          {/* DASHBOARD STATISTICS */}

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 md:gap-4">

            {dashboardStats.map((stat) => (
              <article
                key={stat.label}
                className="min-w-0 rounded-3xl border border-white/10 bg-slate-900/60 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.2)] md:p-5"
              >

                <p className="text-xs font-semibold text-slate-400 sm:text-sm">
                  {stat.label}
                </p>

                <p
className={`mt-3 wrap-break-word font-black ${
  stat.label === "Target Role"
    ? "text-lg min-[360px]:text-2xl md:text-3xl"
    : "text-2xl md:text-3xl"
} ${stat.color}`}                >
                  {stat.value}
                </p>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {stat.description}
                </p>

              </article>
            ))}

          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Historical scores summarize saved analyses,
            which may involve different career roles.
            They are not a measure of overall
            professional ability.
          </p>

          {/* CURRENT CAREER OVERVIEW */}

          <div className="mt-8">

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
              Career Overview
            </p>

            <h2 className="mt-2 text-2xl font-black">
              Your Current Career Matches
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Calculated from your currently saved
              profile skills and the latest career
              requirements.
            </p>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">

              {/* CURRENT TARGET ROLE */}

              <article className="rounded-3xl border border-indigo-400/25 bg-indigo-500/[0.07] p-6">

                <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  Current Target Match
                </p>

                <h3 className="mt-3 text-2xl font-black">
                  {formatRole(
                    profile?.target_role
                  )}
                </h3>

                {currentTargetMatch &&
                currentTargetRole ? (
                  <>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

                      <div>

                        <p className="text-4xl font-black text-indigo-300">
                          {
                            currentTargetMatch.percentage
                          }
                          %
                        </p>

                        <p className="mt-2 text-sm text-slate-400">
                          {getMatchStatus(
                            currentTargetMatch.percentage
                          )}
                        </p>

                      </div>

                      <div className="text-right text-sm text-slate-400">

                        <p>
                          {
                            currentTargetMatch
                              .matchedSkills.length
                          }
                          {" / "}
                          {
                            currentTargetRole
                              .requiredSkills.length
                          }{" "}
                          skills matched
                        </p>

                        <p className="mt-1">
                          {
                            currentTargetMatch
                              .matchedWeight
                          }
                          {" / "}
                          {
                            currentTargetMatch
                              .totalWeight
                          }{" "}
                          points
                        </p>

                      </div>

                    </div>

                    <div className="mt-5">

                      <ScoreProgress
                        percentage={
                          currentTargetMatch.percentage
                        }
                        label="Current target match"
                      />

                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-400">
                      {
                        currentTargetMatch
                          .missingSkills.length
                      }{" "}
                      required skills remain
                      unselected for this career.
                    </p>

                  </>
                ) : (
                  <p className="mt-5 text-sm text-slate-400">
                    Select a valid target career and
                    save your skills to calculate
                    your current match.
                  </p>
                )}

                <a
                  href="/profile"
                  className="mt-6 block rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-4 py-3 text-center text-sm font-bold text-indigo-300 transition hover:border-indigo-400/60 hover:bg-indigo-500/20"
                >
                  Update My Career Profile →
                </a>

              </article>

              {/* BEST CAREER MATCH */}

              <article className="rounded-3xl border border-emerald-400/25 bg-linear-to-br from-emerald-400/10 to-slate-900/60 p-6">

                <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
                  Best Career Match
                </span>

                {bestCareerMatch &&
                bestCareerMatch.result.percentage > 0 ? (
                  <>

                    <h3 className="mt-5 text-2xl font-black">
                      {bestCareerMatch.role.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      {
                        bestCareerMatch
                          .role.description
                      }
                    </p>

                    <div className="mt-5 flex flex-wrap items-end justify-between gap-3">

                      <div>

                        <p className="text-4xl font-black text-emerald-300">
                          {
                            bestCareerMatch.result
                              .percentage
                          }
                          %
                        </p>

                        <p className="mt-2 text-sm text-slate-400">
                          {getMatchStatus(
                            bestCareerMatch
                              .result.percentage
                          )}
                        </p>

                      </div>

                      <span className="text-xs text-slate-400">
                        Compared across{" "}
                        {careerRoles.length} careers
                      </span>

                    </div>

                    <div className="mt-5">

                      <ScoreProgress
                        percentage={
                          bestCareerMatch.result
                            .percentage
                        }
                        label="Best career match"
                      />

                    </div>

                    {bestMatchCount > 1 && (
                      <p className="mt-3 text-xs text-emerald-300">
                        {bestMatchCount} careers
                        share this highest score.
                      </p>
                    )}

                  </>
                ) : (
                  <p className="mt-6 text-sm leading-relaxed text-slate-400">
                    No positive career match is
                    available yet. Add relevant
                    skills to your profile to
                    discover matching careers.
                  </p>
                )}

                <a
                  href="/#skill-form"
                  className="mt-6 block rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-center text-sm font-bold text-emerald-300 transition hover:border-emerald-400/60 hover:bg-emerald-400/15"
                >
                  Explore All Career Matches →
                </a>

              </article>

            </div>

          </div>

          {/* CURRENT PROFILE AND HISTORY */}

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">

            {/* CURRENT PROFILE */}

            <section className={sectionClassName}>

              <div className="flex flex-wrap items-start justify-between gap-4">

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
                    Full Name
                  </p>

                  <p className="mt-2 wrap-break-word font-semibold text-white">
                    {profile?.full_name ||
                      "Not provided"}
                  </p>

                </div>

                <div>

                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email
                  </p>

                  <p className="mt-2 break-all text-sm text-slate-300">
                    {profile?.email ||
                      "No email found"}
                  </p>

                </div>

                <div>

                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Target Role
                  </p>

                  <p className="mt-2 text-xl font-bold text-cyan-300">
                    {formatRole(
                      profile?.target_role
                    )}
                  </p>

                </div>

                <div>

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Selected Skills
                    </p>

                    <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-300">
                      {savedSkills.length} Skills
                    </span>

                  </div>

                  <div className="mt-4 flex max-h-72 flex-wrap gap-2 overflow-y-auto">

                    {savedSkills.length > 0 ? (
                      savedSkills.map(
                        (skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-200 sm:text-sm"
                          >
                            {skill}
                          </span>
                        )
                      )
                    ) : (
                      <p className="text-sm text-slate-500">
                        No saved skills yet.
                      </p>
                    )}

                  </div>

                </div>

              </div>

              {/* CURRENT SKILL RECOMMENDATIONS */}

              <div className="mt-7 border-t border-white/10 pt-6">

                <p className="text-sm font-bold uppercase tracking-wider text-cyan-300">
                  Skill Recommendations
                </p>

                <h3 className="mt-3 text-lg font-bold">
                  What to Learn Next
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Based on your current target
                  career and saved skills.
                </p>

                {currentRecommendations.length > 0 ? (
                  <div className="mt-5 space-y-3">

                    {currentRecommendations.map(
                      (skill, index) => (
                        <article
                          key={skill.name}
                          className="rounded-2xl border border-white/10 bg-slate-950/60 p-4"
                        >

                          <div className="flex items-start justify-between gap-3">

                            <div className="flex min-w-0 items-start gap-3">

                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-xs font-bold text-indigo-300">
                                {index + 1}
                              </span>

                              <div>

                                <p className="font-bold text-white">
                                  {skill.name}
                                </p>

                                <p className="mt-1 text-xs capitalize text-slate-500">
                                  {skill.priority}{" "}
                                  priority
                                </p>

                              </div>

                            </div>

                            <span className="shrink-0 text-xs font-bold text-cyan-300">
                              +{skill.weight} pts
                            </span>

                          </div>

                        </article>
                      )
                    )}

                  </div>
                ) : currentTargetMatch ? (
                  <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm leading-relaxed text-emerald-300">
                    All required skills for your
                    target role are selected.
                    Continue developing practical
                    experience and portfolio projects.
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-500">
                    Complete your career profile
                    to receive skill recommendations.
                  </p>
                )}

              </div>

              <a
                href="/#skill-form"
                className={`mt-6 block ${primaryButtonClassName}`}
              >
                Start New Analysis →
              </a>

            </section>

            {/* ANALYSIS HISTORY */}

            <section className={sectionClassName}>

              <div className="flex flex-wrap items-center justify-between gap-3">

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
                  className={primaryButtonClassName}
                >
                  New Analysis
                </a>

              </div>

              {/* LATEST ANALYSIS */}

              {latestAnalysis && (
                <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/6 p-4">

                  <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Latest Saved Analysis
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-4">

                    <div className="min-w-0">

                      <p className="font-bold text-white">
                        {formatRole(
                          latestAnalysis.target_role
                        )}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {formatDate(
                          latestAnalysis.created_at
                        )}
                      </p>

                    </div>

                    <p className="text-3xl font-black text-cyan-300">
                      {
                        latestAnalysis.match_score
                      }
                      %
                    </p>

                  </div>

                </div>
              )}

              {/* SEARCH AND FILTER */}

              <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/50 p-4">

                <h3 className="font-bold text-white">
                  Explore Your History
                </h3>

                <div className="mt-4 space-y-4">

                  <div>

                    <label
                      htmlFor="history-search"
                      className="mb-2 block text-xs font-semibold text-slate-400"
                    >
                      Search History
                    </label>

                    <input
                      id="history-search"
                      type="search"
                      value={historySearch}
                      placeholder="Search career or skill..."
                      onChange={(event) => {
                        setHistorySearch(
                          event.target.value
                        );

                        setHistoryLimit(
                          INITIAL_HISTORY_LIMIT
                        );
                      }}
                      className={inputClassName}
                    />

                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">

                    <div>

                      <label
                        htmlFor="history-role"
                        className="mb-2 block text-xs font-semibold text-slate-400"
                      >
                        Filter by Career
                      </label>

                      <select
                        id="history-role"
                        value={historyRole}
                        onChange={(event) => {
                          setHistoryRole(
                            event.target.value
                          );

                          setHistoryLimit(
                            INITIAL_HISTORY_LIMIT
                          );
                        }}
                        className={inputClassName}
                      >

                        <option value="all">
                          All Careers
                        </option>

                        {historyRoleOptions.map(
                          (role) => (
                            <option
                              key={role.id}
                              value={role.id}
                            >
                              {role.label}
                            </option>
                          )
                        )}

                      </select>

                    </div>

                    <div>

                      <label
                        htmlFor="history-sort"
                        className="mb-2 block text-xs font-semibold text-slate-400"
                      >
                        Sort Results
                      </label>

                      <select
                        id="history-sort"
                        value={sortOption}
                        onChange={(event) => {
                          setSortOption(
                            event.target
                              .value as SortOption
                          );

                          setHistoryLimit(
                            INITIAL_HISTORY_LIMIT
                          );
                        }}
                        className={inputClassName}
                      >

                        <option value="newest">
                          Newest First
                        </option>

                        <option value="oldest">
                          Oldest First
                        </option>

                        <option value="highest">
                          Highest Score
                        </option>

                        <option value="lowest">
                          Lowest Score
                        </option>

                      </select>

                    </div>

                  </div>

                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                  <p
                    aria-live="polite"
                    className="text-xs text-slate-400"
                  >
                    Showing{" "}
                    {visibleAnalyses.length} of{" "}
                    {filteredAnalyses.length}{" "}
                    results
                  </p>

                  <button
                    type="button"
                    onClick={
                      resetHistoryFilters
                    }
                    className="text-xs font-bold text-cyan-300 transition hover:text-cyan-200"
                  >
                    Clear Filters
                  </button>

                </div>

              </div>

              {/* FEEDBACK */}

              {message && (
                <div
                  role="status"
                  className="mt-5 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-4 text-sm text-emerald-300"
                >
                  {message}
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-400/25 bg-red-400/10 p-4 text-sm text-red-300"
                >
                  {errorMessage}
                </div>
              )}

              {/* SAVED ANALYSIS CARDS */}

              <div className="mt-6 space-y-3">

                {analyses.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">

                    <p className="font-bold text-white">
                      No Saved Analyses Yet
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-slate-500">
                      Analyze your skills from the
                      home page to create your first
                      history record.
                    </p>

                    <a
                      href="/#skill-form"
                      className={`mt-5 inline-block ${primaryButtonClassName}`}
                    >
                      Analyze My Skills
                    </a>

                  </div>
                ) : visibleAnalyses.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">

                    <p className="font-bold text-white">
                      No Matching Results
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      Try another keyword or
                      career filter.
                    </p>

                    <button
                      type="button"
                      onClick={
                        resetHistoryFilters
                      }
                      className={`mt-5 ${smallButtonClassName}`}
                    >
                      Reset Filters
                    </button>

                  </div>
                ) : (
                  visibleAnalyses.map(
                    (analysis) => {
                      const isSelected =
                        selectedAnalysis?.id ===
                        analysis.id;

                      const isDeleting =
                        deletingAnalysisId ===
                        analysis.id;

                      const isLatest =
                        latestAnalysis?.id ===
                        analysis.id;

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
                            aria-pressed={
                              isSelected
                            }
                            onClick={() =>
                              setSelectedAnalysisId(
                                analysis.id
                              )
                            }
                            className="w-full text-left"
                          >

                            <div className="flex items-start justify-between gap-4">

                              <div className="min-w-0">

                                <div className="flex flex-wrap items-center gap-2">

                                  <p className="font-bold text-white">
                                    {formatRole(
                                      analysis.target_role
                                    )}
                                  </p>

                                  {isLatest && (
                                    <span className="rounded-full bg-cyan-400/10 px-2 py-1 text-[10px] font-bold text-cyan-300">
                                      Latest
                                    </span>
                                  )}

                                </div>

                                <p className="mt-2 text-xs text-slate-400">
                                  {formatDate(
                                    analysis.created_at
                                  )}
                                </p>

                                <p className="mt-2 text-xs text-slate-500">
                                  {
                                    getStringArray(
                                      analysis.selected_skills
                                    ).length
                                  }{" "}
                                  selected skills
                                </p>

                              </div>

                              <div
                                className={`shrink-0 rounded-xl border px-3 py-2 text-right ${getScoreClassName(
                                  analysis.match_score
                                )}`}
                              >

                                <p className="text-xl font-black">
                                  {
                                    analysis.match_score
                                  }
                                  %
                                </p>

                                <p className="mt-1 text-[10px] font-semibold">
                                  {getMatchStatus(
                                    analysis.match_score
                                  )}
                                </p>

                              </div>

                            </div>

                            <div className="mt-4">

                              <ScoreProgress
                                percentage={
                                  analysis.match_score
                                }
                                label={`${formatRole(
                                  analysis.target_role
                                )} saved score`}
                              />

                            </div>

                          </button>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">

                            <a
                              href="#selected-result"
                              onClick={() =>
                                setSelectedAnalysisId(
                                  analysis.id
                                )
                              }
                              className="text-xs font-bold text-cyan-300 transition hover:text-cyan-200"
                            >
                              View Details →
                            </a>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteAnalysis(
                                  analysis.id
                                )
                              }
                              disabled={isBusy}
                              className="rounded-xl border border-red-400/25 bg-red-400/10 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-400/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isDeleting
                                ? "Deleting..."
                                : "Delete Analysis"}
                            </button>

                          </div>

                        </article>
                      );
                    }
                  )
                )}

              </div>

              {/* SHOW MORE HISTORY */}

              <div className="mt-6 flex flex-wrap justify-center gap-3">

                {historyLimit <
                  filteredAnalyses.length && (
                  <button
                    type="button"
                    onClick={() =>
                      setHistoryLimit(
                        (currentLimit) =>
                          currentLimit +
                          INITIAL_HISTORY_LIMIT
                      )
                    }
                    className={
                      smallButtonClassName
                    }
                  >
                    Show More History (
                    {filteredAnalyses.length -
                      visibleAnalyses.length}{" "}
                    remaining)
                  </button>
                )}

                {historyLimit >
                  INITIAL_HISTORY_LIMIT && (
                  <button
                    type="button"
                    onClick={() =>
                      setHistoryLimit(
                        INITIAL_HISTORY_LIMIT
                      )
                    }
                    className={
                      smallButtonClassName
                    }
                  >
                    Show Less
                  </button>
                )}

              </div>

            </section>

          </div>

          {/* SELECTED ANALYSIS DETAILS */}

          {selectedAnalysis && (
            <section
              id="selected-result"
              className="mt-8 scroll-mt-28 rounded-3xl border border-indigo-400/25 bg-indigo-500/[0.07] p-5 shadow-[0_25px_80px_rgba(30,41,59,0.35)] md:p-7"
            >

              {/* RESULT HEADER */}

              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">

                <div>

                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
                    Selected Historical Result
                  </p>

                  <h2 className="mt-3 text-3xl font-black">
                    {formatRole(
                      selectedAnalysis.target_role
                    )}
                  </h2>

                  <p className="mt-3 text-sm text-slate-400">
                    Saved on{" "}
                    {formatDate(
                      selectedAnalysis.created_at
                    )}
                  </p>

                  <p className="mt-3 text-xs text-slate-500">
                    This is the original saved
                    result, not a recalculation
                    using your current profile.
                  </p>

                </div>

                <div
                  className={`rounded-2xl border px-6 py-4 text-center ${getScoreClassName(
                    selectedAnalysis.match_score
                  )}`}
                >

                  <p className="text-4xl font-black">
                    {
                      selectedAnalysis.match_score
                    }
                    %
                  </p>

                  <p className="mt-2 text-sm font-semibold">
                    {getMatchStatus(
                      selectedAnalysis.match_score
                    )}
                  </p>

                </div>

              </div>

              {/* HISTORICAL RESULT STATISTICS */}

              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">

                {[
                  {
                    label: "Selected Skills",
                    value:
                      selectedAnalysisSkills.length,
                    color: "text-indigo-300",
                  },
                  {
                    label: "Matched Skills",
                    value:
                      selectedMatchedSkills.length,
                    color: "text-emerald-300",
                  },
                  {
                    label: "Missing Skills",
                    value:
                      selectedMissingSkills.length,
                    color: "text-red-300",
                  },
                  {
                    label: "Saved Match",
                    value: `${selectedAnalysis.match_score}%`,
                    color: "text-cyan-300",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 text-center"
                  >

                    <p
                      className={`text-2xl font-black ${stat.color}`}
                    >
                      {stat.value}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {stat.label}
                    </p>

                  </div>
                ))}

              </div>

              <div className="mt-6">

                <div className="mb-3 flex items-center justify-between gap-3">

                  <p className="text-sm font-bold text-white">
                    Saved Weighted Match Score
                  </p>

                  <p className="text-sm font-bold text-cyan-300">
                    {
                      selectedAnalysis.match_score
                    }
                    %
                  </p>

                </div>

                <ScoreProgress
                  percentage={
                    selectedAnalysis.match_score
                  }
                  label="Saved weighted match score"
                />

              </div>

              {/* MATCHED AND MISSING SKILLS */}

              <div className="mt-8 grid gap-6 lg:grid-cols-2">

                <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/3 p-5">

                  <h3 className="text-lg font-black text-emerald-300">
                    Matched Skills (
                    {selectedMatchedSkills.length})
                  </h3>

                  <div className="mt-4 flex flex-wrap gap-2">

                    {selectedMatchedSkills.length > 0 ? (
                      selectedMatchedSkills.map(
                        (skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-sm font-semibold text-emerald-200"
                          >
                            ✓ {skill}
                          </span>
                        )
                      )
                    ) : (
                      <p className="text-sm text-slate-500">
                        No matched skills in
                        this result.
                      </p>
                    )}

                  </div>

                </div>

                <div className="rounded-2xl border border-red-400/15 bg-red-400/3 p-5">

                  <h3 className="text-lg font-black text-red-300">
                    Missing Skills (
                    {selectedMissingSkills.length})
                  </h3>

                  <div className="mt-4 flex flex-wrap gap-2">

                    {selectedMissingSkills.length > 0 ? (
                      selectedMissingSkills.map(
                        (skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1.5 text-sm font-semibold text-red-200"
                          >
                            + {skill}
                          </span>
                        )
                      )
                    ) : (
                      <p className="text-sm text-emerald-300">
                        No missing skills in
                        this saved result.
                      </p>
                    )}

                  </div>

                </div>

              </div>

              {/* SAVED RECOMMENDATIONS */}

              <div className="mt-7 rounded-2xl border border-white/10 bg-slate-950/50 p-5">

                <h3 className="text-lg font-black text-white">
                  Saved Skill Recommendations
                </h3>

                <p className="mt-2 text-xs text-slate-500">
                  Recommendations recorded when
                  this analysis was saved.
                </p>

                <div className="mt-5 space-y-3">

                  {selectedRecommendations.length > 0 ? (
                    selectedRecommendations.map(
                      (recommendation, index) => (
                        <div
                          key={`${index}-${recommendation}`}
                          className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/3 p-4"
                        >

                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-xs font-bold text-indigo-300">
                            {index + 1}
                          </span>

                          <p className="text-sm leading-relaxed text-slate-300">
                            {recommendation}
                          </p>

                        </div>
                      )
                    )
                  ) : (
                    <p className="text-sm text-slate-500">
                      No recommendations found
                      for this analysis.
                    </p>
                  )}

                </div>

              </div>

              {/* ORIGINAL SELECTED SKILLS */}

              <details className="mt-6 rounded-2xl border border-white/10 bg-slate-950/50 p-5">

                <summary className="cursor-pointer font-bold text-indigo-300">
                  View Original Selected Skills (
                  {selectedAnalysisSkills.length})
                </summary>

                <div className="mt-4 flex flex-wrap gap-2">

                  {selectedAnalysisSkills.length > 0 ? (
                    selectedAnalysisSkills.map(
                      (skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-200"
                        >
                          {skill}
                        </span>
                      )
                    )
                  ) : (
                    <p className="text-sm text-slate-500">
                      No selected skills recorded.
                    </p>
                  )}

                </div>

              </details>

              {/* DISCLAIMER */}

              <p className="mt-6 text-xs leading-relaxed text-slate-500">
                Career match scores are based on
                self-reported skills and predefined
                skill weights. They do not guarantee
                job readiness, professional
                qualifications, or employment.
              </p>

              {/* ACTION BUTTONS */}

              <div className="mt-6 grid gap-3 sm:grid-cols-2">

                <a
                  href="/profile"
                  className="rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-5 py-3 text-center text-sm font-bold text-indigo-300 transition hover:bg-indigo-500/20"
                >
                  Edit My Career Profile
                </a>

                <a
                  href="/#skill-form"
                  className={
                    primaryButtonClassName
                  }
                >
                  Start New Analysis →
                </a>

              </div>

            </section>
          )}

          {/* FOOTER */}

          <footer className="mt-12 border-t border-white/10 pt-6 text-center">

            <p className="text-sm font-bold text-slate-300">
              SkillSync{" "}
              <span className="text-indigo-400">
                AI
              </span>
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Analyze your skills. Discover your
              career direction. Keep improving.
            </p>

            <p className="mt-3 text-xs text-slate-600">
              {careerRoles.length} Career Paths
              {" · "}
              {availableSkills.length} Skills
              {" · "}
              Weighted Skill Matching
            </p>

          </footer>

        </div>

      </section>

    </main>
  );
}