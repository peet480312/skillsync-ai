"use client";

import { useMemo, useState } from "react";

import {
  careerRoles,
  type SkillPriority,
} from "@/data/careerRoles";

import {
  categoryOptions,
  getCareerCategoryId,
  getCareerCategoryLabel,
} from "@/data/careerCategories";

import {
  calculateWeightedMatch,
  getMatchStatus,
  getPriorityLabel,
} from "@/lib/matchSkills";

// ==========================================
// TYPES
// ==========================================

type Analysis = {
  selectedSkills: string[];
  targetRoleId: string;
};

type JobMatchPreviewProps = {
  analysis: Analysis | null;
};

type ActiveTab = "matches" | "gaps";

// ==========================================
// MATCH LEVEL OPTIONS
// ==========================================

const matchLevelOptions = [
  { id: "all", label: "All Match Levels" },
  { id: "strong", label: "Strong Match (85-100%)" },
  { id: "good", label: "Good Match (60-84%)" },
  { id: "developing", label: "Developing Match (40-59%)" },
  { id: "low", label: "More Skills Needed (0-39%)" },
];

const INITIAL_RESULT_LIMIT = 6;

// ==========================================
// MATCH LEVEL HELPERS
// ==========================================

function matchesScoreFilter(
  percentage: number,
  filter: string
) {
  switch (filter) {
    case "strong":
      return percentage >= 85;

    case "good":
      return percentage >= 60 && percentage < 85;

    case "developing":
      return percentage >= 40 && percentage < 60;

    case "low":
      return percentage < 40;

    default:
      return true;
  }
}

// ==========================================
// STYLE HELPERS
// ==========================================

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-400/60";

const filterButtonClassName =
  "rounded-xl border border-white/10 bg-white/3 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-300";

const actionButtonClassName =
  "block rounded-2xl border border-cyan-400/25 bg-cyan-400/10 px-5 py-4 text-center text-sm font-bold text-cyan-300 transition-all duration-300 hover:border-cyan-400/60 hover:bg-cyan-400/15";

function getPriorityClassName(priority: SkillPriority) {
  if (priority === "critical") {
    return "border-red-400/25 bg-red-400/10 text-red-300";
  }

  if (priority === "important") {
    return "border-amber-400/25 bg-amber-400/10 text-amber-300";
  }

  return "border-sky-400/25 bg-sky-400/10 text-sky-300";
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

function getProgressClassName(percentage: number) {
  if (percentage >= 85) {
    return "from-emerald-500 to-cyan-400";
  }

  if (percentage >= 60) {
    return "from-indigo-500 via-blue-500 to-cyan-400";
  }

  if (percentage >= 40) {
    return "from-amber-500 to-yellow-300";
  }

  return "from-red-500 to-orange-400";
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function JobMatchPreview({
  analysis,
}: JobMatchPreviewProps) {
  // Reset filters and tabs when analysis data changes.

  const analysisKey = analysis
    ? JSON.stringify([
        analysis.targetRoleId,
        [...analysis.selectedSkills].sort(),
      ])
    : "no-analysis";

  return (
    <CareerResults
      key={analysisKey}
      analysis={analysis}
    />
  );
}

// ==========================================
// CAREER RESULTS COMPONENT
// ==========================================

function CareerResults({
  analysis,
}: JobMatchPreviewProps) {
  const [activeTab, setActiveTab] =
    useState<ActiveTab>("matches");

  const [careerSearch, setCareerSearch] =
    useState("");

  const [careerCategory, setCareerCategory] =
    useState("all");

  const [matchLevel, setMatchLevel] =
    useState("all");

  const [resultLimit, setResultLimit] = useState(
    INITIAL_RESULT_LIMIT
  );

  // ==========================================
  // CALCULATE AND RANK MATCHES
  // ==========================================

  const rankedMatches = useMemo(() => {
    if (!analysis) {
      return [];
    }

    const sortedMatches = careerRoles
      .map((role) => ({
        role,
        result: calculateWeightedMatch(
          role,
          analysis.selectedSkills
        ),
      }))
      .sort(
        (firstMatch, secondMatch) =>
          secondMatch.result.percentage -
          firstMatch.result.percentage
      );

    let currentRank = 1;

    return sortedMatches.map((match, index) => {
      if (
        index > 0 &&
        match.result.percentage !==
          sortedMatches[index - 1].result.percentage
      ) {
        currentRank = index + 1;
      }

      return {
        ...match,
        rank: currentRank,
      };
    });
  }, [analysis]);

  // ==========================================
  // TARGET ROLE
  // ==========================================

  const targetRoleMatch = useMemo(() => {
    if (!analysis) {
      return null;
    }

    return (
      rankedMatches.find(
        (match) =>
          match.role.id === analysis.targetRoleId
      ) ?? null
    );
  }, [analysis, rankedMatches]);

  // ==========================================
  // DYNAMIC STATISTICS
  // ==========================================

  const highestScore =
    rankedMatches[0]?.result.percentage ?? 0;

  const strongMatches = rankedMatches.filter(
    (match) => match.result.percentage >= 85
  ).length;

  const totalCareers = rankedMatches.length;

  const targetMatchScore =
    targetRoleMatch?.result.percentage;

  const statistics = [
    {
      label: "Careers Analyzed",
      value: totalCareers.toString(),
      color: "text-indigo-300",
    },
    {
      label: "Highest Score",
      value: `${highestScore}%`,
      color: "text-cyan-300",
    },
    {
      label: "Strong Matches",
      value: strongMatches.toString(),
      color: "text-emerald-300",
    },
    {
      label: "Target Match",
      value:
        targetMatchScore !== undefined
          ? `${targetMatchScore}%`
          : "—",
      color: "text-amber-300",
    },
  ];

  // ==========================================
  // FILTER CAREER RESULTS
  // ==========================================

  const filteredMatches = useMemo(() => {
    const query =
      careerSearch.trim().toLowerCase();

    return rankedMatches.filter(
      ({ role, result }) => {
        const matchesSearch =
          role.title.toLowerCase().includes(query) ||
          role.description.toLowerCase().includes(query) ||
          getCareerCategoryLabel(role.id)
            .toLowerCase()
            .includes(query);

        const matchesCategory =
          careerCategory === "all" ||
          getCareerCategoryId(role.id) ===
            careerCategory;

        const matchesLevel = matchesScoreFilter(
          result.percentage,
          matchLevel
        );

        return (
          matchesSearch &&
          matchesCategory &&
          matchesLevel
        );
      }
    );
  }, [
    rankedMatches,
    careerSearch,
    careerCategory,
    matchLevel,
  ]);

  const visibleMatches = filteredMatches.slice(
    0,
    resultLimit
  );

  const hasActiveFilters =
    careerSearch.trim() !== "" ||
    careerCategory !== "all" ||
    matchLevel !== "all";

  // ==========================================
  // FILTER ACTIONS
  // ==========================================

  function clearFilters() {
    setCareerSearch("");
    setCareerCategory("all");
    setMatchLevel("all");
    setResultLimit(INITIAL_RESULT_LIMIT);
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <section
      id="preview"
      className="relative overflow-hidden border-b border-white/10 bg-slate-950 px-5 py-20 md:px-8"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(79,70,229,0.12),transparent_35%),radial-gradient(circle_at_80%_70%,rgba(6,182,212,0.08),transparent_30%)]" />

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* SECTION HEADER */}

        <div className="mx-auto mb-12 max-w-3xl text-center">

          <span className="text-sm font-bold uppercase tracking-[0.24em] text-cyan-300">
            Weighted Career Results
          </span>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            Your Career Matches
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            Results are calculated from your selected
            skills and weighted role requirements.
            Discover which career paths best match your
            current skills.
          </p>

        </div>

        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-black/30 shadow-[0_30px_100px_rgba(15,23,42,0.7)] backdrop-blur-xl">

          {/* NAVIGATION TABS */}

          <div className="flex border-b border-white/10">

            <button
              type="button"
              onClick={() => setActiveTab("matches")}
              aria-pressed={activeTab === "matches"}
              className={`flex-1 px-4 py-5 text-sm font-bold transition-colors sm:text-base ${
                activeTab === "matches"
                  ? "border-b-2 border-cyan-400 bg-cyan-400/10 text-cyan-300"
                  : "text-slate-500 hover:bg-white/3 hover:text-slate-300"
              }`}
            >
              Career Matches
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("gaps")}
              aria-pressed={activeTab === "gaps"}
              className={`flex-1 px-4 py-5 text-sm font-bold transition-colors sm:text-base ${
                activeTab === "gaps"
                  ? "border-b-2 border-cyan-400 bg-cyan-400/10 text-cyan-300"
                  : "text-slate-500 hover:bg-white/3 hover:text-slate-300"
              }`}
            >
              Skill Gaps
            </button>

          </div>

          {/* EMPTY ANALYSIS STATE */}

          {!analysis ? (
            <div className="px-6 py-16 text-center md:px-10">

              <div
                title="Weighted Score"
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-cyan-400 text-base font-black text-white shadow-[0_15px_35px_rgba(34,211,238,0.2)]"
              >
                Score
              </div>

              <h3 className="mt-6 text-2xl font-bold text-white">
                Start Your Skill Analysis
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                Select your skills and target role in the
                form above, then analyze to view your
                weighted match results.
              </p>

              <a
                href="#skill-form"
                className="mt-7 inline-flex items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-400/10 px-6 py-3 text-sm font-bold text-cyan-300 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-cyan-400/15"
              >
                Analyze Your Skills →
              </a>

            </div>
          ) : activeTab === "matches" ? (

            /* ========================================== */
            /* CAREER MATCHES TAB                         */
            /* ========================================== */

            <div className="space-y-5 p-5 md:p-7">

              {/* ANALYSIS INFORMATION */}

              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm leading-relaxed text-emerald-300">

                Calculated from{" "}

                <strong>
                  {analysis.selectedSkills.length}
                </strong>{" "}

                selected skills across{" "}

                <strong>
                  {totalCareers}
                </strong>{" "}

                career paths. Results are ranked from
                highest to lowest score.

              </div>

              {/* ANALYSIS STATISTICS */}

              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">

                {statistics.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-white/3 p-4 text-center"
                  >

                    <p
                      className={`text-2xl font-black sm:text-3xl ${stat.color}`}
                    >
                      {stat.value}
                    </p>

                    <p className="mt-2 text-xs font-semibold text-slate-400">
                      {stat.label}
                    </p>

                  </div>
                ))}

              </div>

              {/* BEST MATCH OVERVIEW */}

              {rankedMatches.length > 0 &&
                highestScore > 0 && (
                  <div className="rounded-3xl border border-emerald-400/25 bg-linear-to-r from-emerald-400/10 to-cyan-400/4 p-5 md:p-6">

                    <div className="flex flex-wrap items-center justify-between gap-4">

                      <div>

                        <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
                          Top Career Match
                        </span>

                        <h3 className="mt-4 text-2xl font-black text-white">
                          {rankedMatches[0].role.title}
                        </h3>

                        <p className="mt-2 text-sm text-slate-400">
                          {getCareerCategoryLabel(
                            rankedMatches[0].role.id
                          )}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-slate-400">
                          {rankedMatches[0].role.description}
                        </p>

                        {rankedMatches.filter(
                          (match) =>
                            match.result.percentage ===
                            highestScore
                        ).length > 1 && (
                          <p className="mt-3 text-xs text-emerald-300">
                            Multiple careers share this
                            highest score.
                          </p>
                        )}

                      </div>

                      <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-5 py-4 text-center">

                        <p className="text-4xl font-black text-emerald-300">
                          {highestScore}%
                        </p>

                        <p className="mt-1 text-xs font-semibold text-slate-400">
                          {getMatchStatus(highestScore)}
                        </p>

                      </div>

                    </div>
                  </div>
                )}

              {/* TARGET ROLE OVERVIEW */}

              {targetRoleMatch && (
                <div className="rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-4">

                  <div className="flex flex-wrap items-center justify-between gap-4">

                    <div>

                      <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                        Your Target Role
                      </p>

                      <p className="mt-2 text-lg font-bold text-white">
                        {targetRoleMatch.role.title}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Overall Rank #
                        {targetRoleMatch.rank}
                        {" · "}
                        {targetRoleMatch.result.percentage}%
                        Match
                      </p>

                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveTab("gaps")
                      }
                      className="rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-4 py-3 text-xs font-bold text-indigo-300 transition hover:border-indigo-400/60 hover:bg-indigo-500/20"
                    >
                      View Skill Gaps →
                    </button>

                  </div>
                </div>
              )}

              {/* ========================================== */}
              {/* SEARCH AND FILTERS                         */}
              {/* ========================================== */}

              <div className="rounded-2xl border border-white/10 bg-white/2 p-4 md:p-5">

                <h3 className="text-lg font-bold text-white">
                  Explore Career Results
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Search and filter your career matches.
                </p>

                <div className="mt-5 grid gap-3 md:grid-cols-3">

                  {/* CAREER SEARCH */}

                  <div>

                    <label
                      htmlFor="preview-career-search"
                      className="mb-2 block text-xs font-semibold text-slate-400"
                    >
                      Search Careers
                    </label>

                    <input
                      id="preview-career-search"
                      type="search"
                      value={careerSearch}
                      placeholder="Frontend, AI, Data..."
                      onChange={(event) => {
                        setCareerSearch(
                          event.target.value
                        );

                        setResultLimit(
                          INITIAL_RESULT_LIMIT
                        );
                      }}
                      className={inputClassName}
                    />

                  </div>

                  {/* CATEGORY FILTER */}

                  <div>

                    <label
                      htmlFor="preview-career-category"
                      className="mb-2 block text-xs font-semibold text-slate-400"
                    >
                      Career Category
                    </label>

                    <select
                      id="preview-career-category"
                      value={careerCategory}
                      onChange={(event) => {
                        setCareerCategory(
                          event.target.value
                        );

                        setResultLimit(
                          INITIAL_RESULT_LIMIT
                        );
                      }}
                      className={inputClassName}
                    >

                      {categoryOptions.map(
                        (category) => (
                          <option
                            key={category.id}
                            value={category.id}
                            className="bg-slate-950 text-white"
                          >
                            {category.label}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                  {/* MATCH LEVEL FILTER */}

                  <div>

                    <label
                      htmlFor="preview-match-level"
                      className="mb-2 block text-xs font-semibold text-slate-400"
                    >
                      Match Level
                    </label>

                    <select
                      id="preview-match-level"
                      value={matchLevel}
                      onChange={(event) => {
                        setMatchLevel(
                          event.target.value
                        );

                        setResultLimit(
                          INITIAL_RESULT_LIMIT
                        );
                      }}
                      className={inputClassName}
                    >

                      {matchLevelOptions.map(
                        (option) => (
                          <option
                            key={option.id}
                            value={option.id}
                            className="bg-slate-950 text-white"
                          >
                            {option.label}
                          </option>
                        )
                      )}

                    </select>

                  </div>

                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

                  <p
                    aria-live="polite"
                    className="text-xs text-slate-400"
                  >
                    Showing {visibleMatches.length} of{" "}
                    {filteredMatches.length} matching
                    results · {totalCareers} total careers
                  </p>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-xs font-bold text-cyan-300 transition hover:text-cyan-200"
                    >
                      Clear Filters
                    </button>
                  )}

                </div>

              </div>

              {/* ========================================== */}
              {/* CAREER RESULTS                             */}
              {/* ========================================== */}

              {visibleMatches.length > 0 ? (
                visibleMatches.map(
                  ({ role, result, rank }) => {
                    const isBestMatch =
                      result.percentage === highestScore &&
                      highestScore > 0;

                    const isTargetRole =
                      role.id === analysis.targetRoleId;

                    return (
                      <article
                        key={role.id}
                        className={`rounded-3xl border bg-slate-950/70 p-5 transition-all duration-300 md:p-6 ${
                          isBestMatch
                            ? "border-emerald-400/25 hover:border-emerald-400/50"
                            : isTargetRole
                              ? "border-indigo-400/30 hover:border-indigo-400/50"
                              : "border-white/10 hover:border-cyan-400/30"
                        }`}
                      >

                        {/* CAREER HEADER */}

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

                          <div className="min-w-0">

                            <div className="flex flex-wrap items-center gap-3">

                              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-sm font-black text-indigo-300">
                                #{rank}
                              </span>

                              <h3 className="text-xl font-bold text-white sm:text-2xl">
                                {role.title}
                              </h3>

                              {isBestMatch && (
                                <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
                                  Best Match
                                </span>
                              )}

                              {isTargetRole && (
                                <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-300">
                                  Your Target Role
                                </span>
                              )}

                            </div>

                            <p className="mt-3 text-xs font-semibold text-indigo-300">
                              {getCareerCategoryLabel(
                                role.id
                              )}
                            </p>

                            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
                              {role.description}
                            </p>

                            <p className="mt-3 text-xs text-slate-500">
                              {result.matchedSkills.length}{" "}
                              of {role.requiredSkills.length}{" "}
                              required skills matched
                              {" · "}
                              {result.matchedWeight} of{" "}
                              {result.totalWeight} points
                            </p>

                          </div>

                          <div
                            className={`shrink-0 rounded-2xl border px-4 py-3 text-left sm:text-right ${getScoreClassName(
                              result.percentage
                            )}`}
                          >

                            <p className="text-3xl font-black">
                              {result.percentage}%
                            </p>

                            <p className="mt-1 text-xs font-semibold">
                              {getMatchStatus(
                                result.percentage
                              )}
                            </p>

                          </div>

                        </div>

                        {/* SCORE PROGRESS BAR */}

                        <div className="mt-5">

                          <div className="mb-2 flex items-center justify-between">

                            <p className="text-xs font-semibold text-slate-400">
                              Weighted Match Score
                            </p>

                            <p className="text-xs font-bold text-white">
                              {result.percentage}%
                            </p>

                          </div>

                          <div
                            role="progressbar"
                            aria-label={`${role.title} match score`}
                            aria-valuenow={
                              result.percentage
                            }
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="h-3 overflow-hidden rounded-full bg-black/60"
                          >

                            <div
                              className={`h-full rounded-full bg-linear-to-r transition-all duration-700 ${getProgressClassName(
                                result.percentage
                              )}`}
                              style={{
                                width: `${result.percentage}%`,
                              }}
                            />

                          </div>

                        </div>

                        {/* MATCHED AND MISSING SKILLS */}

                        <div className="mt-6 grid gap-5 md:grid-cols-2">

                          {/* MATCHED SKILLS */}

                          <div>

                            <p className="text-sm font-bold text-emerald-300">
                              Matched Skills (
                              {result.matchedSkills.length})
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">

                              {result.matchedSkills.length >
                              0 ? (
                                result.matchedSkills.map(
                                  (skill) => (
                                    <span
                                      key={skill.name}
                                      className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300"
                                    >
                                      ✓ {skill.name}
                                      {" · "}
                                      {skill.weight} pts
                                    </span>
                                  )
                                )
                              ) : (
                                <span className="text-sm text-slate-500">
                                  No selected skills
                                  currently match this role.
                                </span>
                              )}

                            </div>

                          </div>

                          {/* MISSING SKILLS */}

                          <div>

                            <p className="text-sm font-bold text-red-300">
                              Missing Skills (
                              {result.missingSkills.length})
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">

                              {result.missingSkills.length >
                              0 ? (
                                [...result.missingSkills]
                                  .sort(
                                    (
                                      firstSkill,
                                      secondSkill
                                    ) =>
                                      secondSkill.weight -
                                      firstSkill.weight
                                  )
                                  .map((skill) => (
                                    <span
                                      key={skill.name}
                                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getPriorityClassName(
                                        skill.priority
                                      )}`}
                                    >
                                      + {skill.name}
                                      {" · "}
                                      {skill.weight} pts
                                    </span>
                                  ))
                              ) : (
                                <span className="text-sm text-emerald-300">
                                  All required skills for
                                  this role are selected.
                                </span>
                              )}

                            </div>

                          </div>

                        </div>

                        {/* TARGET ROLE ACTION */}

                        {isTargetRole && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveTab("gaps")
                            }
                            className="mt-5 w-full rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-center text-xs font-bold text-indigo-300 transition hover:border-indigo-400/50 hover:bg-indigo-500/15"
                          >
                            View Target Role Skill Gaps →
                          </button>
                        )}

                      </article>
                    );
                  }
                )
              ) : (

                /* NO SEARCH RESULTS */

                <div className="rounded-3xl border border-white/10 bg-slate-950/50 px-5 py-12 text-center">

                  <h3 className="text-xl font-bold text-white">
                    No Career Results Found
                  </h3>

                  <p className="mt-3 text-sm text-slate-500">
                    Try another keyword, career category,
                    or match level.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className={`mt-5 ${filterButtonClassName}`}
                  >
                    Reset Filters
                  </button>

                </div>
              )}

              {/* SHOW MORE / SHOW LESS */}

              <div className="flex flex-wrap justify-center gap-3">

                {resultLimit < filteredMatches.length && (
                  <button
                    type="button"
                    onClick={() =>
                      setResultLimit(
                        (currentLimit) =>
                          currentLimit +
                          INITIAL_RESULT_LIMIT
                      )
                    }
                    className={filterButtonClassName}
                  >
                    Show More Results
                    {" "}
                    (
                    {filteredMatches.length -
                      visibleMatches.length}
                    {" "}remaining)
                  </button>
                )}

                {resultLimit > INITIAL_RESULT_LIMIT && (
                  <button
                    type="button"
                    onClick={() =>
                      setResultLimit(
                        INITIAL_RESULT_LIMIT
                      )
                    }
                    className={filterButtonClassName}
                  >
                    Show Less
                  </button>
                )}

              </div>

              {/* SCORE DISCLAIMER */}

              <div className="rounded-xl border border-white/10 bg-white/2 px-4 py-3">

                <p className="text-xs leading-relaxed text-slate-500">
                  Career match scores are based on
                  self-reported skills and predefined
                  skill weights. They are not a guarantee
                  of job readiness, professional
                  qualifications, or employment.
                </p>

              </div>

              {/* UPDATE SKILLS BUTTON */}

              <a
                href="#skill-form"
                className={actionButtonClassName}
              >
                Update My Skills & Analyze Again →
              </a>

            </div>

          ) : (

            /* ========================================== */
            /* SKILL GAPS TAB                             */
            /* ========================================== */

            <div className="p-5 md:p-7">

              {!targetRoleMatch ? (
                <div className="py-12 text-center">

                  <p className="text-slate-500">
                    The selected target role could not
                    be found.
                  </p>

                  <a
                    href="#skill-form"
                    className={`mt-5 ${actionButtonClassName}`}
                  >
                    Choose a Target Role →
                  </a>

                </div>
              ) : (
                <>

                  {/* TARGET ROLE HEADER */}

                  <div className="rounded-3xl border border-indigo-400/20 bg-indigo-500/10 p-5 md:p-6">

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                      <div>

                        <p className="text-sm font-bold uppercase tracking-[0.16em] text-indigo-300">
                          Your Target Role
                        </p>

                        <h3 className="mt-2 text-2xl font-bold text-white">
                          {targetRoleMatch.role.title}
                        </h3>

                        <p className="mt-2 text-xs font-semibold text-indigo-300">
                          {getCareerCategoryLabel(
                            targetRoleMatch.role.id
                          )}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-slate-400">
                          Discover which skills you should
                          develop to improve your match
                          with this career.
                        </p>

                      </div>

                      <div
                        className={`rounded-2xl border px-4 py-3 text-left sm:text-right ${getScoreClassName(
                          targetRoleMatch.result.percentage
                        )}`}
                      >

                        <p className="text-3xl font-black">
                          {targetRoleMatch.result.percentage}%
                        </p>

                        <p className="mt-1 text-xs font-semibold">
                          Current Match Score
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* SKILL GAP STATISTICS */}

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

                    <div className="rounded-2xl border border-white/10 bg-white/3 p-4 text-center">

                      <p className="text-2xl font-black text-white">
                        {
                          targetRoleMatch.role
                            .requiredSkills.length
                        }
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        Required Skills
                      </p>

                    </div>

                    <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/5 p-4 text-center">

                      <p className="text-2xl font-black text-emerald-300">
                        {
                          targetRoleMatch.result
                            .matchedSkills.length
                        }
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        Matched Skills
                      </p>

                    </div>

                    <div className="rounded-2xl border border-red-400/15 bg-red-400/5 p-4 text-center">

                      <p className="text-2xl font-black text-red-300">
                        {
                          targetRoleMatch.result
                            .missingSkills.length
                        }
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        Missing Skills
                      </p>

                    </div>

                    <div className="rounded-2xl border border-amber-400/15 bg-amber-400/5 p-4 text-center">

                      <p className="text-2xl font-black text-amber-300">
                        {targetRoleMatch.result.totalWeight -
                          targetRoleMatch.result.matchedWeight}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        Remaining Points
                      </p>

                    </div>

                  </div>

                  {/* MISSING SKILLS PRIORITY */}

                  <div className="mt-7">

                    <h4 className="text-lg font-bold text-white">
                      Missing Skills to Prioritize
                    </h4>

                    <p className="mt-2 text-sm text-slate-500">
                      Skills are ranked by their weighted
                      contribution to your target role.
                    </p>

                    {targetRoleMatch.result.missingSkills
                      .length > 0 ? (
                      <div className="mt-4 grid gap-3">

                        {[
                          ...targetRoleMatch.result
                            .missingSkills,
                        ]
                          .sort(
                            (
                              firstSkill,
                              secondSkill
                            ) =>
                              secondSkill.weight -
                              firstSkill.weight
                          )
                          .map((skill, index) => (
                            <div
                              key={skill.name}
                              className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4 sm:flex-row sm:items-center sm:justify-between"
                            >

                              <div className="flex items-start gap-3">

                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-xs font-black text-indigo-300">
                                  {index + 1}
                                </span>

                                <div>

                                  <p className="font-bold text-white">
                                    {skill.name}
                                  </p>

                                  <p className="mt-1 text-sm leading-relaxed text-slate-400">
                                    Develop this skill and
                                    include it in your
                                    profile once acquired.
                                  </p>

                                  <p className="mt-2 text-xs font-bold text-cyan-300">
                                    +{skill.weight} weighted
                                    points
                                  </p>

                                </div>

                              </div>

                              <span
                                className={`w-fit shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${getPriorityClassName(
                                  skill.priority
                                )}`}
                              >
                                {getPriorityLabel(
                                  skill.priority
                                )}
                              </span>

                            </div>
                          ))}

                      </div>
                    ) : (
                      <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-5 text-sm leading-relaxed text-emerald-300">
                        Great! You selected all skills
                        currently required for{" "}
                        {targetRoleMatch.role.title}.
                        Continue improving your practical
                        experience, portfolio, and
                        interview preparation.
                      </div>
                    )}

                  </div>

                  {/* MATCHED SKILLS SUMMARY */}

                  <div className="mt-7 rounded-2xl border border-emerald-400/15 bg-emerald-400/5 p-5">

                    <h4 className="text-sm font-bold text-emerald-300">
                      Your Current Matching Skills
                    </h4>

                    <div className="mt-4 flex flex-wrap gap-2">

                      {targetRoleMatch.result.matchedSkills
                        .length > 0 ? (
                        targetRoleMatch.result.matchedSkills.map(
                          (skill) => (
                            <span
                              key={skill.name}
                              className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300"
                            >
                              ✓ {skill.name}
                              {" · "}
                              {skill.weight} pts
                            </span>
                          )
                        )
                      ) : (
                        <p className="text-sm text-slate-500">
                          No matching skills selected
                          for this role yet.
                        </p>
                      )}

                    </div>

                  </div>

                  {/* ACTION BUTTONS */}

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">

                    <button
                      type="button"
                      onClick={() =>
                        setActiveTab("matches")
                      }
                      className={filterButtonClassName}
                    >
                      ← View All Career Matches
                    </button>

                    <a
                      href="#skill-form"
                      className={actionButtonClassName}
                    >
                      Update Skills & Analyze Again →
                    </a>

                  </div>

                </>
              )}

            </div>
          )}

        </div>
      </div>
    </section>
  );
}