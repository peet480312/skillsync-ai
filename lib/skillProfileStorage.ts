export type SavedSkillProfile = {
  name: string;
  email: string;
  selectedSkills: string[];
  selectedRoleId: string;
  hasAnalyzed: boolean;
  savedAt: string;
};

const STORAGE_KEY = "skillsync-ai-profile-v1";

export function saveSkillProfile(
  profile: Omit<SavedSkillProfile, "savedAt">,
) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const profileWithDate: SavedSkillProfile = {
      ...profile,
      savedAt: new Date().toISOString(),
    };

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(profileWithDate),
    );

    return true;
  } catch {
    return false;
  }
}

export function loadSkillProfile(): SavedSkillProfile | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const savedData = window.localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return null;
    }

    const parsedData = JSON.parse(savedData) as Partial<SavedSkillProfile>;

    if (
      !Array.isArray(parsedData.selectedSkills) ||
      typeof parsedData.selectedRoleId !== "string"
    ) {
      return null;
    }

    return {
      name: typeof parsedData.name === "string" ? parsedData.name : "",
      email: typeof parsedData.email === "string" ? parsedData.email : "",
      selectedSkills: parsedData.selectedSkills,
      selectedRoleId: parsedData.selectedRoleId,
      hasAnalyzed: Boolean(parsedData.hasAnalyzed),
      savedAt: typeof parsedData.savedAt === "string" ? parsedData.savedAt : "",
    };
  } catch {
    return null;
  }
}

export function clearSkillProfile() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}