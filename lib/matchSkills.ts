import type {
  CareerRole,
  RoleSkill,
  SkillPriority,
} from "@/data/careerRoles";

export type MatchResult = {
  percentage: number;
  totalWeight: number;
  matchedWeight: number;
  matchedSkills: RoleSkill[];
  missingSkills: RoleSkill[];
};

export function calculateWeightedMatch(
  role: CareerRole,
  selectedSkills: string[],
): MatchResult {
  const selectedSkillSet = new Set(selectedSkills);

  const matchedSkills = role.requiredSkills.filter((skill) =>
    selectedSkillSet.has(skill.name),
  );

  const missingSkills = role.requiredSkills.filter(
    (skill) => !selectedSkillSet.has(skill.name),
  );

  const totalWeight = role.requiredSkills.reduce(
    (total, skill) => total + skill.weight,
    0,
  );

  const matchedWeight = matchedSkills.reduce(
    (total, skill) => total + skill.weight,
    0,
  );

  const percentage =
    totalWeight === 0 ? 0 : Math.round((matchedWeight / totalWeight) * 100);

  return {
    percentage,
    totalWeight,
    matchedWeight,
    matchedSkills,
    missingSkills,
  };
}

export function getMatchStatus(matchPercentage: number) {
  if (matchPercentage >= 85) {
    return "Strong Match";
  }

  if (matchPercentage >= 60) {
    return "Good Match";
  }

  if (matchPercentage >= 40) {
    return "Developing Match";
  }

  return "More Skills Needed";
}

export function getPriorityLabel(priority: SkillPriority) {
  if (priority === "critical") {
    return "Critical";
  }

  if (priority === "important") {
    return "Important";
  }

  return "Supporting";
}