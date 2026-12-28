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
  categoryOptions,
  getCareerCategoryId,
  getCareerCategoryLabel,
  getSkillsInCategory,
} from "@/data/careerCategories";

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

// ==========================================
// TYPES
// ==========================================

type FeedbackTone = "success" | "error" | "info";

type SkillInputSectionProps = {
  onAnalysisComplete?: (
    selectedSkills: string[],
    targetRoleId: string
  ) => void;

  onAnalysisCleared?: () => void;
};

const INITIAL_SKILL_LIMIT = 24;
const INITIAL_ROLE_LIMIT = 6;

// ==========================================
// STYLE HELPERS
// ==========================================

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-400/60 disabled:cursor-not-allowed disabled:opacity-60";

const smallButtonClassName =
  "rounded-xl border border-white/10 bg-white/3 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-40";

function getSkillClassName(isSelected: boolean) {
  return `rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40 disabled:cursor-not-allowed disabled:opacity-50 ${
    isSelected
      ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-300 shadow-[0_0_25px_rgba(34,211,238,0.14)]"
      : "border-white/10 bg-slate-950/60 text-slate-400 hover:border-white/25 hover:bg-white/4 hover:text-slate-200"
  }`;
}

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

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function SkillInputSection({
  onAnalysisComplete,
  onAnalysisCleared,
}: SkillInputSectionProps) {
  const router = useRouter();

  // Profile
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Analysis
  const [selectedSkills, setSelectedSkills] =
    useState<string[]>([]);

  const [selectedRoleId, setSelectedRoleId] =
    useState("");

  const [hasAnalyzed, setHasAnalyzed] =
    useState(false);

  // Search and filters
  const [skillSearch, setSkillSearch] =
    useState("");

  const [roleSearch, setRoleSearch] =
    useState("");

  const [skillCategory, setSkillCategory] =
    useState("all");

  const [roleCategory, setRoleCategory] =
    useState("all");

  const [skillLimit, setSkillLimit] = useState(
    INITIAL_SKILL_LIMIT
  );

  const [roleLimit, setRoleLimit] = useState(
    INITIAL_ROLE_LIMIT
  );

  // Account
  const [isSignedIn, setIsSignedIn] =
    useState(false);

  const [isCheckingAccount, setIsCheckingAccount] =
    useState(true);

  const [isWorking, setIsWorking] =
    useState(false);

  const [feedback, setFeedback] = useState({
    text: "",
    tone: "info" as FeedbackTone,
  });

  // ==========================================
  // SELECTED ROLE
  // ==========================================

  const selectedRole = useMemo(
    () =>
      careerRoles.find(
        (role) => role.id === selectedRoleId
      ),
    [selectedRoleId]
  );

  // ==========================================
  // FILTERED SKILLS
  // ==========================================

  const filteredSkills = useMemo(() => {
    const query = skillSearch.trim().toLowerCase();

    const categorySkills =
      getSkillsInCategory(skillCategory);

    return categorySkills.filter((skill) =>
      skill.toLowerCase().includes(query)
    );
  }, [skillSearch, skillCategory]);

  const visibleSkills = filteredSkills.slice(
    0,
    skillLimit
  );

  // ==========================================
  // FILTERED CAREER ROLES
  // ==========================================

  const filteredRoles = useMemo(() => {
    const query = roleSearch.trim().toLowerCase();

    return careerRoles.filter((role) => {
      const matchesCategory =
        roleCategory === "all" ||
        getCareerCategoryId(role.id) === roleCategory;

      const matchesSearch =
        role.title.toLowerCase().includes(query) ||
        role.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [roleSearch, roleCategory]);

  const visibleRoles = filteredRoles.slice(
    0,
    roleLimit
  );

  // ==========================================
  // WEIGHTED MATCH SCORING
  // ==========================================

  const matchResult = useMemo(() => {
    if (!selectedRole) {
      return null;
    }

    return calculateWeightedMatch(
      selectedRole,
      selectedSkills
    );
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

  const targetRoleSkills = useMemo(() => {
    if (!selectedRole) {
      return [];
    }

    return [...selectedRole.requiredSkills].sort(
      (firstSkill, secondSkill) =>
        secondSkill.weight - firstSkill.weight
    );
  }, [selectedRole]);

  useEffect(() => {
    if (
      !hasAnalyzed ||
      !selectedRoleId ||
      selectedSkills.length === 0
    ) {
      return;
    }

    onAnalysisComplete?.(
      [...selectedSkills],
      selectedRoleId
    );
  }, [
    hasAnalyzed,
    onAnalysisComplete,
    selectedRoleId,
    selectedSkills,
  ]);

  const feedbackClassName =
    feedback.tone === "success"
      ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
      : feedback.tone === "error"
        ? "border-red-400/25 bg-red-400/10 text-red-300"
        : "border-cyan-400/25 bg-cyan-400/10 text-cyan-300";

  // ==========================================
  // RESTORE LOCAL AND CLOUD PROFILE
  // ==========================================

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

        const cloudProfile =
          await loadProfileFromCloud();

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
          setSelectedSkills(
            cloudProfile.selected_skills
          );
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
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!isMounted) {
          return;
        }

        setIsSignedIn(Boolean(session?.user));

        if (session?.user?.email) {
          setEmail(session.user.email);
        }
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // ==========================================
  // FEEDBACK
  // ==========================================

  function showFeedback(
    text: string,
    tone: FeedbackTone
  ) {
    setFeedback({ text, tone });
  }

  function clearAnalysis() {
    setHasAnalyzed(false);
    onAnalysisCleared?.();

    setFeedback({
      text: "",
      tone: "info",
    });
  }

  // ==========================================
  // SKILL SELECTION
  // ==========================================

  function toggleSkill(skill: string) {
    setSelectedSkills((currentSkills) => {
      if (currentSkills.includes(skill)) {
        return currentSkills.filter(
          (currentSkill) => currentSkill !== skill
        );
      }

      return [...currentSkills, skill];
    });

    clearAnalysis();
  }

  function clearSelectedSkills() {
    setSelectedSkills([]);
    clearAnalysis();
  }

  function selectRole(roleId: string) {
    setSelectedRoleId(roleId);
    clearAnalysis();
  }

  function resetSkillFilters() {
    setSkillSearch("");
    setSkillCategory("all");
    setSkillLimit(INITIAL_SKILL_LIMIT);
  }

  function resetRoleFilters() {
    setRoleSearch("");
    setRoleCategory("all");
    setRoleLimit(INITIAL_ROLE_LIMIT);
  }

  // ==========================================
  // SAVE PROFILE
  // ==========================================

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
    if (
      !selectedRole ||
      selectedSkills.length === 0
    ) {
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

  // ==========================================
  // ANALYZE
  // ==========================================

  async function handleAnalyze(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      isWorking ||
      !validateSelection() ||
      !selectedRole ||
      !matchResult
    ) {
      return;
    }

    setHasAnalyzed(true);
    setIsWorking(true);

    try {
      const isSavedLocally =
        saveCurrentProfile(true);

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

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

        matchedSkills: matchResult.matchedSkills.map(
          (skill) => skill.name
        ),

        missingSkills: matchResult.missingSkills.map(
          (skill) => skill.name
        ),

        recommendations: buildRecommendations(),
      });

      showFeedback(
        "Analysis completed and saved to your SkillSync AI account.",
        "success"
      );
    } catch (error) {
      showFeedback(
        `Analysis completed, but saving failed: ${getErrorText(error)}`,
        "error"
      );
    } finally {
      setIsWorking(false);
    }
  }

  // ==========================================
  // SAVE PROFILE ONLINE
  // ==========================================

  async function handleSaveProfile() {
    if (
      isWorking ||
      !validateSelection() ||
      !selectedRole
    ) {
      return;
    }

    setIsWorking(true);

    try {
      const isSavedLocally =
        saveCurrentProfile(hasAnalyzed);

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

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

  // ==========================================
  // RESET
  // ==========================================

  function handleReset() {
    clearSkillProfile();

    setName("");
    setEmail("");
    setSelectedSkills([]);
    setSelectedRoleId("");
    setHasAnalyzed(false);

    resetSkillFilters();
    resetRoleFilters();

    onAnalysisCleared?.();

    showFeedback(
      "The current browser form was cleared. Saved cloud history was not deleted.",
      "info"
    );
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <section
      id="skill-form"
      className="relative overflow-hidden border-b border-white/10 bg-black px-5 py-20 md:px-8"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(99,102,241,0.16),transparent_30%),radial-gradient(circle_at_80%_70%,rgba(6,182,212,0.1),transparent_28%)]" />

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* SECTION HEADER */}

        <div className="mx-auto mb-14 max-w-3xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.24em] text-indigo-400">
            Try Skill Analysis
          </span>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            Discover Your Role Match
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            Select your current skills and a target career
            path. SkillSync calculates your score using
            weighted skill requirements for each target role.
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">

            <span className="rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-xs font-bold text-indigo-300">
              {careerRoles.length} Career Paths
            </span>

            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-bold text-cyan-300">
              {availableSkills.length} Available Skills
            </span>

            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold text-emerald-300">
              Free Skill Analysis
            </span>

          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">

          {/* ANALYSIS FORM */}

          <form
            onSubmit={handleAnalyze}
            className="min-w-0 rounded-3xl border border-white/10 bg-white/3 p-5 shadow-[0_30px_100px_rgba(15,23,42,0.7)] backdrop-blur-xl md:p-7"
          >

            {/* PROFILE DETAILS */}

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
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    isCheckingAccount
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
                    onChange={(event) =>
                      setName(event.target.value)
                    }
                    placeholder="Your name"
                    disabled={isWorking}
                    className={inputClassName}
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
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="you@example.com"
                    disabled={isSignedIn || isWorking}
                    className={inputClassName}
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

            {/* ========================================== */}
            {/* STEP 1: SELECT SKILLS                     */}
            {/* ========================================== */}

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
                Search and select the skills you currently
                have. You can choose skills from multiple
                categories.
              </p>

              {/* SELECTED SKILLS */}

              {selectedSkills.length > 0 && (
                <div className="mt-5 rounded-2xl border border-cyan-400/20 bg-cyan-400/4 p-4">

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <p className="text-sm font-bold text-cyan-300">
                      Your Selected Skills (
                      {selectedSkills.length})
                    </p>

                    <button
                      type="button"
                      onClick={clearSelectedSkills}
                      disabled={isWorking}
                      className="text-xs font-semibold text-red-300 transition hover:text-red-200 disabled:opacity-40"
                    >
                      Clear All
                    </button>

                  </div>

                  <div className="mt-3 flex max-h-48 flex-wrap gap-2 overflow-y-auto">

                    {selectedSkills.map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        disabled={isWorking}
                        aria-label={`Remove ${skill}`}
                        className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-300 transition hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300 disabled:opacity-40"
                      >
                        {skill} ×
                      </button>
                    ))}

                  </div>
                </div>
              )}

              {/* SEARCH SKILLS */}

              <div className="mt-5 grid gap-3 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="skill-search"
                    className="mb-2 block text-xs font-semibold text-slate-400"
                  >
                    Search Skills
                  </label>

                  <input
                    id="skill-search"
                    type="search"
                    value={skillSearch}
                    placeholder="React, Python, SQL..."
                    onChange={(event) => {
                      setSkillSearch(event.target.value);
                      setSkillLimit(INITIAL_SKILL_LIMIT);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                      }
                    }}
                    className={inputClassName}
                  />
                </div>

                {/* SKILL CATEGORY FILTER */}

                <div>
                  <label
                    htmlFor="skill-category"
                    className="mb-2 block text-xs font-semibold text-slate-400"
                  >
                    Skill Category
                  </label>

                  <select
                    id="skill-category"
                    value={skillCategory}
                    onChange={(event) => {
                      setSkillCategory(event.target.value);
                      setSkillLimit(INITIAL_SKILL_LIMIT);
                    }}
                    className={inputClassName}
                  >
                    {categoryOptions.map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                        className="bg-slate-950 text-white"
                      >
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              {/* SKILL RESULTS COUNT */}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

                <p
                  aria-live="polite"
                  className="text-xs text-slate-500"
                >
                  Showing {visibleSkills.length} of{" "}
                  {filteredSkills.length} skills
                </p>

                {(skillSearch ||
                  skillCategory !== "all") && (
                  <button
                    type="button"
                    onClick={resetSkillFilters}
                    className="text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
                  >
                    Clear Filters
                  </button>
                )}

              </div>

              {/* AVAILABLE SKILLS */}

              {filteredSkills.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-3">

                  {visibleSkills.map((skill) => {
                    const isSelected =
                      selectedSkills.includes(skill);

                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        disabled={isWorking}
                        aria-pressed={isSelected}
                        className={getSkillClassName(
                          isSelected
                        )}
                      >
                        {isSelected ? "✓ " : ""}
                        {skill}
                      </button>
                    );
                  })}

                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/50 p-5 text-center">

                  <p className="font-semibold text-white">
                    No skills found
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Try another keyword or category.
                  </p>

                  <button
                    type="button"
                    onClick={resetSkillFilters}
                    className={`mt-4 ${smallButtonClassName}`}
                  >
                    Reset Filters
                  </button>

                </div>
              )}

              {/* SHOW MORE SKILLS */}

              <div className="mt-5 flex flex-wrap justify-center gap-3">

                {skillLimit < filteredSkills.length && (
                  <button
                    type="button"
                    onClick={() =>
                      setSkillLimit(
                        (currentLimit) =>
                          currentLimit + INITIAL_SKILL_LIMIT
                      )
                    }
                    className={smallButtonClassName}
                  >
                    Show More Skills
                  </button>
                )}

                {skillLimit > INITIAL_SKILL_LIMIT && (
                  <button
                    type="button"
                    onClick={() =>
                      setSkillLimit(INITIAL_SKILL_LIMIT)
                    }
                    className={smallButtonClassName}
                  >
                    Show Less
                  </button>
                )}

              </div>

            </div>

            {/* ========================================== */}
            {/* STEP 2: TARGET ROLE                       */}
            {/* ========================================== */}

            <div className="pt-6">

              <p className="text-sm font-bold uppercase tracking-[0.18em] text-indigo-300">
                Step 2
              </p>

              <h3 className="mt-2 text-2xl font-bold text-white">
                Choose Your Target Role
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Explore available career paths and select
                the role you want to analyze.
              </p>

              {/* CURRENT TARGET ROLE */}

              {selectedRole && (
                <div className="mt-5 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 p-4">

                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                    Current Target Role
                  </p>

                  <p className="mt-2 text-lg font-bold text-white">
                    {selectedRole.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {getCareerCategoryLabel(
                      selectedRole.id
                    )}
                  </p>

                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {selectedRole.description}
                  </p>

                </div>
              )}

              {/* SEARCH CAREERS */}

              <div className="mt-5 grid gap-3 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="role-search"
                    className="mb-2 block text-xs font-semibold text-slate-400"
                  >
                    Search Careers
                  </label>

                  <input
                    id="role-search"
                    type="search"
                    value={roleSearch}
                    placeholder="Frontend, Data, Engineer..."
                    onChange={(event) => {
                      setRoleSearch(event.target.value);
                      setRoleLimit(INITIAL_ROLE_LIMIT);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                      }
                    }}
                    className={inputClassName}
                  />
                </div>

                {/* CAREER CATEGORY FILTER */}

                <div>
                  <label
                    htmlFor="role-category"
                    className="mb-2 block text-xs font-semibold text-slate-400"
                  >
                    Career Category
                  </label>

                  <select
                    id="role-category"
                    value={roleCategory}
                    onChange={(event) => {
                      setRoleCategory(event.target.value);
                      setRoleLimit(INITIAL_ROLE_LIMIT);
                    }}
                    className={inputClassName}
                  >
                    {categoryOptions.map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                        className="bg-slate-950 text-white"
                      >
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              {/* CAREER RESULTS COUNT */}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

                <p
                  aria-live="polite"
                  className="text-xs text-slate-500"
                >
                  Showing {visibleRoles.length} of{" "}
                  {filteredRoles.length} careers
                </p>

                {(roleSearch ||
                  roleCategory !== "all") && (
                  <button
                    type="button"
                    onClick={resetRoleFilters}
                    className="text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
                  >
                    Clear Filters
                  </button>
                )}

              </div>

              {/* CAREER CARDS */}

              {filteredRoles.length > 0 ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">

                  {visibleRoles.map((role) => {
                    const isSelected =
                      selectedRoleId === role.id;

                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => selectRole(role.id)}
                        disabled={isWorking}
                        aria-pressed={isSelected}
                        className={`rounded-2xl border p-4 text-left transition-all duration-300 disabled:opacity-50 ${
                          isSelected
                            ? "border-indigo-400/70 bg-indigo-500/15 shadow-[0_15px_35px_rgba(99,102,241,0.2)]"
                            : "border-white/10 bg-slate-950/60 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/4"
                        }`}
                      >

                        <div className="flex items-start justify-between gap-2">

                          <p className="text-base font-bold text-white">
                            {role.title}
                          </p>

                          {isSelected && (
                            <span className="text-sm font-bold text-cyan-300">
                              ✓
                            </span>
                          )}

                        </div>

                        <p className="mt-2 text-xs font-semibold text-indigo-300">
                          {getCareerCategoryLabel(
                            role.id
                          )}
                        </p>

                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                          {role.description}
                        </p>

                        <p className="mt-3 text-xs text-slate-500">
                          {role.requiredSkills.length}{" "}
                          required skills
                        </p>

                      </button>
                    );
                  })}

                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/50 p-5 text-center">

                  <p className="font-semibold text-white">
                    No careers found
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Try another keyword or category.
                  </p>

                  <button
                    type="button"
                    onClick={resetRoleFilters}
                    className={`mt-4 ${smallButtonClassName}`}
                  >
                    Reset Filters
                  </button>

                </div>
              )}

              {/* SHOW MORE CAREERS */}

              <div className="mt-5 flex flex-wrap justify-center gap-3">

                {roleLimit < filteredRoles.length && (
                  <button
                    type="button"
                    onClick={() =>
                      setRoleLimit(
                        (currentLimit) =>
                          currentLimit + INITIAL_ROLE_LIMIT
                      )
                    }
                    className={smallButtonClassName}
                  >
                    Show More Careers
                  </button>
                )}

                {roleLimit > INITIAL_ROLE_LIMIT && (
                  <button
                    type="button"
                    onClick={() =>
                      setRoleLimit(INITIAL_ROLE_LIMIT)
                    }
                    className={smallButtonClassName}
                  >
                    Show Less
                  </button>
                )}

              </div>

              {/* TARGET ROLE SKILLS */}

              {selectedRole && (
                <div className="mt-6 rounded-2xl border border-indigo-400/20 bg-indigo-500/6 p-4">

                  <p className="text-sm font-bold text-indigo-300">
                    Recommended Skills for{" "}
                    {selectedRole.title}
                  </p>

                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    These are the required skills for your
                    target career. Only select the skills
                    you already have.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">

                    {targetRoleSkills.map((skill) => {
                      const isSelected =
                        selectedSkills.includes(
                          skill.name
                        );

                      return (
                        <button
                          key={skill.name}
                          type="button"
                          onClick={() =>
                            toggleSkill(skill.name)
                          }
                          disabled={isWorking}
                          aria-pressed={isSelected}
                          className={getSkillClassName(
                            isSelected
                          )}
                        >
                          {isSelected ? "✓ " : "+ "}
                          {skill.name}
                        </button>
                      );
                    })}

                  </div>

                  <p className="mt-4 text-xs text-slate-400">
                    {
                      targetRoleSkills.filter((skill) =>
                        selectedSkills.includes(skill.name)
                      ).length
                    }{" "}
                    of {targetRoleSkills.length} required
                    skills selected
                  </p>

                </div>
              )}

            </div>

            {/* ========================================== */}
            {/* ACTION BUTTONS                            */}
            {/* ========================================== */}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">

              <button
                type="submit"
                disabled={
                  !selectedRole ||
                  selectedSkills.length === 0 ||
                  isWorking
                }
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-indigo-500 to-blue-500 px-6 py-4 text-base font-bold text-white shadow-[0_18px_45px_rgba(99,102,241,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(99,102,241,0.5)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                {isWorking
                  ? "Saving..."
                  : "Analyze My Skills"}

                <span>→</span>
              </button>

              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={
                  !selectedRole ||
                  selectedSkills.length === 0 ||
                  isWorking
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

            {/* FEEDBACK */}

            {feedback.text ? (
              <p
                role="status"
                className={`mt-4 rounded-xl border px-4 py-3 text-center text-sm ${feedbackClassName}`}
              >
                {feedback.text}
              </p>
            ) : (
              <p className="mt-4 text-center text-sm text-slate-500">
                Select at least one skill and one target
                role to start the analysis.
              </p>
            )}

          </form>

          {/* ========================================== */}
          {/* ANALYSIS RESULT                            */}
          {/* ========================================== */}

          <div className="h-fit min-w-0 rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-[0_30px_100px_rgba(15,23,42,0.7)] backdrop-blur-xl md:p-7 lg:sticky lg:top-24">

            {!hasAnalyzed ||
            !selectedRole ||
            !matchResult ? (
              <div className="flex min-h-full flex-col justify-center text-center">

                <div
                  title="Weighted Score"
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-cyan-400 text-base font-black text-white shadow-[0_15px_35px_rgba(34,211,238,0.2)]"
                >
                  Score
                </div>

                <h3 className="mt-5 text-2xl font-bold text-white">
                  Your Analysis Result
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
                  Your weighted match score, missing skills,
                  and priority skill recommendations will
                  appear after analysis.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3">

                  <div className="rounded-2xl border border-white/10 bg-white/3 p-4">

                    <p className="text-2xl font-black text-cyan-300">
                      {selectedSkills.length}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Selected Skills
                    </p>

                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/3 p-4">

                    <p className="text-2xl font-black text-indigo-300">
                      {selectedRole ? "1" : "0"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Target Role
                    </p>

                  </div>

                </div>
              </div>
            ) : (
              <div>

                {/* RESULT HEADER */}

                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">

                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
                      Analysis Result
                    </p>

                    <h3 className="mt-2 text-2xl font-bold text-white">
                      {selectedRole.title}
                    </h3>

                    <p className="mt-2 text-xs font-semibold text-indigo-300">
                      {getCareerCategoryLabel(
                        selectedRole.id
                      )}
                    </p>

                    <p className="mt-2 text-sm text-slate-500">
                      Weighted score based on skill
                      importance
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      {matchResult.matchedSkills.length} of{" "}
                      {selectedRole.requiredSkills.length}{" "}
                      required skills matched ·{" "}
                      {matchResult.matchedWeight} of{" "}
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

                {/* WEIGHTED SCORE */}

                <div className="mt-6">

                  <div className="mb-3 flex items-center justify-between">

                    <p className="text-sm font-bold text-white">
                      Weighted Role Match Score
                    </p>

                    <p className="text-sm font-bold text-cyan-300">
                      {matchResult.percentage}%
                    </p>

                  </div>

                  <div
                    role="progressbar"
                    aria-label="Weighted role match score"
                    aria-valuenow={matchResult.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-3 overflow-hidden rounded-full bg-black/60"
                  >
                    <div
                      className="h-full rounded-full bg-linear-to-r from-indigo-500 via-blue-500 to-cyan-400 transition-all duration-700"
                      style={{
                        width: `${matchResult.percentage}%`,
                      }}
                    />
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-500">
                    This score is based on your self-reported
                    skills and predefined skill weights. It
                    does not guarantee job readiness or
                    employment.
                  </p>

                </div>

                {/* MATCHED SKILLS */}

                <div className="mt-7">

                  <p className="text-sm font-bold text-emerald-300">
                    Matched Skills (
                    {matchResult.matchedSkills.length})
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">

                    {matchResult.matchedSkills.length > 0 ? (
                      matchResult.matchedSkills.map(
                        (skill) => (
                          <span
                            key={skill.name}
                            className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300"
                          >
                            ✓ {skill.name} ·{" "}
                            {skill.weight} pts
                          </span>
                        )
                      )
                    ) : (
                      <p className="text-sm text-slate-500">
                        No required skills selected for
                        this role yet.
                      </p>
                    )}

                  </div>

                </div>

                {/* MISSING SKILLS */}

                <div className="mt-7">

                  <p className="text-sm font-bold text-red-300">
                    Missing Skills (
                    {matchResult.missingSkills.length})
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">

                    {matchResult.missingSkills.length > 0 ? (
                      matchResult.missingSkills.map(
                        (skill) => (
                          <span
                            key={skill.name}
                            className={`rounded-full border px-3 py-1 text-xs font-semibold ${getPriorityClassName(
                              skill.priority
                            )}`}
                          >
                            + {skill.name} ·{" "}
                            {getPriorityLabel(
                              skill.priority
                            )}
                          </span>
                        )
                      )
                    ) : (
                      <p className="text-sm text-emerald-300">
                        Great! You selected every required
                        skill for this role.
                      </p>
                    )}

                  </div>

                </div>

                {/* PRIORITY RECOMMENDATIONS */}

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
                      Focus on improving your portfolio,
                      project documentation, and interview
                      preparation for this role.
                    </p>
                  )}

                </div>

                {/* DASHBOARD BUTTON */}

                <button
                  type="button"
                  onClick={() =>
                    router.push("/dashboard")
                  }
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