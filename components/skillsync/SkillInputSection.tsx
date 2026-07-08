"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  clearSkillProfile,
  loadSkillProfile,
  saveSkillProfile,
} from "@/lib/skillProfileStorage";
import {
  availableSkills,
  careerRoles,
  type SkillPriority,
} from "@/data/careerRoles";
import {
  calculateWeightedMatch,
  getMatchStatus,
  getPriorityLabel,
} from "@/lib/matchSkills";
import { supabase } from "@/lib/supabase/client";
import {
  loadProfileFromCloud,
  saveAnalysisToCloud,
  saveProfileToCloud,
} from "@/lib/skillSyncRepository";

type FeedbackTone = "success" | "error" | "info";

type SkillInputSectionProps = {
  onAnalysisComplete?: (
    selectedSkills: string[],
    targetRoleId: string
  ) => void;
  onAnalysisCleared?: () => void;
};

function getPriorityClassName(priority: SkillPriority) {
  if (priority === "critical") {
    return "border-red-400/25 bg-red-400/10 text-red-300";
  }

  if (priority === "important") {
    return "border-amber-400/25 bg-amber-400/10 text-amber-300";
  }

  return "border-sky-400/25 bg-sky-400/10 text-sky-300";
}

function getErrorText(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function SkillInputSection({
  onAnalysisComplete,
  onAnalysisCleared,
}: SkillInputSectionProps) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isCheckingAccount, setIsCheckingAccount] = useState(true);
  const [isWorking, setIsWorking] = useState(false);

  const [feedback, setFeedback] = useState({
    text: "",
    tone: "info" as FeedbackTone,
  });

  const selectedRole = useMemo(
    () => careerRoles.find((role) => role.id === selectedRoleId),
    [selectedRoleId]
  );

  const matchResult = useMemo(() => {
    if (!selectedRole) {
      return null;
    }

    return calculateWeightedMatch(selectedRole, selectedSkills);
  }, [selectedRole, selectedSkills]);

  const matchStatus = matchResult
    ? getMatchStatus(matchResult.percentage)
    : "Build More Skills";

  const recommendedSkills = matchResult
    ? [...matchResult.missingSkills]
      .sort(
        (firstSkill, secondSkill) =>
          secondSkill.weight - firstSkill.weight
      )
      .slice(0, 3)
    : [];

  useEffect(() => {
    if (!hasAnalyzed || !selectedRoleId || selectedSkills.length === 0) {
      return;
    }

    onAnalysisComplete?.([...selectedSkills], selectedRoleId);
  }, [hasAnalyzed, onAnalysisComplete, selectedRoleId, selectedSkills]);

  const feedbackClassName =
    feedback.tone === "success"
      ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
      : feedback.tone === "error"
        ? "border-red-400/25 bg-red-400/10 text-red-300"
        : "border-cyan-400/25 bg-cyan-400/10 text-cyan-300";

  useEffect(() => {
    let isMounted = true;

    const localProfile = loadSkillProfile();

    if (localProfile) {
      setName(localProfile.name);
      setEmail(localProfile.email);
      setSelectedSkills(localProfile.selectedSkills);
      setSelectedRoleId(localProfile.selectedRoleId);
      setHasAnalyzed(localProfile.hasAnalyzed);
    }

    async function restoreCloudProfile() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const user = session?.user ?? null;

        if (!isMounted) {
          return;
        }

        if (!user) {
          setIsSignedIn(false);
          return;
        }

        setIsSignedIn(true);
        setEmail(user.email ?? "");

        const metadataName =
          typeof user.user_metadata.full_name === "string"
            ? user.user_metadata.full_name
            : "";

        if (!localProfile?.name && metadataName) {
          setName(metadataName);
        }

        const cloudProfile = await loadProfileFromCloud();

        if (!isMounted || !cloudProfile) {
          return;
        }

        if (cloudProfile.full_name) {
          setName(cloudProfile.full_name);
        }

        if (cloudProfile.email) {
          setEmail(cloudProfile.email);
        }

        if (cloudProfile.selected_skills?.length) {
          setSelectedSkills(cloudProfile.selected_skills);
        }

        if (cloudProfile.target_role) {
          const matchedRole = careerRoles.find(
            (role) =>
              role.id === cloudProfile.target_role ||
              role.title === cloudProfile.target_role
          );

          if (matchedRole) {
            setSelectedRoleId(matchedRole.id);
          }
        }

        setFeedback({
          text: "Your saved profile was restored from your account.",
          tone: "success",
        });
      } catch {
        if (isMounted) {
          setIsSignedIn(false);
        }
      } finally {
        if (isMounted) {
          setIsCheckingAccount(false);
        }
      }
    }

    restoreCloudProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) {
        return;
      }

      setIsSignedIn(Boolean(session?.user));

      if (session?.user?.email) {
        setEmail(session.user.email);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function showFeedback(text: string, tone: FeedbackTone) {
    setFeedback({ text, tone });
  }

  function toggleSkill(skill: string) {
    setSelectedSkills((currentSkills) => {
      if (currentSkills.includes(skill)) {
        return currentSkills.filter(
          (currentSkill) => currentSkill !== skill
        );
      }

      return [...currentSkills, skill];
    });

    setHasAnalyzed(false);
    onAnalysisCleared?.();
    setFeedback({ text: "", tone: "info" });
  }

  function selectRole(roleId: string) {
    setSelectedRoleId(roleId);
    setHasAnalyzed(false);
    onAnalysisCleared?.();
    setFeedback({ text: "", tone: "info" });
  }

  function saveCurrentProfile(analyzed: boolean) {
    return saveSkillProfile({
      name: name.trim(),
      email: email.trim(),
      selectedSkills,
      selectedRoleId,
      hasAnalyzed: analyzed,
    });
  }

  function validateSelection() {
    if (!selectedRole || selectedSkills.length === 0) {
      showFeedback(
        "Please select at least one skill and one target role before continuing.",
        "error"
      );
      return false;
    }

    return true;
  }

  function buildRecommendations() {
    if (!matchResult) {
      return [];
    }

    if (recommendedSkills.length === 0) {
      return [
        "You currently match all required skills. Focus on portfolio quality, project documentation, and interview preparation.",
      ];
    }

    return recommendedSkills.map(
      (skill) =>
        `Prioritize ${skill.name} because it contributes ${skill.weight} points to the ${selectedRole?.title} role.`
    );
  }

  async function handleAnalyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateSelection() || !selectedRole || !matchResult) {
      return;
    }

    setHasAnalyzed(true);

    const isSavedLocally = saveCurrentProfile(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session?.user ?? null;

    if (!user) {
      showFeedback(
        isSavedLocally
          ? "Analysis completed. Sign in to save your profile and results online."
          : "Analysis completed, but your browser could not save the local backup.",
        "info"
      );
      return;
    }

    setIsWorking(true);

    try {
      setIsSignedIn(true);

      await saveProfileToCloud({
        fullName: name,
        selectedSkills,
        targetRole: selectedRole.id,
      });

      await saveAnalysisToCloud({
        selectedSkills,
        targetRole: selectedRole.id,
        matchScore: matchResult.percentage,
        matchedSkills: matchResult.matchedSkills.map((skill) => skill.name),
        missingSkills: matchResult.missingSkills.map((skill) => skill.name),
        recommendations: buildRecommendations(),
      });

      showFeedback(
        "Analysis completed and saved to your SkillSync AI account.",
        "success"
      );
    } catch (error) {
      showFeedback(
        `Analysis completed, but cloud saving failed: ${getErrorText(error)}`,
        "error"
      );
    } finally {
      setIsWorking(false);
    }
  }

  async function handleSaveProfile() {
    if (!validateSelection() || !selectedRole) {
      return;
    }

    const isSavedLocally = saveCurrentProfile(hasAnalyzed);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session?.user ?? null;

    if (!user) {
      showFeedback(
        isSavedLocally
          ? "Your form was saved in this browser. Sign in to save it online."
          : "Please sign in before saving your profile online.",
        "info"
      );

      router.push("/login");
      return;
    }

    setIsWorking(true);

    try {
      setIsSignedIn(true);

      await saveProfileToCloud({
        fullName: name,
        selectedSkills,
        targetRole: selectedRole.id,
      });

      showFeedback(
        "Profile, skills, and target role were saved to your account.",
        "success"
      );
    } catch (error) {
      showFeedback(
        `Unable to save your profile online: ${getErrorText(error)}`,
        "error"
      );
    } finally {
      setIsWorking(false);
    }
  }

  function handleReset() {
    clearSkillProfile();

    setName("");
    setEmail("");
    setSelectedSkills([]);
    setSelectedRoleId("");
    setHasAnalyzed(false);
    onAnalysisCleared?.();

    showFeedback(
      "The current browser form was cleared. Saved cloud history was not deleted.",
      "info"
    );
  }

  return (
    <section
      id="skill-form"
      className="relative overflow-hidden border-b border-white/10 bg-black px-5 py-20 md:px-8"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(99,102,241,0.16),transparent_30%),radial-gradient(circle_at_80%_70%,rgba(6,182,212,0.1),transparent_28%)]" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.24em] text-indigo-400">
            Try Skill Analysis
          </span>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            Discover Your Role Match
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            Select your current skills and a target career path. SkillSync
            calculates your score using weighted skill requirements for each
            target role.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <form
            onSubmit={handleAnalyze}
            className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_30px_100px_rgba(15,23,42,0.7)] backdrop-blur-xl md:p-7"
          >
            <div className="border-b border-white/10 pb-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.18em] text-indigo-300">
                    Profile
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-white">
                    Profile Details
                  </h3>
                </div>

                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${isCheckingAccount
                      ? "border-slate-400/20 bg-slate-400/10 text-slate-300"
                      : isSignedIn
                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                        : "border-cyan-400/20 bg-cyan-400/10 text-cyan-300"
                    }`}
                >
                  {isCheckingAccount
                    ? "Checking account..."
                    : isSignedIn
                      ? "Signed in · Cloud saving available"
                      : "Guest mode · Local saving after analysis"}
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {isSignedIn
                  ? "Your profile and analyses can be saved to your SkillSync AI account."
                  : "You can test the analysis now. Sign in when you want to save results online."}
              </p>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-2 block text-sm font-semibold text-slate-300"
                  >
                    Name
                  </label>

                  <input
                    id="profile-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-400/60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-2 block text-sm font-semibold text-slate-300"
                  >
                    Email
                  </label>

                  <input
                    id="profile-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    disabled={isSignedIn}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-400/60 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              {!isSignedIn && !isCheckingAccount && (
                <a
                  href="/login"
                  className="mt-4 inline-flex text-sm font-semibold text-cyan-300 transition hover:text-cyan-200"
                >
                  Sign in to enable cloud saving →
                </a>
              )}
            </div>

            <div className="border-b border-white/10 py-6">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
                Step 1
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-2xl font-bold text-white">
                  Select Your Skills
                </h3>

                <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-bold text-cyan-300">
                  {selectedSkills.length} Selected
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Choose the technical skills you currently have. You can select
                more than one.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {availableSkills.map((skill) => {
                  const isSelected = selectedSkills.includes(skill);

                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      aria-pressed={isSelected}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${isSelected
                          ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-300 shadow-[0_0_25px_rgba(34,211,238,0.14)]"
                          : "border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:bg-white/[0.04] hover:text-slate-200 focus-visible:border-white/25"
                        }`}
                    >
                      {isSelected ? "✓ " : ""}
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-6">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-indigo-300">
                Step 2
              </p>

              <h3 className="mt-2 text-2xl font-bold text-white">
                Choose Your Target Role
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Select the career direction you want to analyze.
              </p>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {careerRoles.map((role) => {
                  const isSelected = selectedRoleId === role.id;

                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => selectRole(role.id)}
                      aria-pressed={isSelected}
                      className={`rounded-2xl border p-4 text-left transition-all duration-300 ${isSelected
                          ? "border-indigo-400/70 bg-indigo-500/15 shadow-[0_15px_35px_rgba(99,102,241,0.2)]"
                          : "border-white/10 bg-slate-950/60 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]"
                        }`}
                    >
                      <p className="text-base font-bold text-white">
                        {role.title}
                      </p>

                      <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        {role.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="submit"
                disabled={
                  !selectedRole || selectedSkills.length === 0 || isWorking
                }
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-500 px-6 py-4 text-base font-bold text-white shadow-[0_18px_45px_rgba(99,102,241,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(99,102,241,0.5)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                {isWorking ? "Saving..." : "Analyze My Skills"}
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={
                  !selectedRole || selectedSkills.length === 0 || isWorking
                }
                className="rounded-2xl border border-cyan-400/25 bg-cyan-400/10 px-5 py-4 text-sm font-bold text-cyan-300 transition-all duration-300 hover:border-cyan-400/60 hover:bg-cyan-400/15 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save Profile Online
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={isWorking}
                className="rounded-2xl border border-white/10 bg-transparent px-5 py-4 text-sm font-semibold text-slate-400 transition-all duration-300 hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Reset
              </button>
            </div>

            {feedback.text ? (
              <p
                className={`mt-4 rounded-xl border px-4 py-3 text-center text-sm ${feedbackClassName}`}
              >
                {feedback.text}
              </p>
            ) : (
              <p className="mt-4 text-center text-sm text-slate-500">
                Select at least one skill and one target role to start the
                analysis.
              </p>
            )}
          </form>

          <div className="h-fit rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-[0_30px_100px_rgba(15,23,42,0.7)] backdrop-blur-xl md:p-7 lg:sticky lg:top-24">
            {!hasAnalyzed || !selectedRole || !matchResult ? (
              <div className="flex min-h-full flex-col justify-center text-center">
                <div
                  title="Weighted Score"
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-base font-black text-white shadow-[0_15px_35px_rgba(34,211,238,0.2)]"
                >
                  Score
                </div>

                <h3 className="mt-5 text-2xl font-bold text-white">
                  Your Analysis Result
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
                  Your weighted match score, missing skills, and priority skill
                  recommendations will appear after analysis.
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
                      Analysis Result
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-white">
                      {selectedRole.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Weighted score based on skill importance
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      {matchResult.matchedSkills.length} of{" "}
                      {selectedRole.requiredSkills.length} required skills
                      matched · {matchResult.matchedWeight} of{" "}
                      {matchResult.totalWeight} points
                    </p>
                  </div>

                  <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-right">
                    <p className="text-3xl font-black text-cyan-300">
                      {matchResult.percentage}%
                    </p>

                    <p className="text-xs font-semibold text-slate-500">
                      {matchStatus}
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-bold text-white">
                      Weighted Role Match Score
                    </p>

                    <p className="text-sm font-bold text-cyan-300">
                      {matchResult.percentage}%
                    </p>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-black/60">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 transition-all duration-700"
                      style={{ width: `${matchResult.percentage}%` }}
                    />
                  </div>
                </div>

                <div className="mt-7">
                  <p className="text-sm font-bold text-emerald-300">
                    Matched Skills ({matchResult.matchedSkills.length})
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {matchResult.matchedSkills.length > 0 ? (
                      matchResult.matchedSkills.map((skill) => (
                        <span
                          key={skill.name}
                          className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300"
                        >
                          ✓ {skill.name} · {skill.weight} pts
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        No required skills selected for this role yet.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-7">
                  <p className="text-sm font-bold text-red-300">
                    Missing Skills ({matchResult.missingSkills.length})
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {matchResult.missingSkills.length > 0 ? (
                      matchResult.missingSkills.map((skill) => (
                        <span
                          key={skill.name}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getPriorityClassName(
                            skill.priority
                          )}`}
                        >
                          + {skill.name} · {getPriorityLabel(skill.priority)}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-emerald-300">
                        Great! You selected every required skill for this role.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-7 rounded-2xl border border-indigo-400/20 bg-indigo-500/10 p-5">
                  <p className="text-sm font-bold text-indigo-300">
                    Priority Skill Recommendations
                  </p>

                  {recommendedSkills.length > 0 ? (
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-400">
                      {recommendedSkills.map((skill) => (
                        <li key={skill.name}>
                          • Prioritize{" "}
                          <span className="font-semibold text-white">
                            {skill.name}
                          </span>{" "}
                          because it contributes{" "}
                          <span className="font-semibold text-cyan-300">
                            {skill.weight} points
                          </span>{" "}
                          to the {selectedRole.title} role.
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      Focus on improving your portfolio, project documentation,
                      and interview preparation for this role.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="mt-4 block w-full rounded-2xl border border-cyan-400/20 bg-cyan-400/5 px-5 py-3 text-center text-sm font-semibold text-cyan-300 transition-all duration-300 hover:border-cyan-400/40 hover:bg-cyan-400/10"
                >
                  Open My Dashboard →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}