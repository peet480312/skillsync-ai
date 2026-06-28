const jobCards = [
  {
    role: "AI Engineer",
    company: "TechCorp Inc.",
    salary: "80K - 120K/year",
    match: "92%",
    skills: ["Python", "Machine Learning", "Model Deployment"],
  },
  {
    role: "ML Developer",
    company: "DataFlow Labs",
    salary: "70K - 100K/year",
    match: "87%",
    skills: ["TensorFlow", "Data Preprocessing", "API"],
  },
  {
    role: "Full Stack Developer",
    company: "StartupXYZ",
    salary: "60K - 90K/year",
    match: "78%",
    skills: ["React", "Next.js", "Database"],
  },
];

const projectStats = [
  {
    value: "3",
    label: "Career Paths",
  },
  {
    value: "20+",
    label: "Skill Tags",
  },
  {
    value: "100%",
    label: "Responsive UI",
  },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-slate-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(79,70,229,0.25),transparent_35%),radial-gradient(circle_at_70%_40%,rgba(6,182,212,0.16),transparent_30%)]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-10 pt-24 md:px-8 lg:grid-cols-2 lg:pb-16 lg:pt-28">
        {/* Left Content */}
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-300">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            Portfolio Project for Computer Engineering & AI
          </div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            AI-Powered Job Matching
          </div>

          <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-6xl xl:text-7xl">
            Find Your{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Perfect Job
            </span>{" "}
            with AI
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            Analyze your skills, discover suitable tech roles, and identify what
            you should learn next to improve your career readiness.
          </p>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row">
            <a
              href="#skill-form"
              className="rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-500 px-7 py-4 text-center text-base font-bold text-white shadow-[0_18px_45px_rgba(99,102,241,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(99,102,241,0.5)]"
            >
              Try Skill Analysis
            </a>

            <a
              href="#preview"
              className="rounded-2xl border border-white/10 bg-black/60 px-7 py-4 text-center text-base font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/50 hover:bg-cyan-400/10"
            >
              ▶ View Demo
            </a>
          </div>

          <div className="mt-7 grid max-w-xl grid-cols-3 gap-5 border-t border-white/10 pt-5">
            {projectStats.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-black text-white md:text-4xl">
                  {stat.value}
                </p>

                <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Preview Card */}
        <div className="relative">
          <div className="absolute -left-4 -top-5 z-10 rounded-2xl border border-emerald-400/20 bg-slate-950/90 px-5 py-4 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl md:-left-6 md:-top-6">
            <p className="flex items-center gap-2 text-sm font-bold text-white">
              <span className="text-emerald-400">+</span>
              3 New Matches
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/75 p-5 shadow-[0_30px_100px_rgba(15,23,42,0.8)] backdrop-blur-xl md:p-6">
            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 text-lg font-black text-white">
                AI
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">SkillSync AI</h3>

                <p className="text-sm text-slate-500">
                  Sample AI Job Match Results
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {jobCards.slice(0, 2).map((job) => (
                <a
                  key={job.role}
                  href="#preview"
                  className="block rounded-2xl border border-white/5 bg-white/[0.03] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-cyan-400/[0.05] md:p-5 lg:p-4 xl:p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="text-lg font-bold text-white">
                        {job.role}
                      </h4>

                      <p className="text-sm text-slate-500">{job.company}</p>

                      <p className="mt-2 text-sm text-slate-400">
                        {job.salary}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-black text-cyan-300">
                        {job.match}
                      </p>

                      <p className="text-xs text-slate-500">Match</p>
                    </div>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400"
                      style={{ width: job.match }}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300"
                      >
                        {skill}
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
              View Full Matching Preview →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}