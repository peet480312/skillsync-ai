export type SkillPriority = "critical" | "important" | "supporting";

export type RoleSkill = {
  name: string;
  weight: number;
  priority: SkillPriority;
};

export type CareerRole = {
  id: string;
  title: string;
  description: string;
  requiredSkills: RoleSkill[];
};

export const availableSkills = [
  "Python",
  "Machine Learning",
  "TensorFlow",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Next.js",
  "SQL",
  "Data Visualization",
  "Git",
  "Docker",
  "API",
  "Node.js",
  "Database",
  "System Design",
  "Model Deployment",
];

export const careerRoles: CareerRole[] = [
  {
    id: "ai-engineer",
    title: "AI Engineer",
    description:
      "Build, deploy, and maintain machine learning models and AI-powered applications.",
    requiredSkills: [
      { name: "Python", weight: 25, priority: "critical" },
      { name: "Machine Learning", weight: 25, priority: "critical" },
      { name: "TensorFlow", weight: 15, priority: "important" },
      { name: "Docker", weight: 15, priority: "important" },
      { name: "API", weight: 10, priority: "supporting" },
      { name: "Model Deployment", weight: 10, priority: "important" },
    ],
  },
  {
    id: "frontend-developer",
    title: "Frontend Developer",
    description:
      "Create responsive and modern user interfaces for web applications.",
    requiredSkills: [
      { name: "React", weight: 25, priority: "critical" },
      { name: "TypeScript", weight: 20, priority: "critical" },
      { name: "Next.js", weight: 20, priority: "important" },
      { name: "Tailwind CSS", weight: 15, priority: "important" },
      { name: "Git", weight: 10, priority: "supporting" },
      { name: "API", weight: 10, priority: "supporting" },
    ],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    description:
      "Analyze datasets, create reports, and turn data into useful business insights.",
    requiredSkills: [
      { name: "SQL", weight: 25, priority: "critical" },
      { name: "Python", weight: 25, priority: "critical" },
      { name: "Data Visualization", weight: 20, priority: "important" },
      { name: "Database", weight: 15, priority: "important" },
      { name: "API", weight: 10, priority: "supporting" },
      { name: "Git", weight: 5, priority: "supporting" },
    ],
  },
];