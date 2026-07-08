const steps = [
  {
    number: "01",
    title: "Select Your Skills",
    description:
      "Select the technical skills you currently have for your profile.",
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
          strokeWidth={2}
          d="M12 4v16m8-8H4"
        />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Calculate Role Match",
    description:
      "The system compares your selected skills with weighted role requirements.",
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
          strokeWidth={2}
          d="M4 6h16M4 6v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6M8 21h8M12 18v3"
        />
      </svg>
    ),
  },
  {
    number: "03",
    title: "View Career Matches",
    description:
      "Review weighted match scores across available career roles and see your target role result.",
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
          strokeWidth={2}
          d="M9 12l2 2 4-4m5 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
        />
      </svg>
    ),
  },
  {
    number: "04",
    title: "Prioritize Missing Skills",
    description:
      "Review missing skills and prioritize the ones with the highest score contribution.",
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
          strokeWidth={2}
          d="M3 17l6-6 4 4 7-8M14 7h6v6"
        />
      </svg>
    ),
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-white/10 bg-slate-950 px-5 py-20 md:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.28em] text-indigo-400">
            How It Works
          </p>

          <h2 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl">
            Simple 4-Step Process
          </h2>

          <p className="mt-5 text-base leading-relaxed text-slate-400 md:text-lg">
            A clear workflow that turns selected skills into weighted career
            matches, skill gaps, and priority recommendations.
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const isLastStep = index === steps.length - 1;

            return (
              <article
                key={step.number}
                className="relative rounded-3xl border border-white/10 bg-slate-900/60 p-6 text-center shadow-[0_20px_55px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-2 hover:border-cyan-400/35"
              >
                {!isLastStep && (
                  <div className="absolute -right-6 top-10 z-20 hidden h-px w-6 bg-gradient-to-r from-cyan-400/70 to-indigo-400/70 lg:block">
                    <span className="absolute -right-0.5 -top-1.5 h-3 w-3 rotate-45 border-r border-t border-cyan-300" />
                  </div>
                )}

                <div className="relative z-30 mx-auto flex h-11 w-14 items-center justify-center rounded-full border border-indigo-300/40 bg-gradient-to-r from-indigo-500 to-blue-500 text-sm font-black text-white shadow-[0_8px_22px_rgba(99,102,241,0.45)]">
                  {step.number}
                </div>

                <div className="mx-auto mt-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-slate-950 text-cyan-300 shadow-[0_10px_25px_rgba(6,182,212,0.12)]">
                  {step.icon}
                </div>

                <h3 className="mt-6 text-xl font-black text-white">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {step.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}