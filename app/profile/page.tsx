"use client";

import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { availableSkills } from "@/data/careerRoles";

type ProfileRecord = {
  full_name: string | null;
  email: string | null;
  selected_skills: string[];
  target_role: string | null;
};

type RoleOption = {
  id: string;
  label: string;
  description: string;
};

const roleOptions: RoleOption[] = [
  {
    id: "ai-engineer",
    label: "AI Engineer",
    description: "Build, deploy, and maintain AI-powered applications.",
  },
  {
    id: "frontend-developer",
    label: "Frontend Developer",
    description: "Create responsive and modern interfaces for web applications.",
  },
  {
    id: "data-analyst",
    label: "Data Analyst",
    description: "Analyze datasets and turn data into useful business insights.",
  },
];

export default function ProfilePage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [targetRole, setTargetRole] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user) {
          router.replace("/login");
          return;
        }

        const { data, error } = await supabase
          .from("profiles")
          .select("full_name, email, selected_skills, target_role")
          .eq("id", user.id)
          .maybeSingle();

        if (error) {
          throw error;
        }

        const profile = data as ProfileRecord | null;

        const metadataName =
          typeof user.user_metadata.full_name === "string"
            ? user.user_metadata.full_name
            : "";

        setFullName(profile?.full_name ?? metadataName);
        setEmail(user.email ?? profile?.email ?? "");
        setSelectedSkills(profile?.selected_skills ?? []);
        setTargetRole(profile?.target_role ?? "");
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load your profile."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  function toggleSkill(skill: string) {
    setSelectedSkills((currentSkills) =>
      currentSkills.includes(skill)
        ? currentSkills.filter((currentSkill) => currentSkill !== skill)
        : [...currentSkills, skill]
    );
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanFullName = fullName.trim();

    setMessage("");
    setErrorMessage("");

    if (!cleanFullName) {
      setErrorMessage("Please enter your name.");
      return;
    }

    if (selectedSkills.length === 0) {
      setErrorMessage("Please select at least one skill.");
      return;
    }

    if (!targetRole) {
      setErrorMessage("Please select your target role.");
      return;
    }

    setIsSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        router.replace("/login");
        return;
      }

      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: user.id,
          full_name: cleanFullName,
          email: user.email ?? email,
          selected_skills: selectedSkills,
          target_role: targetRole,
        },
        { onConflict: "id" }
      );

      if (profileError) {
        throw profileError;
      }

      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          full_name: cleanFullName,
        },
      });

      if (metadataError) {
        throw metadataError;
      }

      setMessage("Profile saved successfully. Returning to your dashboard...");

      window.setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 900);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to save your profile. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">
        <p className="text-slate-400">Loading your profile...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <a href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-lg font-black">
              S
            </div>

            <div>
              <p className="text-lg font-black">
                SkillSync <span className="text-indigo-400">AI</span>
              </p>

              <p className="text-xs text-slate-500">Edit Profile</p>
            </div>
          </a>

          <a
            href="/dashboard"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            ← Dashboard
          </a>
        </div>
      </header>

      <section className="relative overflow-hidden px-5 pb-16 pt-12 md:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_5%,rgba(79,70,229,0.24),transparent_32%),radial-gradient(circle_at_85%_18%,rgba(6,182,212,0.14),transparent_28%)]" />

        <div className="relative mx-auto max-w-6xl">
          <div className="mb-10">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
              Profile Settings
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
              Update Your Career Profile
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
              Keep your name, current skills, and target role up to date. Your
              previous analysis history will stay unchanged.
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-8">
            <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
                    Basic Details
                  </p>

                  <h2 className="mt-2 text-2xl font-black">Your Account</h2>
                </div>

                <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-300">
                  Cloud sync connected
                </span>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-200">
                    Full name
                  </span>

                  <input
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    required
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-200">
                    Email
                  </span>

                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-slate-400 outline-none"
                  />

                  <span className="mt-2 block text-xs text-slate-500">
                    Email changes are managed through account settings later.
                  </span>
                </label>
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
                    Step 1
                  </p>

                  <h2 className="mt-2 text-2xl font-black">Select Your Skills</h2>

                  <p className="mt-2 text-sm text-slate-400">
                    Choose every technical skill that you currently have.
                  </p>
                </div>

                <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-300">
                  {selectedSkills.length} Selected
                </span>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {availableSkills.map((skill) => {
                  const isSelected = selectedSkills.includes(skill);

                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                        isSelected
                          ? "border-cyan-300 bg-cyan-400/10 text-cyan-200"
                          : "border-white/10 bg-slate-950 text-slate-400 hover:border-indigo-400/50 hover:text-white"
                      }`}
                    >
                      {isSelected ? "✓ " : ""}
                      {skill}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
                Step 2
              </p>

              <h2 className="mt-2 text-2xl font-black">Choose Your Target Role</h2>

              <p className="mt-2 text-sm text-slate-400">
                Select the career direction you want SkillSync AI to focus on.
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {roleOptions.map((role) => {
                  const isSelected = targetRole === role.id;

                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setTargetRole(role.id)}
                      className={`rounded-2xl border p-5 text-left transition ${
                        isSelected
                          ? "border-indigo-400 bg-indigo-500/10 shadow-[0_12px_35px_rgba(99,102,241,0.16)]"
                          : "border-white/10 bg-slate-950 hover:border-cyan-400/40"
                      }`}
                    >
                      <p className="text-lg font-black text-white">
                        {role.label}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-slate-400">
                        {role.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {errorMessage && (
              <div className="rounded-2xl border border-red-400/30 bg-red-400/10 px-5 py-4 text-sm text-red-300">
                {errorMessage}
              </div>
            )}

            {message && (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-5 py-4 text-sm text-emerald-300">
                {message}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <a
                href="/dashboard"
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-center font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Cancel
              </a>

              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-6 py-3 font-bold text-white transition hover:-translate-y-0.5 hover:shadow-[0_15px_40px_rgba(99,102,241,0.4)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving Changes..." : "Save Profile Changes"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}