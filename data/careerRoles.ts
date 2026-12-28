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

// Helper function for creating career roles
function role(
  id: string,
  title: string,
  description: string,
  skills: [string, number, SkillPriority][]
): CareerRole {
  return {
    id,
    title,
    description,
    requiredSkills: skills.map(([name, weight, priority]) => ({
      name,
      weight,
      priority,
    })),
  };
}

// ==========================================
// CAREER ROLES - COMPUTER & IT
// ==========================================

export const careerRoles: CareerRole[] = [

  // 1. AI Engineer
  role(
    "ai-engineer",
    "AI Engineer",
    "Build, deploy, and maintain machine learning models and AI-powered applications.",
    [
      ["Python", 25, "critical"],
      ["Machine Learning", 25, "critical"],
      ["TensorFlow", 15, "important"],
      ["Docker", 15, "important"],
      ["API", 10, "supporting"],
      ["Model Deployment", 10, "important"],
    ]
  ),

  // 2. Frontend Developer
  role(
    "frontend-developer",
    "Frontend Developer",
    "Create responsive and modern user interfaces for web applications.",
    [
      ["React", 25, "critical"],
      ["TypeScript", 20, "critical"],
      ["Next.js", 20, "important"],
      ["Tailwind CSS", 15, "important"],
      ["Git", 10, "supporting"],
      ["API", 10, "supporting"],
    ]
  ),

  // 3. Data Analyst
  role(
    "data-analyst",
    "Data Analyst",
    "Analyze datasets, create reports, and turn data into useful business insights.",
    [
      ["SQL", 25, "critical"],
      ["Python", 25, "critical"],
      ["Data Visualization", 20, "important"],
      ["Database", 15, "important"],
      ["API", 10, "supporting"],
      ["Git", 5, "supporting"],
    ]
  ),

  // 4. Backend Developer
  role(
    "backend-developer",
    "Backend Developer",
    "Build server-side services and reliable APIs using a Node.js-oriented stack.",
    [
      ["Node.js", 15, "critical"],
      ["JavaScript", 15, "critical"],
      ["API", 15, "critical"],
      ["SQL", 15, "critical"],
      ["Database", 10, "important"],
      ["Authentication", 10, "important"],
      ["Express.js", 5, "supporting"],
      ["Unit Testing", 5, "supporting"],
      ["Docker", 5, "supporting"],
      ["Git", 5, "supporting"],
    ]
  ),

  // 5. Full Stack Developer
  role(
    "full-stack-developer",
    "Full Stack Developer",
    "Develop user interfaces and server-side services across a web application.",
    [
      ["JavaScript", 15, "critical"],
      ["HTML", 10, "important"],
      ["CSS", 10, "important"],
      ["React", 10, "important"],
      ["Node.js", 15, "critical"],
      ["API", 10, "important"],
      ["SQL", 10, "important"],
      ["TypeScript", 10, "important"],
      ["Git", 5, "supporting"],
      ["Web Security", 5, "supporting"],
    ]
  ),

  // 6. Software Engineer
  role(
    "software-engineer",
    "Software Engineer",
    "Design, implement, test, and maintain software systems.",
    [
      ["Programming Fundamentals", 15, "critical"],
      ["Data Structures", 15, "critical"],
      ["Algorithms", 15, "critical"],
      ["Object-Oriented Programming", 15, "critical"],
      ["System Design", 10, "important"],
      ["Unit Testing", 10, "important"],
      ["Git", 5, "supporting"],
      ["Debugging", 5, "supporting"],
      ["Design Patterns", 5, "supporting"],
      ["Software Development Lifecycle", 5, "supporting"],
    ]
  ),

  // 7. Mobile Developer
  role(
    "mobile-developer",
    "Mobile Developer",
    "Create mobile applications using a cross-platform development stack.",
    [
      ["Flutter", 20, "critical"],
      ["Dart", 15, "critical"],
      ["Mobile UI Development", 15, "critical"],
      ["State Management", 10, "important"],
      ["API", 10, "important"],
      ["Mobile Testing", 10, "important"],
      ["App Deployment", 5, "supporting"],
      ["Local Storage", 5, "supporting"],
      ["Git", 5, "supporting"],
      ["Mobile Accessibility", 5, "supporting"],
    ]
  ),

  // 8. Game Developer
  role(
    "game-developer",
    "Game Developer",
    "Build interactive games with a Unity-oriented development workflow.",
    [
      ["Unity", 20, "critical"],
      ["C#", 20, "critical"],
      ["Game Programming", 15, "critical"],
      ["Game Physics", 10, "important"],
      ["Game Design", 10, "important"],
      ["3D Mathematics", 5, "supporting"],
      ["Animation", 5, "supporting"],
      ["Performance Optimization", 5, "supporting"],
      ["Debugging", 5, "supporting"],
      ["Git", 5, "supporting"],
    ]
  ),

  // 9. Data Scientist
  role(
    "data-scientist",
    "Data Scientist",
    "Use statistics and machine learning to investigate data and build predictive models.",
    [
      ["Python", 15, "critical"],
      ["Statistics", 20, "critical"],
      ["Machine Learning", 20, "critical"],
      ["SQL", 10, "important"],
      ["Pandas", 10, "important"],
      ["NumPy", 5, "supporting"],
      ["Data Cleaning", 5, "supporting"],
      ["Model Evaluation", 5, "supporting"],
      ["Data Visualization", 5, "supporting"],
      ["Experimental Design", 5, "supporting"],
    ]
  ),

  // 10. Data Engineer
  role(
    "data-engineer",
    "Data Engineer",
    "Build data pipelines and manage reliable data infrastructure.",
    [
      ["SQL", 20, "critical"],
      ["Python", 15, "critical"],
      ["ETL/ELT", 15, "critical"],
      ["Data Modeling", 10, "important"],
      ["Data Warehousing", 10, "important"],
      ["Apache Spark", 10, "important"],
      ["Apache Airflow", 5, "supporting"],
      ["Data Quality", 5, "supporting"],
      ["Cloud Computing", 5, "supporting"],
      ["Git", 5, "supporting"],
    ]
  ),

  // 11. Machine Learning Engineer
  role(
    "machine-learning-engineer",
    "Machine Learning Engineer",
    "Train, evaluate, deploy, and monitor machine learning systems.",
    [
      ["Python", 15, "critical"],
      ["Machine Learning", 20, "critical"],
      ["Deep Learning", 10, "important"],
      ["PyTorch", 10, "important"],
      ["Model Evaluation", 10, "important"],
      ["Model Deployment", 10, "important"],
      ["MLOps", 10, "important"],
      ["Docker", 5, "supporting"],
      ["Model Monitoring", 5, "supporting"],
      ["Git", 5, "supporting"],
    ]
  ),

  // 12. Cybersecurity Analyst
  role(
    "cybersecurity-analyst",
    "Cybersecurity Analyst",
    "Monitor security events, assess risks, and support incident response.",
    [
      ["Networking", 15, "critical"],
      ["Network Security", 15, "critical"],
      ["Security Monitoring", 15, "critical"],
      ["Incident Response", 15, "critical"],
      ["Linux", 10, "important"],
      ["SIEM", 10, "important"],
      ["Vulnerability Assessment", 5, "supporting"],
      ["Threat Analysis", 5, "supporting"],
      ["Identity and Access Management", 5, "supporting"],
      ["Security Risk Assessment", 5, "supporting"],
    ]
  ),

  // 13. DevOps Engineer
  role(
    "devops-engineer",
    "DevOps Engineer",
    "Automate software delivery and maintain reliable deployment pipelines.",
    [
      ["Linux", 15, "critical"],
      ["CI/CD", 20, "critical"],
      ["Docker", 15, "critical"],
      ["Kubernetes", 15, "critical"],
      ["Infrastructure as Code", 10, "important"],
      ["Git", 5, "supporting"],
      ["Shell Scripting", 5, "supporting"],
      ["Monitoring and Logging", 5, "supporting"],
      ["Cloud Computing", 5, "supporting"],
      ["Terraform", 5, "supporting"],
    ]
  ),

  // 14. Cloud Engineer
  role(
    "cloud-engineer",
    "Cloud Engineer",
    "Design and operate secure, reliable cloud infrastructure.",
    [
      ["Cloud Computing", 20, "critical"],
      ["Cloud Networking", 15, "critical"],
      ["Linux", 10, "important"],
      ["AWS", 10, "important"],
      ["Identity and Access Management", 10, "important"],
      ["Infrastructure as Code", 10, "important"],
      ["Cloud Security", 10, "important"],
      ["Monitoring and Logging", 5, "supporting"],
      ["Disaster Recovery", 5, "supporting"],
      ["Cloud Cost Optimization", 5, "supporting"],
    ]
  ),

  // 15. UI/UX Designer
  role(
    "ui-ux-designer",
    "UI/UX Designer",
    "Research user needs and design accessible, usable digital interfaces.",
    [
      ["User Research", 15, "critical"],
      ["Interaction Design", 15, "critical"],
      ["Visual Design", 15, "critical"],
      ["Figma", 15, "critical"],
      ["Wireframing", 10, "important"],
      ["Prototyping", 10, "important"],
      ["Usability Testing", 10, "important"],
      ["Accessibility", 5, "supporting"],
      ["Design Systems", 5, "supporting"],
    ]
  ),

  // 16. QA Engineer
  role(
    "qa-engineer",
    "QA Engineer",
    "Build quality assurance processes and automated software tests.",
    [
      ["Test Design", 15, "critical"],
      ["Test Automation", 20, "critical"],
      ["API Testing", 15, "critical"],
      ["Test Strategy", 15, "critical"],
      ["JavaScript", 10, "important"],
      ["Playwright", 10, "important"],
      ["CI/CD", 5, "supporting"],
      ["Defect Reporting", 5, "supporting"],
      ["Git", 5, "supporting"],
    ]
  ),

  // 17. Software Tester
  role(
    "software-tester",
    "Software Tester",
    "Execute manual tests, document defects, and verify software behavior.",
    [
      ["Manual Testing", 20, "critical"],
      ["Test Design", 20, "critical"],
      ["Regression Testing", 15, "critical"],
      ["Defect Reporting", 15, "critical"],
      ["Exploratory Testing", 10, "important"],
      ["Functional Testing", 5, "supporting"],
      ["API Testing", 5, "supporting"],
      ["Postman", 5, "supporting"],
      ["Agile", 5, "supporting"],
    ]
  ),

  // 18. System Analyst
  role(
    "system-analyst",
    "System Analyst",
    "Translate business needs into system requirements and process designs.",
    [
      ["Requirements Analysis", 20, "critical"],
      ["Business Process Modeling", 15, "critical"],
      ["System Design", 15, "critical"],
      ["Stakeholder Communication", 15, "critical"],
      ["UML", 10, "important"],
      ["SQL", 5, "supporting"],
      ["Technical Documentation", 5, "supporting"],
      ["Agile", 5, "supporting"],
      ["Acceptance Criteria", 5, "supporting"],
      ["Feasibility Analysis", 5, "supporting"],
    ]
  ),

  // 19. Database Administrator
  role(
    "database-administrator",
    "Database Administrator",
    "Maintain database availability, performance, security, and recoverability.",
    [
      ["SQL", 20, "critical"],
      ["Database", 15, "critical"],
      ["Database Administration", 15, "critical"],
      ["Backup and Recovery", 15, "critical"],
      ["Query Optimization", 10, "important"],
      ["Database Security", 10, "important"],
      ["PostgreSQL", 5, "supporting"],
      ["Database Monitoring", 5, "supporting"],
      ["Replication", 5, "supporting"],
    ]
  ),

  // 20. IT Support
  role(
    "it-support",
    "IT Support",
    "Troubleshoot devices, operating systems, connectivity, and user issues.",
    [
      ["IT Troubleshooting", 20, "critical"],
      ["Windows Administration", 15, "critical"],
      ["Networking", 15, "critical"],
      ["Computer Hardware", 10, "important"],
      ["Help Desk Support", 10, "important"],
      ["Ticketing Systems", 10, "important"],
      ["Customer Support", 5, "supporting"],
      ["Linux", 5, "supporting"],
      ["Endpoint Security", 5, "supporting"],
      ["Technical Documentation", 5, "supporting"],
    ]
  ),

  // 21. Web Developer
  role(
    "web-developer",
    "Web Developer",
    "Build accessible websites using core web technologies and browser tools.",
    [
      ["HTML", 20, "critical"],
      ["CSS", 20, "critical"],
      ["JavaScript", 20, "critical"],
      ["Responsive Web Design", 10, "important"],
      ["Accessibility", 10, "important"],
      ["Browser DevTools", 5, "supporting"],
      ["Web Performance", 5, "supporting"],
      ["SEO Fundamentals", 5, "supporting"],
      ["Git", 5, "supporting"],
    ]
  ),

  // 22. Java Backend Developer
  role(
    "java-backend-developer",
    "Java Backend Developer",
    "Build backend services using Java and the Spring ecosystem.",
    [
      ["Java", 20, "critical"],
      ["Spring Boot", 20, "critical"],
      ["API", 15, "critical"],
      ["SQL", 10, "important"],
      ["Object-Oriented Programming", 10, "important"],
      ["Spring Security", 10, "important"],
      ["Hibernate", 5, "supporting"],
      ["JUnit", 5, "supporting"],
      ["Maven", 5, "supporting"],
    ]
  ),

  // 23. Android Developer
  role(
    "android-developer",
    "Android Developer",
    "Develop native Android applications using Kotlin and Android platform tools.",
    [
      ["Kotlin", 20, "critical"],
      ["Android SDK", 20, "critical"],
      ["Jetpack Compose", 15, "critical"],
      ["Mobile UI Development", 10, "important"],
      ["Android Studio", 10, "important"],
      ["API", 10, "important"],
      ["Coroutines", 5, "supporting"],
      ["Room Database", 5, "supporting"],
      ["Mobile Testing", 5, "supporting"],
    ]
  ),

  // 24. iOS Developer
  role(
    "ios-developer",
    "iOS Developer",
    "Develop native iOS applications using Swift and Apple platform tools.",
    [
      ["Swift", 20, "critical"],
      ["SwiftUI", 20, "critical"],
      ["Xcode", 15, "critical"],
      ["Mobile UI Development", 10, "important"],
      ["API", 10, "important"],
      ["UIKit", 10, "important"],
      ["Swift Concurrency", 5, "supporting"],
      ["Core Data", 5, "supporting"],
      ["Mobile Testing", 5, "supporting"],
    ]
  ),

  // 25. Network Engineer
  role(
    "network-engineer",
    "Network Engineer",
    "Configure, monitor, and troubleshoot computer networks.",
    [
      ["Networking", 15, "critical"],
      ["TCP/IP", 20, "critical"],
      ["Routing and Switching", 20, "critical"],
      ["Network Security", 10, "important"],
      ["Network Troubleshooting", 10, "important"],
      ["DNS and DHCP", 10, "important"],
      ["Network Monitoring", 5, "supporting"],
      ["VLANs", 5, "supporting"],
      ["VPN", 5, "supporting"],
    ]
  ),

  // 26. Business Intelligence Developer
  role(
    "business-intelligence-developer",
    "Business Intelligence Developer",
    "Build business dashboards and reporting models using a Power BI-oriented workflow.",
    [
      ["SQL", 20, "critical"],
      ["Data Modeling", 15, "critical"],
      ["Power BI", 20, "critical"],
      ["DAX", 10, "important"],
      ["Power Query", 10, "important"],
      ["Data Visualization", 10, "important"],
      ["Excel", 5, "supporting"],
      ["Business Reporting", 5, "supporting"],
      ["Data Quality", 5, "supporting"],
    ]
  ),

  // 27. Embedded Systems Developer
  role(
    "embedded-systems-developer",
    "Embedded Systems Developer",
    "Develop and test firmware for resource-constrained devices.",
    [
      ["C", 20, "critical"],
      ["Microcontrollers", 20, "critical"],
      ["Embedded Programming", 15, "critical"],
      ["C++", 10, "important"],
      ["Digital Electronics", 10, "important"],
      ["Embedded Debugging", 10, "important"],
      ["RTOS", 5, "supporting"],
      ["UART, SPI and I2C", 5, "supporting"],
      ["Git", 5, "supporting"],
    ]
  ),
];

// ==========================================
// LEGACY SKILLS
// Preserve existing saved user skills
// ==========================================

const legacySkills = [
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

// ==========================================
// AVAILABLE SKILLS
// Generate all skills automatically
// Remove duplicate skill names
// ==========================================

export const availableSkills: string[] = Array.from(
  new Set([
    ...legacySkills,
    ...careerRoles.flatMap((role) =>
      role.requiredSkills.map((skill) => skill.name)
    ),
  ])
);