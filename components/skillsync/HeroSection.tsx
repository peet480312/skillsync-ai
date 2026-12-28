import { careerRoles, availableSkills } from "@/data/careerRoles";
import {
  calculateWeightedMatch,
  getMatchStatus,
} from "@/lib/matchSkills";

type HeroSectionProps = {
  analysis: {
    selectedSkills: string[];
    targetRoleId: string;
  } | null;
};

// Automatically update statistics from careerRoles.ts
const projectStats = [
  {
    value: careerRoles.length.toString(),
    label: "Career Paths",
  },
  {
    value: availableSkills.length.toString(),
    label: "Skill Tags",
  },
  {
    value: "Weighted",
    label: "Match Scoring",
  },
];

export default function HeroSection({ analysis }: HeroSectionProps) {
  const rankedMatches = analysis
    ? careerRoles
        .map((role) => ({
          role,
          result: calculateWeightedMatch(role, analysis.selectedSkills),
        }))
        .sort(
          (firstMatch, secondMatch) =>
            secondMatch.result.percentage - firstMatch.result.percentage
        )
    : [];

  const targetRole = analysis
    ? careerRoles.find((role) => role.id === analysis.targetRoleId)
    : null;

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(79,70,229,0.25),transparent_35%),radial-gradient(circle_at_70%_40%,rgba(6,182,212,0.16),transparent_30%)]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-10 pt-24 md:px-8 lg:grid-cols-2 lg:pb-16 lg:pt-28">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-300">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            Portfolio Project for Computer Engineering & AI
          </div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Weighted Skill Matching
          </div>

          <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-6xl xl:text-7xl">
            Discover Your{" "}
            <span className="bg-linear-to-r from-indigo-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Career Matches
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            Compare your selected skills with role requirements, view weighted
            match scores, and discover which skills you should improve next.
          </p>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row">
            <a
              href="#skill-form"
              className="rounded-2xl bg-linear-to-r from-indigo-500 to-blue-500 px-7 py-4 text-center text-base font-bold text-white shadow-[0_18px_45px_rgba(99,102,241,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(99,102,241,0.5)]"
            >
              {analysis ? "Update My Skills" : "Start Skill Analysis →"}
            </a>

            {analysis && (
              <a
                href="#preview"
                className="rounded-2xl border border-white/10 bg-black/60 px-7 py-4 text-center text-base font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/50 hover:bg-cyan-400/10"
              >
                View My Results
              </a>
            )}
          </div>

          {/* Dynamic Project Statistics */}
          <div className="mt-7 grid max-w-xl grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3 sm:gap-5">
            {projectStats.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-black text-white md:text-4xl">
                  {stat.value}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -left-4 -top-5 z-10 rounded-2xl border border-emerald-400/20 bg-slate-950/90 px-5 py-4 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl md:-left-6 md:-top-6">
            <p className="flex items-center gap-2 text-sm font-bold text-white">
              <span className="text-emerald-400">+</span>
              {analysis
                ? `${rankedMatches.length} Career Matches`
                : "Select Skills to Begin"}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/75 p-5 shadow-[0_30px_100px_rgba(15,23,42,0.8)] backdrop-blur-xl md:p-6">
            <div className="mb-6 flex items-center gap-4">
              <div
                title="Weighted Match Score"
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-cyan-400 text-sm font-black text-white"
              >
                Score
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">
                  SkillSync Match
                </h3>

                <p className="text-sm text-slate-500">
                  {analysis
                    ? `Results based on your selected skills${
                        targetRole ? ` · Target: ${targetRole.title}` : ""
                      }`
                    : "Select skills to calculate your match results"}
                </p>
              </div>
            </div>

            {!analysis ? (
              <div className="rounded-2xl border border-white/10 bg-white/3 p-6 text-center">
                <h4 className="text-xl font-bold text-white">
                  Your Match Results Will Appear Here
                </h4>

                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                  Select your skills and target role below, then analyze to view
                  your weighted match score.
                </p>

                <a
                  href="#skill-form"
                  className="mt-5 inline-flex rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-5 py-3 text-sm font-bold text-cyan-300 transition hover:border-cyan-400/50 hover:bg-cyan-400/15"
                >
                  Go to Skill Analysis →
                </a>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {rankedMatches.slice(0, 2).map(({ role, result }, index) => (
                    <a
                      key={role.id}
                      href="#preview"
                      className="block rounded-2xl border border-white/10 bg-white/3 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-cyan-400/5 md:p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-500/15 text-xs font-black text-indigo-300">
                              {index + 1}
                            </span>

                            <h4 className="text-lg font-bold text-white">
                              {role.title}
                            </h4>

                            {role.id === analysis.targetRoleId && (
                              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 text-[10px] font-bold text-cyan-300">
                                Target Role
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-sm text-slate-500">
                            {result.matchedSkills.length > 0
                              ? `Matched: ${result.matchedSkills
                                  .slice(0, 3)
                                  .map((skill) => skill.name)
                                  .join(", ")}`
                              : "No matching skills selected yet"}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-2xl font-black text-cyan-300">
                            {result.percentage}%
                          </p>

                          <p className="text-xs text-slate-500">
                            {getMatchStatus(result.percentage)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-900">
                        <div
                          className="h-full rounded-full bg-linear-to-r from-indigo-400 to-cyan-400"
                          style={{ width: `${result.percentage}%` }}
                        />
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {result.missingSkills.slice(0, 3).map((skill) => (
                          <span
                            key={skill.name}
                            className="rounded-full bg-red-400/10 px-3 py-1 text-xs font-medium text-red-300"
                          >
                            + {skill.name}
                          </span>
                        ))}
                      </div>
                    </a>
                  ))}
                </div>

                <a
                  href="#preview"
                  className="mt-4 block rounded-2xl border border-cyan-400/20 bg-cyan-400/5 px-5 py-3 text-center text-sm font-semibold text-cyan-300 transition-all duration-300 hover:border-cyan-400/40 hover:bg-cyan-400/10"
                >
                  View Full Career Results →
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}