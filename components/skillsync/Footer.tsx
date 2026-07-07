export default function Footer() {
  return (
    <footer
      id="contact"
      className="relative border-t border-white/10 bg-black px-5 py-12 md:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-400 shadow-[0_0_25px_rgba(59,130,246,0.25)]">
                <span className="text-sm font-bold text-white">S</span>
              </div>

              <span className="text-xl font-bold text-white">
                SkillSync{" "}
                <span className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-transparent">
                  AI
                </span>
              </span>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              A weighted skill-matching portfolio project built by Nontaphat
              Petgorn, a Computer Engineering and Artificial Intelligence
              student at Walailak University.
            </p>
          </div>

          <div>
            <h4 className="mb-4 font-bold text-white">Product</h4>

            <ul className="space-y-3">
              <li>
                <a
                  href="#features"
                  className="text-sm text-slate-400 transition-colors hover:text-cyan-300"
                >
                  Features
                </a>
              </li>

              <li>
                <a
                  href="#how-it-works"
                  className="text-sm text-slate-400 transition-colors hover:text-cyan-300"
                >
                  How It Works
                </a>
              </li>

              <li>
                <a
                  href="#preview"
                  className="text-sm text-slate-400 transition-colors hover:text-cyan-300"
                >
                  Career Results
                </a>
              </li>

              <li>
                <a
                  href="#skill-form"
                  className="text-sm text-slate-400 transition-colors hover:text-cyan-300"
                >
                  Skill Analysis
                </a>
              </li>

              <li>
                <a
                  href="/dashboard"
                  className="text-sm text-slate-400 transition-colors hover:text-cyan-300"
                >
                  Dashboard
                </a>
              </li>

              <li>
                <a
                  href="/privacy"
                  className="text-sm text-slate-400 transition-colors hover:text-cyan-300"
                >
                  Privacy Notice
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-bold text-white">Contact</h4>

            <ul className="space-y-3">
              <li>
                <a
                  href="mailto:nontapat0312@gmail.com"
                  className="flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-cyan-300"
                >
                  <svg
                    className="h-4 w-4 shrink-0 text-cyan-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  nontapat0312@gmail.com
                </a>
              </li>

              <li className="flex items-center gap-2 text-sm text-slate-400">
                <svg
                  className="h-4 w-4 shrink-0 text-cyan-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />

                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                Thailand
              </li>

              <li className="flex items-start gap-2 text-sm text-slate-400">
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 14l9-5-9-5-9 5 9 5z"
                  />

                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 14l6.16-3.422A12.083 12.083 0 0118 13.5c0 2.5-2.5 4.5-6 4.5s-6-2-6-4.5c0-.99.12-1.96.34-2.922L12 14z"
                  />
                </svg>
                Walailak University
              </li>

              <li className="flex items-start gap-2 text-sm text-slate-400">
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0 1 18 0z"
                  />
                </svg>
                Available for internship and entry-level opportunities
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8 text-center">
          <p className="text-sm text-slate-500">
            © 2026 SkillSync AI. A weighted skill-matching portfolio project
            for internship and entry-level opportunities.
          </p>
        </div>
      </div>
    </footer>
  );
}