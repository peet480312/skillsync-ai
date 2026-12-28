import { availableSkills, careerRoles } from "@/data/careerRoles";

// ==========================================
// TYPES
// ==========================================

export type CareerCategory = {
  id: string;
  label: string;
  roleIds: string[];
};

// ==========================================
// CAREER CATEGORIES
// ==========================================

export const careerCategories: CareerCategory[] = [
  {
    id: "frontend",
    label: "Frontend & Web",
    roleIds: [
      "frontend-developer",
      "web-developer",
    ],
  },
  {
    id: "backend",
    label: "Backend & Full Stack",
    roleIds: [
      "backend-developer",
      "full-stack-developer",
      "java-backend-developer",
    ],
  },
  {
    id: "ai-data",
    label: "AI, Data & Database",
    roleIds: [
      "ai-engineer",
      "data-analyst",
      "data-scientist",
      "data-engineer",
      "machine-learning-engineer",
      "business-intelligence-developer",
      "database-administrator",
    ],
  },
  {
    id: "mobile",
    label: "Mobile Development",
    roleIds: [
      "mobile-developer",
      "android-developer",
      "ios-developer",
    ],
  },
  {
    id: "cloud-devops",
    label: "Cloud & DevOps",
    roleIds: [
      "cloud-engineer",
      "devops-engineer",
    ],
  },
  {
    id: "cybersecurity-network",
    label: "Cybersecurity & Networking",
    roleIds: [
      "cybersecurity-analyst",
      "network-engineer",
    ],
  },
  {
    id: "software-qa",
    label: "Software Engineering & QA",
    roleIds: [
      "software-engineer",
      "qa-engineer",
      "software-tester",
      "system-analyst",
    ],
  },
  {
    id: "design",
    label: "UI/UX & Design",
    roleIds: [
      "ui-ux-designer",
    ],
  },
  {
    id: "game-embedded",
    label: "Game & Embedded Systems",
    roleIds: [
      "game-developer",
      "embedded-systems-developer",
    ],
  },
  {
    id: "it-support",
    label: "IT Support",
    roleIds: [
      "it-support",
    ],
  },
];

// ==========================================
// CATEGORY OPTIONS
// ==========================================

export const categoryOptions = [
  {
    id: "all",
    label: "All Categories",
  },
  ...careerCategories,
  {
    id: "other",
    label: "Other",
  },
];

// ==========================================
// GET CAREER CATEGORY ID
// ==========================================

export function getCareerCategoryId(
  roleId: string
): string {
  return (
    careerCategories.find((category) =>
      category.roleIds.includes(roleId)
    )?.id ?? "other"
  );
}

// ==========================================
// GET CAREER CATEGORY LABEL
// ==========================================

export function getCareerCategoryLabel(
  roleId: string
): string {
  const categoryId = getCareerCategoryId(roleId);

  return (
    categoryOptions.find(
      (category) => category.id === categoryId
    )?.label ?? "Other"
  );
}

// ==========================================
// GET CAREERS IN CATEGORY
// ==========================================

export function getCareersInCategory(
  categoryId: string
) {
  if (categoryId === "all") {
    return careerRoles;
  }

  return careerRoles.filter(
    (role) =>
      getCareerCategoryId(role.id) === categoryId
  );
}

// ==========================================
// GET SKILLS IN CATEGORY
// ==========================================

export function getSkillsInCategory(
  categoryId: string
): string[] {
  if (categoryId === "all") {
    return availableSkills;
  }

  const matchingRoles =
    getCareersInCategory(categoryId);

  const matchingSkills = new Set(
    matchingRoles.flatMap((role) =>
      role.requiredSkills.map(
        (skill) => skill.name
      )
    )
  );

  if (categoryId === "other") {
    const assignedSkills = new Set(
      careerRoles.flatMap((role) =>
        role.requiredSkills.map(
          (skill) => skill.name
        )
      )
    );

    return availableSkills.filter(
      (skill) =>
        matchingSkills.has(skill) ||
        !assignedSkills.has(skill)
    );
  }

  return availableSkills.filter(
    (skill) => matchingSkills.has(skill)
  );
}

// ==========================================
// GET CAREER CATEGORY STATISTICS
// ==========================================

export function getCareerCategoryStatistics() {
  return careerCategories.map((category) => ({
    id: category.id,
    label: category.label,
    careerCount: getCareersInCategory(
      category.id
    ).length,
    skillCount: getSkillsInCategory(
      category.id
    ).length,
  }));
}