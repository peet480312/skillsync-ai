import { supabase } from "@/lib/supabase/client";

export type CloudProfile = {
  full_name: string | null;
  email: string | null;
  selected_skills: string[];
  target_role: string | null;
};

export type ProfileToSave = {
  fullName: string;
  selectedSkills: string[];
  targetRole: string;
};

export type AnalysisToSave = {
  selectedSkills: string[];
  targetRole: string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  recommendations: string[];
};

async function getSignedInUser() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  const user = session?.user ?? null;

  if (!user) {
    throw new Error("Please sign in before saving data online.");
  }

  return user;
}

export async function loadProfileFromCloud(): Promise<CloudProfile | null> {
  const user = await getSignedInUser();

  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, email, selected_skills, target_role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function saveProfileToCloud({
  fullName,
  selectedSkills,
  targetRole,
}: ProfileToSave) {
  const user = await getSignedInUser();

  const fallbackName =
    typeof user.user_metadata.full_name === "string"
      ? user.user_metadata.full_name
      : "";

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      full_name: fullName.trim() || fallbackName || null,
      email: user.email ?? null,
      selected_skills: selectedSkills,
      target_role: targetRole,
    },
    {
      onConflict: "id",
    },
  );

  if (error) {
    throw error;
  }
}

export async function saveAnalysisToCloud({
  selectedSkills,
  targetRole,
  matchScore,
  matchedSkills,
  missingSkills,
  recommendations,
}: AnalysisToSave) {
  const user = await getSignedInUser();

  const { error } = await supabase.from("skill_analyses").insert({
    user_id: user.id,
    selected_skills: selectedSkills,
    target_role: targetRole,
    match_score: matchScore,
    matched_skills: matchedSkills,
    missing_skills: missingSkills,
    recommendations,
  });

  if (error) {
    throw error;
  }
}