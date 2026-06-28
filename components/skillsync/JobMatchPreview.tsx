"use client";

import { useState } from "react";

type ActiveTab = "matches" | "gaps";

export default function JobMatchPreview() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("matches");

  const jobMatches = [
    {
      title: "AI Engineer",
      company: "TechCorp Inc.",
      location: "Bangkok, Thailand",
      match: 86,
      skills: ["Python", "TensorFlow", "Machine Learning"],
      salary: "80K - 120K THB",
    },
    {
      title: "Frontend Developer",
      company: "DigitalHub",
      location: "Remote",
      match: 74,
      skills: ["React", "TypeScript", "Tailwind CSS"],
      salary: "60K - 90K THB",
    },
    {
      title: "Data Analyst",
      company: "DataDriven Co.",
      location: "Chiang Mai, Thailand",
      match: 68,
      skills: ["SQL", "Python", "Data Visualization"],
      salary: "50K - 75K THB",
    },
  ];

  const skillGaps = [
    {
      skill: "Docker",
      importance: "High",
      courses: 3,
      description: "Useful for deploying apps and running projects in containers.",
    },
    {
      skill: "SQL Optimization",
      importance: "Medium",
      courses: 2,
      description: "Helps improve database performance and query efficiency.",
    },
    {
      skill: "Model Deployment",
      importance: "High",
      courses: 4,
      description: "Required for turning machine learning models into real services.",
    },
    {
      skill: "System Design",
      importance: "Medium",
      courses: 2,
      description: "Important for building scalable software and backend systems.",
    },
  ];

  return (
    <section
      id="preview"
      className="relative overflow-hidden border-b border-white/10 bg-slate-950 px-5 py-20 md:px-8"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(99,102,241,0.16),transparent_32%),radial-gradient(circle_at_20%_80%,rgba(6,182,212,0.1),transparent_28%)]" />

      {/* Decorative Glow */}
      <div className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/10 blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.24em] text-indigo-400">
            Preview
          </span>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            Job Matching Preview
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            A sample dashboard showing how SkillSync AI calculates job matches,
            highlights missing skills, and recommends what to improve next.
          </p>
        </div>

        {/* Preview Card */}
        <div className="mx-auto max-w-5xl">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] shadow-[0_30px_100px_rgba(15,23,42,0.85)] backdrop-blur-xl">
            {/* Browser Header */}
            <div className="border-b border-white/10 bg-black/30 p-4">
              <div className="flex items-center gap-3">
                <div className="flex gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-400" />
                  <div className="h-3 w-3 rounded-full bg-yellow-400" />
                  <div className="h-3 w-3 rounded-full bg-green-400" />
                </div>

                <div className="flex flex-1 justify-center">
                  <div className="rounded-lg border border-white/10 bg-slate-950/70 px-4 py-1 text-xs text-slate-500">
                    skillsync.ai/dashboard
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 border-b border-white/10">
              <button
                type="button"
                onClick={() => setActiveTab("matches")}
                className={`py-4 text-sm font-semibold transition-all duration-300 ${
                  activeTab === "matches"
                    ? "border-b-2 border-cyan-400 bg-cyan-400/10 text-cyan-300"
                    : "text-slate-500 hover:bg-white/[0.03] hover:text-white"
                }`}
              >
                Job Matches
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("gaps")}
                className={`py-4 text-sm font-semibold transition-all duration-300 ${
                  activeTab === "gaps"
                    ? "border-b-2 border-indigo-400 bg-indigo-400/10 text-indigo-300"
                    : "text-slate-500 hover:bg-white/[0.03] hover:text-white"
                }`}
              >
                Skill Gaps
              </button>
            </div>

            {/* Content */}
            <div className="p-5 md:p-6">
              {activeTab === "matches" ? (
                <div className="space-y-4">
                  {jobMatches.map((job) => (
                    <div
                      key={job.title}
                      className="group rounded-2xl border border-white/10 bg-slate-950/60 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]"
                    >
                      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                          <h4 className="text-xl font-bold text-white transition-colors duration-300 group-hover:text-cyan-300">
                            {job.title}
                          </h4>

                          <p className="mt-1 text-sm text-slate-500">
                            {job.company} • {job.location}
                          </p>
                        </div>

                        <div className="text-left md:text-right">
                          <div className="text-3xl font-black text-cyan-300">
                            {job.match}%
                          </div>
                          <div className="text-xs text-slate-500">Match</div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-black/60">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-700"
                          style={{ width: `${job.match}%` }}
                        />
                      </div>

                      {/* Skills & Salary */}
                      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-wrap gap-2">
                          {job.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300 ring-1 ring-indigo-400/10"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        <span className="text-sm font-semibold text-slate-400">
                          {job.salary}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-5">
                    <p className="text-sm font-bold text-cyan-300">
                      Skill Gap Analysis
                    </p>

                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      These are the missing skills that may reduce your chance of
                      matching with higher-level tech roles.
                    </p>
                  </div>

                  {skillGaps.map((gap) => (
                    <div
                      key={gap.skill}
                      className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:bg-indigo-400/[0.04] md:flex-row md:items-center md:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-500/20 to-cyan-500/10 text-cyan-300">
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                          </svg>
                        </div>

                        <div>
                          <h4 className="font-bold text-white">{gap.skill}</h4>

                          <p className="mt-1 text-sm leading-relaxed text-slate-500">
                            {gap.description}
                          </p>

                          <p className="mt-2 text-xs text-slate-500">
                            Importance:{" "}
                            <span
                              className={
                                gap.importance === "High"
                                  ? "font-bold text-red-400"
                                  : "font-bold text-yellow-400"
                              }
                            >
                              {gap.importance}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-left md:text-right">
                        <p className="text-sm font-bold text-indigo-300">
                          {gap.courses} Courses
                        </p>
                        <p className="text-xs text-slate-500">Recommended</p>
                      </div>
                    </div>
                  ))}

                  <div className="rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-5">
                    <p className="text-sm font-bold text-indigo-300">
                      AI Suggestion
                    </p>

                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      Focus on deployment, database optimization, and system
                      design before applying for AI Engineer or Full-stack roles.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}