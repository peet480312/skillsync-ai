"use client";

import {
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

import {
  availableSkills,
  careerRoles,
} from "@/data/careerRoles";

import {
  categoryOptions,
  getCareerCategoryId,
  getCareerCategoryLabel,
  getSkillsInCategory,
} from "@/data/careerCategories";

// ==========================================
// TYPES
// ==========================================

type ProfileRecord = {
  full_name: string | null;
  email: string | null;
  selected_skills: string[] | null;
  target_role: string | null;
};

const INITIAL_SKILL_LIMIT = 24;
const INITIAL_ROLE_LIMIT = 6;

// ==========================================
// STYLE HELPERS
// ==========================================

const sectionClassName =
  "rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.2)] md:p-6";

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-50";

const smallButtonClassName =
  "rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-50";

function getSkillClassName(isSelected: boolean) {
  return `rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-50 ${
    isSelected
      ? "border-cyan-300 bg-cyan-400/10 text-cyan-200"
      : "border-white/10 bg-slate-950 text-slate-400 hover:border-indigo-400/50 hover:text-white"
  }`;
}

function getErrorText(
  error: unknown,
  fallback: string
) {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return fallback;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ProfilePage() {
  const router = useRouter();

  // Account
  const [accountId, setAccountId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  // Career profile
  const [selectedSkills, setSelectedSkills] =
    useState<string[]>([]);

  const [targetRole, setTargetRole] = useState("");

  // Search and filters
  const [skillSearch, setSkillSearch] = useState("");
  const [roleSearch, setRoleSearch] = useState("");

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

  // Loading and saving
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const [hasLoadedProfile, setHasLoadedProfile] =
    useState(false);

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const isBusy = isSaving || isSaved;

  // ==========================================
  // SELECTED TARGET ROLE
  // ==========================================

  const selectedRole = useMemo(
    () =>
      careerRoles.find(
        (role) => role.id === targetRole
      ),
    [targetRole]
  );

  const targetRoleSkills = useMemo(() => {
    if (!selectedRole) {
      return [];
    }

    return [...selectedRole.requiredSkills].sort(
      (firstSkill, secondSkill) =>
        secondSkill.weight - firstSkill.weight
    );
  }, [selectedRole]);

  const matchedTargetSkills = targetRoleSkills.filter(
    (skill) => selectedSkills.includes(skill.name)
  ).length;

  // ==========================================
  // FILTER SKILLS
  // ==========================================

  const filteredSkills = useMemo(() => {
    const query = skillSearch.trim().toLowerCase();

    return getSkillsInCategory(skillCategory).filter(
      (skill) => skill.toLowerCase().includes(query)
    );
  }, [skillSearch, skillCategory]);

  const visibleSkills = filteredSkills.slice(
    0,
    skillLimit
  );

  // ==========================================
  // FILTER CAREER ROLES
  // ==========================================

  const filteredRoles = useMemo(() => {
    const query = roleSearch.trim().toLowerCase();

    return careerRoles.filter((role) => {
      const matchesCategory =
        roleCategory === "all" ||
        getCareerCategoryId(role.id) === roleCategory;

      const matchesSearch =
        role.title.toLowerCase().includes(query) ||
        role.description.toLowerCase().includes(query) ||
        getCareerCategoryLabel(role.id)
          .toLowerCase()
          .includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [roleSearch, roleCategory]);

  const visibleRoles = filteredRoles.slice(
    0,
    roleLimit
  );

  // ==========================================
  // LOAD PROFILE FROM SUPABASE
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (
          !user &&
          (
            !userError ||
            userError.name === "AuthSessionMissingError"
          )
        ) {
          router.replace("/login");
          return;
        }

        if (userError) {
          throw userError;
        }

        if (!user || !isMounted) {
          return;
        }

        const { data, error } = await supabase
          .from("profiles")
          .select(
            "full_name, email, selected_skills, target_role"
          )
          .eq("id", user.id)
          .maybeSingle();

        if (error) {
          throw error;
        }

        if (!isMounted) {
          return;
        }

        const profile = data as ProfileRecord | null;

        const metadataName =
          typeof user.user_metadata.full_name === "string"
            ? user.user_metadata.full_name
            : "";

        setAccountId(user.id);

        setFullName(
          profile?.full_name ?? metadataName
        );

        setEmail(
          user.email ?? profile?.email ?? ""
        );

        // Preserve existing saved skills.
        setSelectedSkills(
          Array.from(
            new Set(profile?.selected_skills ?? [])
          )
        );

        // Support both legacy role titles and role IDs.
        const savedRole = profile?.target_role ?? "";

        const matchedRole = careerRoles.find(
          (role) =>
            role.id === savedRole ||
            role.title === savedRole
        );

        setTargetRole(
          matchedRole?.id ?? savedRole
        );

        setHasLoadedProfile(true);
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            getErrorText(
              error,
              "Unable to load your profile."
            )
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [router]);

  // ==========================================
  // REDIRECT AFTER SUCCESSFUL SAVE
  // ==========================================

  useEffect(() => {
    if (!isSaved) {
      return;
    }

    const timer = window.setTimeout(() => {
      router.push("/dashboard");
      router.refresh();
    }, 900);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isSaved, router]);

  // ==========================================
  // SKILL SELECTION
  // ==========================================

  function toggleSkill(skill: string) {
    if (isBusy) {
      return;
    }

    setSelectedSkills((currentSkills) =>
      currentSkills.includes(skill)
        ? currentSkills.filter(
            (currentSkill) =>
              currentSkill !== skill
          )
        : [...currentSkills, skill]
    );

    setErrorMessage("");
    setMessage("");
  }

  function clearSelectedSkills() {
    setSelectedSkills([]);
    setErrorMessage("");
    setMessage("");
  }

  function selectRole(roleId: string) {
    setTargetRole(roleId);
    setErrorMessage("");
    setMessage("");
  }

  // ==========================================
  // RESET FILTERS
  // ==========================================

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

  async function handleSave(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isBusy || !hasLoadedProfile) {
      return;
    }

    const cleanFullName = fullName.trim();

    setMessage("");
    setErrorMessage("");

    if (!cleanFullName) {
      setErrorMessage(
        "Please enter your name."
      );
      return;
    }

    if (selectedSkills.length === 0) {
      setErrorMessage(
        "Please select at least one skill."
      );
      return;
    }

    if (!selectedRole) {
      setErrorMessage(
        "Please select a valid target role."
      );
      return;
    }

    setIsSaving(true);

    let profileWasSaved = false;

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (
        !user &&
        (
          !userError ||
          userError.name === "AuthSessionMissingError"
        )
      ) {
        router.replace("/login");
        return;
      }

      if (userError) {
        throw userError;
      }

      if (!user) {
        router.replace("/login");
        return;
      }

      // Prevent saving another account's loaded profile.
      if (user.id !== accountId) {
        throw new Error(
          "Your signed-in account has changed. Please reload this page."
        );
      }

      const { error: profileError } =
        await supabase.from("profiles").upsert(
          {
            id: user.id,
            full_name: cleanFullName,
            email: user.email ?? email,
            selected_skills: selectedSkills,
            target_role: selectedRole.id,
          },
          { onConflict: "id" }
        );

      if (profileError) {
        throw profileError;
      }

      profileWasSaved = true;

      // Keep the original auth metadata update.
      const { error: metadataError } =
        await supabase.auth.updateUser({
          data: {
            full_name: cleanFullName,
          },
        });

      if (metadataError) {
        throw metadataError;
      }

      setMessage(
        "Profile saved successfully. Returning to your dashboard..."
      );

      setIsSaved(true);
    } catch (error) {
      if (profileWasSaved) {
        setErrorMessage(
          `Your career profile was saved, but account name synchronization failed. Please try saving again. ${getErrorText(
            error,
            ""
          )}`
        );
      } else {
        setErrorMessage(
          getErrorText(
            error,
            "Unable to save your profile. Please try again."
          )
        );
      }
    } finally {
      setIsSaving(false);
    }
  }

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">

        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-cyan-400" />

          <p className="mt-5 text-slate-400">
            Loading your profile...
          </p>

        </div>

      </main>
    );
  }

  // Prevent editing an incomplete profile after load failure.

  if (!hasLoadedProfile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">

        <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900/60 p-8 text-center">

          <h1 className="text-2xl font-black">
            Unable to Load Profile
          </h1>

          <p
            role="alert"
            className="mt-4 text-sm leading-relaxed text-red-300"
          >
            {errorMessage ||
              "Please sign in to access your profile."}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">

            <button
              type="button"
              onClick={() => window.location.reload()}
              className={smallButtonClassName}
            >
              Try Again
            </button>

            <a
              href="/dashboard"
              className={smallButtonClassName}
            >
              Back to Dashboard
            </a>

          </div>

        </div>

      </main>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* HEADER */}

      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">

        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-8">

          <a
            href="/dashboard"
            className="flex items-center gap-3"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-cyan-400 text-lg font-black">
              S
            </div>

            <div>

              <p className="text-lg font-black">
                SkillSync{" "}
                <span className="text-indigo-400">
                  AI
                </span>
              </p>

              <p className="text-xs text-slate-500">
                Edit Profile
              </p>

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

      {/* MAIN CONTENT */}

      <section className="relative overflow-hidden px-5 pb-16 pt-12 md:px-8">

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_5%,rgba(79,70,229,0.24),transparent_32%),radial-gradient(circle_at_85%_18%,rgba(6,182,212,0.14),transparent_28%)]" />

        <div className="relative mx-auto max-w-6xl">

          {/* PAGE TITLE */}

          <div className="mb-10">

            <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
              Profile Settings
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
              Update Your Career Profile
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
              Keep your name, current skills, and target
              role up to date. Your previous analysis
              history will stay unchanged.
            </p>

          </div>

          {/* PROFILE STATISTICS */}

          <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">

            {[
              {
                label: "Career Paths",
                value: careerRoles.length,
                color: "text-indigo-300",
              },
              {
                label: "Available Skills",
                value: availableSkills.length,
                color: "text-cyan-300",
              },
              {
                label: "Selected Skills",
                value: selectedSkills.length,
                color: "text-emerald-300",
              },
              {
                label: "Target Role",
                value: selectedRole?.title ?? "Not Selected",
                color: "text-amber-300",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="min-w-0 rounded-2xl border border-white/10 bg-slate-900/60 p-4 md:p-5"
              >

                <p
                  className={`wrap-break-word text-xl font-black sm:text-2xl ${stat.color}`}
                >
                  {stat.value}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {stat.label}
                </p>

              </div>
            ))}

          </div>

          <form
            onSubmit={handleSave}
            className="space-y-8"
          >

            {/* ====================================== */}
            {/* ACCOUNT DETAILS                        */}
            {/* ====================================== */}

            <section className={sectionClassName}>

              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                <div>

                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
                    Basic Details
                  </p>

                  <h2 className="mt-2 text-2xl font-black">
                    Your Account
                  </h2>

                </div>

                <span className="w-fit rounded-full border border-emerald-400/25 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                  Cloud profile loaded
                </span>

              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">

                <label className="block">

                  <span className="mb-2 block text-sm font-semibold text-slate-200">
                    Full name
                  </span>

                  <input
                    id="edit-profile-name"
                    name="fullName"
                    type="text"
                    value={fullName}
                    onChange={(event) =>
                      setFullName(event.target.value)
                    }
                    placeholder="Your name"
                    autoComplete="name"
                    required
                    disabled={isBusy}
                    className={inputClassName}
                  />

                </label>

                <label className="block">

                  <span className="mb-2 block text-sm font-semibold text-slate-200">
                    Email
                  </span>

                  <input
                    id="edit-profile-email"
                    name="email"
                    type="email"
                    value={email}
                    autoComplete="off"
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-slate-400 outline-none"
                  />

                  <span className="mt-2 block text-xs text-slate-500">
                    Email is linked to your signed-in
                    account and cannot be edited here.
                  </span>

                </label>

              </div>

            </section>

            {/* ====================================== */}
            {/* STEP 1 - SELECT SKILLS                 */}
            {/* ====================================== */}

            <section className={sectionClassName}>

              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                <div>

                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
                    Step 1
                  </p>

                  <h2 className="mt-2 text-2xl font-black">
                    Select Your Skills
                  </h2>

                  <p className="mt-2 text-sm text-slate-400">
                    Search and select the skills that you
                    currently have.
                  </p>

                </div>

                <span className="w-fit rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-300">
                  {selectedSkills.length} Selected
                </span>

              </div>

              {/* SELECTED SKILLS */}

              {selectedSkills.length > 0 && (
                <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-400/4 p-5">

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <p className="text-sm font-bold text-cyan-300">
                      Your Selected Skills (
                      {selectedSkills.length})
                    </p>

                    <button
                      type="button"
                      onClick={clearSelectedSkills}
                      disabled={isBusy}
                      className="text-xs font-semibold text-red-300 transition hover:text-red-200 disabled:opacity-50"
                    >
                      Clear All
                    </button>

                  </div>

                  <div className="mt-4 flex max-h-52 flex-wrap gap-2 overflow-y-auto">

                    {selectedSkills.map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        disabled={isBusy}
                        aria-label={`Remove ${skill}`}
                        className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-300 transition hover:border-red-400/40 hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"
                      >
                        {skill} ×
                      </button>
                    ))}

                  </div>

                </div>
              )}

              {/* SEARCH AND CATEGORY */}

              <div className="mt-6 grid gap-4 sm:grid-cols-2">

                <div>

                  <label
                    htmlFor="profile-skill-search"
                    className="mb-2 block text-sm font-semibold text-slate-400"
                  >
                    Search Skills
                  </label>

                  <input
                    id="profile-skill-search"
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
                    disabled={isBusy}
                    className={inputClassName}
                  />

                </div>

                <div>

                  <label
                    htmlFor="profile-skill-category"
                    className="mb-2 block text-sm font-semibold text-slate-400"
                  >
                    Skill Category
                  </label>

                  <select
                    id="profile-skill-category"
                    value={skillCategory}
                    onChange={(event) => {
                      setSkillCategory(event.target.value);
                      setSkillLimit(INITIAL_SKILL_LIMIT);
                    }}
                    disabled={isBusy}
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
                  className="text-xs text-slate-400"
                >
                  Showing {visibleSkills.length} of{" "}
                  {filteredSkills.length} skills
                </p>

                {(skillSearch ||
                  skillCategory !== "all") && (
                  <button
                    type="button"
                    onClick={resetSkillFilters}
                    disabled={isBusy}
                    className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 disabled:opacity-50"
                  >
                    Clear Filters
                  </button>
                )}

              </div>

              {/* AVAILABLE SKILLS */}

              {visibleSkills.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-3">

                  {visibleSkills.map((skill) => {
                    const isSelected =
                      selectedSkills.includes(skill);

                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        disabled={isBusy}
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
                <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/50 p-8 text-center">

                  <h3 className="font-bold">
                    No Skills Found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Try another keyword or category.
                  </p>

                  <button
                    type="button"
                    onClick={resetSkillFilters}
                    disabled={isBusy}
                    className={`mt-4 ${smallButtonClassName}`}
                  >
                    Reset Filters
                  </button>

                </div>
              )}

              {/* SHOW MORE SKILLS */}

              <div className="mt-6 flex flex-wrap justify-center gap-3">

                {skillLimit < filteredSkills.length && (
                  <button
                    type="button"
                    onClick={() =>
                      setSkillLimit(
                        (currentLimit) =>
                          currentLimit + INITIAL_SKILL_LIMIT
                      )
                    }
                    disabled={isBusy}
                    className={smallButtonClassName}
                  >
                    Show More Skills (
                    {filteredSkills.length -
                      visibleSkills.length}{" "}
                    remaining)
                  </button>
                )}

                {skillLimit > INITIAL_SKILL_LIMIT && (
                  <button
                    type="button"
                    onClick={() =>
                      setSkillLimit(INITIAL_SKILL_LIMIT)
                    }
                    disabled={isBusy}
                    className={smallButtonClassName}
                  >
                    Show Less
                  </button>
                )}

              </div>

            </section>

            {/* ====================================== */}
            {/* STEP 2 - TARGET ROLE                   */}
            {/* ====================================== */}

            <section className={sectionClassName}>

              <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-300">
                Step 2
              </p>

              <h2 className="mt-2 text-2xl font-black">
                Choose Your Target Role
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Explore {careerRoles.length} career paths
                and choose your target role for weighted
                skill matching.
              </p>

              {/* CURRENT TARGET ROLE */}

              {selectedRole ? (
                <div className="mt-6 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 p-5">

                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                    Current Target Role
                  </p>

                  <h3 className="mt-2 text-xl font-black text-white">
                    {selectedRole.title}
                  </h3>

                  <p className="mt-2 text-xs font-semibold text-indigo-300">
                    {getCareerCategoryLabel(
                      selectedRole.id
                    )}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {selectedRole.description}
                  </p>

                  <p className="mt-3 text-xs text-cyan-300">
                    {selectedRole.requiredSkills.length}{" "}
                    required skills
                  </p>

                </div>
              ) : targetRole ? (
                <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-300">
                  Your previously saved target role is no
                  longer available. Please choose a new role
                  before saving.
                </div>
              ) : null}

              {/* SEARCH CAREERS */}

              <div className="mt-6 grid gap-4 sm:grid-cols-2">

                <div>

                  <label
                    htmlFor="profile-role-search"
                    className="mb-2 block text-sm font-semibold text-slate-400"
                  >
                    Search Careers
                  </label>

                  <input
                    id="profile-role-search"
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
                    disabled={isBusy}
                    className={inputClassName}
                  />

                </div>

                <div>

                  <label
                    htmlFor="profile-role-category"
                    className="mb-2 block text-sm font-semibold text-slate-400"
                  >
                    Career Category
                  </label>

                  <select
                    id="profile-role-category"
                    value={roleCategory}
                    onChange={(event) => {
                      setRoleCategory(event.target.value);
                      setRoleLimit(INITIAL_ROLE_LIMIT);
                    }}
                    disabled={isBusy}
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
                  className="text-xs text-slate-400"
                >
                  Showing {visibleRoles.length} of{" "}
                  {filteredRoles.length} careers
                </p>

                {(roleSearch ||
                  roleCategory !== "all") && (
                  <button
                    type="button"
                    onClick={resetRoleFilters}
                    disabled={isBusy}
                    className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 disabled:opacity-50"
                  >
                    Clear Filters
                  </button>
                )}

              </div>

              {/* CAREER CARDS */}

              {visibleRoles.length > 0 ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                  {visibleRoles.map((role) => {
                    const isSelected =
                      targetRole === role.id;

                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => selectRole(role.id)}
                        disabled={isBusy}
                        aria-pressed={isSelected}
                        className={`rounded-2xl border p-5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          isSelected
                            ? "border-indigo-400 bg-indigo-500/10 shadow-[0_12px_35px_rgba(99,102,241,0.16)]"
                            : "border-white/10 bg-slate-950 hover:border-cyan-400/40 hover:bg-white/3"
                        }`}
                      >

                        <div className="flex items-start justify-between gap-3">

                          <p className="text-lg font-black text-white">
                            {role.title}
                          </p>

                          {isSelected && (
                            <span className="font-bold text-cyan-300">
                              ✓
                            </span>
                          )}

                        </div>

                        <p className="mt-2 text-xs font-semibold text-indigo-300">
                          {getCareerCategoryLabel(role.id)}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-slate-400">
                          {role.description}
                        </p>

                        <p className="mt-4 text-xs text-slate-500">
                          {role.requiredSkills.length}{" "}
                          required skills
                        </p>

                      </button>
                    );
                  })}

                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/50 p-8 text-center">

                  <h3 className="font-bold">
                    No Careers Found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Try another keyword or category.
                  </p>

                  <button
                    type="button"
                    onClick={resetRoleFilters}
                    disabled={isBusy}
                    className={`mt-4 ${smallButtonClassName}`}
                  >
                    Reset Filters
                  </button>

                </div>
              )}

              {/* SHOW MORE CAREERS */}

              <div className="mt-6 flex flex-wrap justify-center gap-3">

                {roleLimit < filteredRoles.length && (
                  <button
                    type="button"
                    onClick={() =>
                      setRoleLimit(
                        (currentLimit) =>
                          currentLimit + INITIAL_ROLE_LIMIT
                      )
                    }
                    disabled={isBusy}
                    className={smallButtonClassName}
                  >
                    Show More Careers (
                    {filteredRoles.length -
                      visibleRoles.length}{" "}
                    remaining)
                  </button>
                )}

                {roleLimit > INITIAL_ROLE_LIMIT && (
                  <button
                    type="button"
                    onClick={() =>
                      setRoleLimit(INITIAL_ROLE_LIMIT)
                    }
                    disabled={isBusy}
                    className={smallButtonClassName}
                  >
                    Show Less
                  </button>
                )}

              </div>

              {/* RECOMMENDED SKILLS */}

              {selectedRole && (
                <div className="mt-7 rounded-2xl border border-indigo-400/20 bg-indigo-500/6 p-5">

                  <h3 className="text-lg font-bold text-indigo-300">
                    Recommended Skills for{" "}
                    {selectedRole.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    These are the required skills for
                    your target career. Only select the
                    skills you already have.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">

                    {targetRoleSkills.map((skill) => {
                      const isSelected =
                        selectedSkills.includes(skill.name);

                      return (
                        <button
                          key={skill.name}
                          type="button"
                          onClick={() =>
                            toggleSkill(skill.name)
                          }
                          disabled={isBusy}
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

                  <div className="mt-6">

                    <div className="mb-3 flex items-center justify-between gap-3">

                      <p className="text-xs text-slate-400">
                        Required Skills Selected
                      </p>

                      <p className="text-xs font-bold text-cyan-300">
                        {matchedTargetSkills} /{" "}
                        {targetRoleSkills.length}
                      </p>

                    </div>

                    <div
                      role="progressbar"
                      aria-label="Required skills selected"
                      aria-valuenow={matchedTargetSkills}
                      aria-valuemin={0}
                      aria-valuemax={
                        targetRoleSkills.length || 1
                      }
                      className="h-2 overflow-hidden rounded-full bg-slate-950"
                    >

                      <div
                        className="h-full rounded-full bg-linear-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
                        style={{
                          width: `${
                            targetRoleSkills.length > 0
                              ? (
                                  matchedTargetSkills /
                                  targetRoleSkills.length
                                ) * 100
                              : 0
                          }%`,
                        }}
                      />

                    </div>

                  </div>

                </div>
              )}

            </section>

            {/* ====================================== */}
            {/* SAVE SUMMARY                           */}
            {/* ====================================== */}

            <section className="rounded-2xl border border-cyan-400/15 bg-cyan-400/4 p-5">

              <h3 className="text-lg font-bold text-white">
                Profile Summary
              </h3>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">

                <div>

                  <p className="text-xs text-slate-500">
                    Full Name
                  </p>

                  <p className="mt-2 wrap-break-word font-semibold text-white">
                    {fullName.trim() || "Not Entered"}
                  </p>

                </div>

                <div>

                  <p className="text-xs text-slate-500">
                    Selected Skills
                  </p>

                  <p className="mt-2 font-semibold text-cyan-300">
                    {selectedSkills.length} Skills
                  </p>

                </div>

                <div>

                  <p className="text-xs text-slate-500">
                    Target Career
                  </p>

                  <p className="mt-2 wrap-break-word font-semibold text-indigo-300">
                    {selectedRole?.title || "Not Selected"}
                  </p>

                </div>

              </div>

              <p className="mt-5 text-xs leading-relaxed text-slate-500">
                Saving your profile will update your
                current career information. Previous
                analysis history will not be deleted or
                recalculated.
              </p>

            </section>

            {/* ERROR MESSAGE */}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-2xl border border-red-400/30 bg-red-400/10 px-5 py-4 text-sm text-red-300"
              >
                {errorMessage}
              </div>
            )}

            {/* SUCCESS MESSAGE */}

            {message && (
              <div
                role="status"
                className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-5 py-4 text-sm text-emerald-300"
              >
                {message}
              </div>
            )}

            {/* ACTION BUTTONS */}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                disabled={isBusy}
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-center font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  isBusy ||
                  !fullName.trim() ||
                  selectedSkills.length === 0 ||
                  !selectedRole
                }
                className="rounded-xl bg-linear-to-r from-indigo-500 to-blue-500 px-6 py-3 font-bold text-white transition hover:-translate-y-0.5 hover:shadow-[0_15px_40px_rgba(99,102,241,0.4)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {isSaved
                  ? "Profile Saved"
                  : isSaving
                    ? "Saving Changes..."
                    : "Save Profile Changes"}
              </button>

            </div>

          </form>

        </div>

      </section>

    </main>
  );
}