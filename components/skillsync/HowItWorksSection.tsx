export default function HowItWorksSection() {
  const steps = [
    {
      step: "01",
      title: "Add Your Skills",
      description:
        "Input your programming, AI, data, tools, and project experience into your profile.",
      icon: (
        <svg
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 4v16m8-8H4"
          />
        </svg>
      ),
    },
    {
      step: "02",
      title: "AI Analyzes Profile",
      description:
        "The system compares your profile with job requirements and role-based skill sets.",
      icon: (
        <svg
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      step: "03",
      title: "Get Job Matches",
      description:
        "See suitable tech roles with match percentage, required skills, and career direction.",
      icon: (
        <svg
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      step: "04",
      title: "Improve Missing Skills",
      description:
        "Review your skill gaps and follow recommended learning paths to become job-ready.",
      icon: (
        <svg
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
          />
        </svg>
      ),
    },
  ];

  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden border-b border-white/10 bg-black px-5 py-20 md:px-8"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.14),transparent_34%),radial-gradient(circle_at_15%_70%,rgba(6,182,212,0.08),transparent_28%)]" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.24em] text-indigo-400">
            How It Works
          </span>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            Simple 4-Step Process
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            A clear workflow that shows how SkillSync AI turns user skills into
            job matches, skill gaps, and learning recommendations.
          </p>
        </div>

        {/* Steps */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step.step} className="relative">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="absolute left-1/2 top-14 hidden h-[2px] w-full bg-gradient-to-r from-indigo-400/50 via-cyan-400/30 to-transparent lg:block" />
              )}

              <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]">
                {/* Step Number */}
                <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-1 text-sm font-black text-white shadow-[0_14px_35px_rgba(99,102,241,0.35)] ring-1 ring-white/10">
                  {step.step}
                </div>

                {/* Icon */}
                <div className="mx-auto mb-5 mt-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-slate-950 text-cyan-300 shadow-[0_15px_35px_rgba(6,182,212,0.14)] transition-all duration-300 group-hover:scale-110 group-hover:border-cyan-400/40 group-hover:bg-cyan-400/10">
                  {step.icon}
                </div>

                {/* Content */}
                <h3 className="text-lg font-bold text-white">{step.title}</h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {step.description}
                </p>

                {/* Hover Glow */}
                <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-500/0 via-cyan-400/0 to-cyan-400/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}