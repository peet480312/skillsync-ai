"use client";

import { useEffect, useMemo, useState } from "react";
import { careerRoles } from "@/data/careerRoles";
import {
  calculateWeightedMatch,
  getMatchStatus,
  getPriorityLabel,
} from "@/lib/matchSkills";

type JobMatchPreviewProps = {
  analysis: {
    selectedSkills: string[];
    targetRoleId: string;
  } | null;
};

type ActiveTab = "matches" | "gaps";

function getPriorityClassName(
  priority: "critical" | "important" | "supporting"
) {
  if (priority === "critical") {
    return "border-red-400/25 bg-red-400/10 text-red-300";
  }

  if (priority === "important") {
    return "border-amber-400/25 bg-amber-400/10 text-amber-300";
  }

  return "border-sky-400/25 bg-sky-400/10 text-sky-300";
}

export default function JobMatchPreview({
  analysis,
}: JobMatchPreviewProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("matches");

  useEffect(() => {
    setActiveTab("matches");
  }, [analysis]);

  const rankedMatches = useMemo(() => {
    if (!analysis) {
      return [];
    }

    return careerRoles
      .map((role) => ({
        role,
        result: calculateWeightedMatch(role, analysis.selectedSkills),
      }))
      .sort(
        (firstMatch, secondMatch) =>
          secondMatch.result.percentage - firstMatch.result.percentage
      );
  }, [analysis]);

  const targetRoleMatch = useMemo(() => {
    if (!analysis) {
      return null;
    }

    return rankedMatches.find(
      (match) => match.role.id === analysis.targetRoleId
    );
  }, [analysis, rankedMatches]);

  return (
    <section
      id="preview"
      className="relative overflow-hidden border-b border-white/10 bg-slate-950 px-5 py-20 md:px-8"
    >
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.24em] text-cyan-300">
            Weighted Career Results
          </span>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            Your Career Matches
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            Results are calculated from your selected skills and weighted role
            requirements.
          </p>
        </div>

        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-black/30 shadow-[0_30px_100px_rgba(15,23,42,0.7)] backdrop-blur-xl">
          <div className="flex border-b border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab("matches")}
              className={`flex-1 px-4 py-5 text-sm font-bold transition-colors sm:text-base ${
                activeTab === "matches"
                  ? "border-b-2 border-cyan-400 bg-cyan-400/10 text-cyan-300"
                  : "text-slate-500 hover:bg-white/[0.03] hover:text-slate-300"
              }`}
            >
              Career Matches
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("gaps")}
              className={`flex-1 px-4 py-5 text-sm font-bold transition-colors sm:text-base ${
                activeTab === "gaps"
                  ? "border-b-2 border-cyan-400 bg-cyan-400/10 text-cyan-300"
                  : "text-slate-500 hover:bg-white/[0.03] hover:text-slate-300"
              }`}
            >
              Skill Gaps
            </button>
          </div>

          {!analysis ? (
            <div className="px-6 py-16 text-center md:px-10">
              <div
                title="Weighted Score"
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-base font-black text-white shadow-[0_15px_35px_rgba(34,211,238,0.2)]"
              >
                Score
              </div>

              <h3 className="mt-6 text-2xl font-bold text-white">
                Start Your Skill Analysis
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                Select your skills and target role in the form above, then
                analyze to view your weighted match results.
              </p>

              <a
                href="#skill-form"
                className="mt-7 inline-flex items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-400/10 px-6 py-3 text-sm font-bold text-cyan-300 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-cyan-400/15"
              >
                Analyze Your Skills →
              </a>
            </div>
          ) : activeTab === "matches" ? (
            <div className="space-y-5 p-5 md:p-7">
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                Calculated from {analysis.selectedSkills.length} selected
                skills. Career matches are ranked from highest to lowest score.
              </div>

              {rankedMatches.map(({ role, result }, index) => (
                <article
                  key={role.id}
                  className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 transition-all duration-300 hover:border-cyan-400/30 md:p-6"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-sm font-black text-indigo-300">
                          {index + 1}
                        </span>

                        <h3 className="text-2xl font-bold text-white">
                          {role.title}
                        </h3>

                        {role.id === analysis.targetRoleId && (
                          <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-300">
                            Your Target Role
                          </span>
                        )}
                      </div>

                      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-500">
                        {role.description}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-left sm:text-right">
                      <p className="text-3xl font-black text-cyan-300">
                        {result.percentage}%
                      </p>

                      <p className="mt-1 text-xs font-semibold text-slate-400">
                        {getMatchStatus(result.percentage)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="h-3 overflow-hidden rounded-full bg-black/60">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 transition-all duration-700"
                        style={{ width: `${result.percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 grid gap-5 md:grid-cols-2">
                    <div>
                      <p className="text-sm font-bold text-emerald-300">
                        Matched Skills ({result.matchedSkills.length})
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {result.matchedSkills.length > 0 ? (
                          result.matchedSkills.map((skill) => (
                            <span
                              key={skill.name}
                              className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300"
                            >
                              ✓ {skill.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-slate-500">
                            No selected skills currently match this role.
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-bold text-red-300">
                        Missing Skills ({result.missingSkills.length})
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {result.missingSkills.length > 0 ? (
                          result.missingSkills.map((skill) => (
                            <span
                              key={skill.name}
                              className={`rounded-full border px-3 py-1 text-xs font-semibold ${getPriorityClassName(
                                skill.priority
                              )}`}
                            >
                              + {skill.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-emerald-300">
                            All required skills for this role are selected.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}

              <a
                href="#skill-form"
                className="block rounded-2xl border border-cyan-400/25 bg-cyan-400/10 px-5 py-4 text-center text-sm font-bold text-cyan-300 transition-all duration-300 hover:border-cyan-400/60 hover:bg-cyan-400/15"
              >
                Update My Skills & Analyze Again →
              </a>
            </div>
          ) : (
            <div className="p-5 md:p-7">
              {!targetRoleMatch ? (
                <div className="py-12 text-center text-slate-500">
                  The selected target role could not be found.
                </div>
              ) : (
                <>
                  <div className="rounded-3xl border border-indigo-400/20 bg-indigo-500/10 p-5 md:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-bold uppercase tracking-[0.16em] text-indigo-300">
                          Your Target Role
                        </p>

                        <h3 className="mt-2 text-2xl font-bold text-white">
                          {targetRoleMatch.role.title}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          The skills below are missing from your selected
                          profile for this target role.
                        </p>
                      </div>

                      <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-left sm:text-right">
                        <p className="text-3xl font-black text-cyan-300">
                          {targetRoleMatch.result.percentage}%
                        </p>

                        <p className="mt-1 text-xs font-semibold text-slate-400">
                          Current Match Score
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <h4 className="text-lg font-bold text-white">
                      Missing Skills to Prioritize
                    </h4>

                    {targetRoleMatch.result.missingSkills.length > 0 ? (
                      <div className="mt-4 grid gap-3">
                        {[...targetRoleMatch.result.missingSkills]
                          .sort(
                            (firstSkill, secondSkill) =>
                              secondSkill.weight - firstSkill.weight
                          )
                          .map((skill) => (
                            <div
                              key={skill.name}
                              className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div>
                                <p className="font-bold text-white">
                                  {skill.name}
                                </p>

                                <p className="mt-1 text-sm text-slate-500">
                                  Add this skill and analyze again to include{" "}
                                  {skill.weight} weighted points in your score.
                                </p>
                              </div>

                              <span
                                className={`w-fit rounded-full border px-3 py-1 text-xs font-bold ${getPriorityClassName(
                                  skill.priority
                                )}`}
                              >
                                {getPriorityLabel(skill.priority)}
                              </span>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-5 text-sm leading-relaxed text-emerald-300">
                        Great! You selected all skills currently required for{" "}
                        {targetRoleMatch.role.title}.
                      </div>
                    )}
                  </div>

                  <a
                    href="#skill-form"
                    className="mt-6 block rounded-2xl border border-cyan-400/25 bg-cyan-400/10 px-5 py-4 text-center text-sm font-bold text-cyan-300 transition-all duration-300 hover:border-cyan-400/60 hover:bg-cyan-400/15"
                  >
                    Add Skills & Analyze Again →
                  </a>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}