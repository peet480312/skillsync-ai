export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-24 text-slate-300 md:px-8">
      <div className="mx-auto max-w-4xl">
        <a
          href="/"
          className="inline-flex items-center text-sm font-semibold text-cyan-300 transition hover:text-cyan-200"
        >
          ← Back to SkillSync AI
        </a>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_30px_100px_rgba(15,23,42,0.55)] md:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-cyan-300">
            Privacy Notice
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl">
            SkillSync AI Privacy Notice
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Effective date: July 6, 2026
          </p>

          <p className="mt-8 leading-relaxed text-slate-300">
            SkillSync AI is a weighted skill-matching portfolio project. This
            notice explains what personal data is collected, why it is used,
            and how you can contact the project owner about your data.
          </p>

          <section className="mt-10">
            <h2 className="text-2xl font-bold text-white">
              1. Information We Collect
            </h2>

            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-slate-400">
              <li>Full name and email address from your account.</li>
              <li>Selected technical skills and target career role.</li>
              <li>
                Analysis history, including match score, matched skills,
                missing skills, and priority recommendations.
              </li>
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-bold text-white">
              2. Why We Use Your Information
            </h2>

            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-slate-400">
              <li>To authenticate your account.</li>
              <li>To save and restore your profile and analysis history.</li>
              <li>
                To calculate weighted skill-match results based on the skills
                and target role you select.
              </li>
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-bold text-white">
              3. How Your Data Is Stored
            </h2>

            <p className="mt-4 leading-relaxed text-slate-400">
              Authentication, profile data, and analysis history are stored
              through Supabase. The website is deployed through Vercel. Your
              data is not sold or used for advertising.
            </p>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-bold text-white">
              4. Match Score Disclaimer
            </h2>

            <p className="mt-4 leading-relaxed text-slate-400">
              Match scores are calculated from weighted role requirements
              configured in SkillSync AI. They are learning and portfolio
              guidance only, and do not guarantee job suitability, interview
              outcomes, or employment opportunities.
            </p>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-bold text-white">
              5. Your Choices and Rights
            </h2>

            <p className="mt-4 leading-relaxed text-slate-400">
              You may request access, correction, or deletion of your profile
              and analysis data by contacting the project owner. You may also
              stop using the service at any time.
            </p>
          </section>

          <section className="mt-10">
            <h2 className="text-2xl font-bold text-white">
              6. Contact
            </h2>

            <p className="mt-4 leading-relaxed text-slate-400">
              For questions about this Privacy Notice or your data, contact:
            </p>

            <a
              href="mailto:nontapat0312@gmail.com"
              className="mt-3 inline-flex font-semibold text-cyan-300 transition hover:text-cyan-200"
            >
              nontapat0312@gmail.com
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}