# SkillSync AI — Career Matching Platform

![Project version](https://img.shields.io/badge/project-v2.0-6366f1)
![Next.js](https://img.shields.io/badge/Next.js-16.5.3-000000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7.3-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.7-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3.0-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20Database-3ECF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployment-Vercel-000000?logo=vercel)

**A full-stack portfolio project for Computer Engineering & AI that helps users explore IT career paths, identify skill gaps, and prioritize their learning goals.**

[Live Demo](https://skillsync-ai-henna.vercel.app) · [Source Code](https://github.com/peet480312/skillsync-ai)

## Overview

SkillSync AI compares self-reported skills with predefined career requirements using a transparent weighted scoring algorithm.

Users can explore suitable careers, identify missing skills, receive prioritized learning recommendations, and save their results to a personal account.

Version 2.0 focuses on free IT career matching as the first phase of the project.

| Career paths | Available skills | Scoring method |
| --- | --- | --- |
| 27 | 168 | Weighted skill matching |

## Key Features

- **Skill selection:** Search, filter by category, and select skills across multiple categories.
- **Career matching:** Calculate a weighted match score for a selected target role and compare available career paths.
- **Skill gap analysis:** Identify matched and missing skills with their relative importance.
- **Learning recommendations:** Prioritize missing skills based on role requirements and weights.
- **Guest mode:** Try skill analysis without an account, with local saving.
- **Authentication:** Email-based sign-up, sign-in, sign-out, and password recovery through Supabase Auth.
- **Cloud profiles:** Save and update personal skills and target career information.
- **Personal dashboard:** Review current career matches and summary statistics, including latest, highest, and average saved scores.
- **Career exploration:** Compare the current profile against 27 available career paths.
- **Analysis history:** Search, filter, sort, inspect, and delete saved analyses.
- **Historical results:** Display original saved analysis results rather than recalculating them from the current profile.
- **Responsive interface:** Dark-themed layouts designed for desktop and mobile screens.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Application framework | Next.js 16.5.3 (App Router) |
| UI library | React 19.2.7 |
| Programming language | TypeScript 5.7.3 |
| Styling | Tailwind CSS 4.3.0 |
| Runtime used in development | Node.js 24.16.0 |
| Package manager | npm |
| Database | Supabase / PostgreSQL |
| Authentication | Supabase Auth |
| Database authorization | PostgreSQL Row Level Security (RLS) |
| Client-side storage | Browser Local Storage |
| Icons | Lucide React |
| Hosting | Vercel |
| Version control | Git and GitHub |

## How Skill Matching Works

1. Select the skills you currently have.
2. Choose a target career role.
3. Compare the selected skills against the role's predefined requirements.
4. Sum the weights of matched skills and divide by the total required skill weight.
5. Display the match score, missing skills, and learning recommendations.

```text
Match Score (%) = (Matched Skill Weight / Total Required Skill Weight) × 100
```

Role weights are normalized to 100 points.

Skills outside a role's requirements do not increase its match score.

### Example: AI Engineer

| Required skill | Weight | Selected |
| --- | ---: | --- |
| Python | 25 | Yes |
| Machine Learning | 25 | Yes |
| TensorFlow | 15 | No |
| Docker | 15 | Yes |
| API | 10 | Yes |
| Model Deployment | 10 | Yes |
| **Total** | **100** | **85 matched points** |

The resulting match score is **85%**.

TensorFlow is identified as a missing skill worth 15 points. Adding it would increase the score to 100% under this role definition.

The matching engine is rule-based and does not require a trained machine learning model or a generative AI service.

Scores reflect self-reported skills and predefined weights. They do not guarantee job readiness or employment.

## System Architecture

```mermaid
flowchart TD
    U[User] --> W[Next.js / React Web Application]

    W --> M[Weighted Skill Matching]
    M --> D[Career Roles and Skill Categories]
    M --> S[Match Score and Recommendations]

    W --> G[Guest Mode / Local Storage]

    W --> A[Supabase Auth]
    W --> DB[Supabase PostgreSQL]

    A -. User Identity .-> DB

    DB --> P[profiles]
    DB --> H[skill_analyses]

    R[Row Level Security] -. Access Policies .-> P
    R -. Access Policies .-> H
```

## Project Structure

Selected application files and directories:

```text
skillsync-ai/
├── app/
│   ├── dashboard/
│   │   └── page.tsx
│   ├── login/
│   │   └── page.tsx
│   ├── privacy/
│   │   └── page.tsx
│   ├── profile/
│   │   └── page.tsx
│   ├── reset-password/
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── skillsync/
│   │   ├── CTASection.tsx
│   │   ├── FeatureSection.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── HowItWorksSection.tsx
│   │   ├── JobMatchPreview.tsx
│   │   ├── Navbar.tsx
│   │   └── SkillInputSection.tsx
│   └── ui/
├── data/
│   ├── careerCategories.ts
│   └── careerRoles.ts
├── hooks/
├── lib/
│   ├── supabase/
│   │   └── client.ts
│   ├── matchSkills.ts
│   ├── skillProfileStorage.ts
│   ├── skillSyncRepository.ts
│   └── utils.ts
├── public/
│   ├── apple-icon.png
│   ├── favicon.ico
│   ├── icon-dark-32x32.png
│   ├── icon-light-32x32.png
│   └── icon.svg
├── styles/
├── .gitignore
├── components.json
├── next.config.mjs
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── test-career-matching.cjs
├── tsconfig.json
└── README.md
```

## Database and Security

The application uses two main public database tables:

| Table | Purpose |
| --- | --- |
| `profiles` | User profile, selected skills, and current target role |
| `skill_analyses` | Saved analysis scores, skill matches, missing skills, and recommendations |

Both tables have Row Level Security (RLS) enabled.

The access policies restrict authenticated users to their own data:

| Operation | `profiles` | `skill_analyses` |
| --- | --- | --- |
| Select | Own records | Own records |
| Insert | Own records | Own records |
| Update | Own records | Not granted to authenticated users |
| Delete | Not granted to authenticated users | Own records |

Additional database security measures include:

- Restricted anonymous access to application database tables.
- Ownership-based access policies using authenticated user IDs.
- Automatic profile creation through a database trigger.
- Automatic RLS activation for new tables within the tested scope.
- Restricted direct execution privileges for sensitive trigger functions.
- Separation of personal profiles and saved analysis history.
- Environment variables for Supabase client configuration.

Database security tests were conducted to verify guest restrictions, cross-account access prevention, and trigger behavior.

These measures reduce unauthorized access risks within the tested scope but do not constitute a comprehensive security audit.

## Getting Started

The hosted demo is the simplest way to explore SkillSync AI.

To run the application locally, follow the steps below.

### Prerequisites

- Node.js (development environment tested with v24.16.0)
- npm
- Git
- Supabase project for authentication and cloud functionality

### 1. Clone the repository

```bash
git clone https://github.com/peet480312/skillsync-ai.git
cd skillsync-ai
```

### 2. Install dependencies

Install the dependencies using the existing npm lockfile.

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the corresponding values from your Supabase project.

| Environment variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser-safe Supabase publishable key |

Never commit `.env.local` or expose secret keys and service-role keys in client-side code.

### 4. Configure Supabase

For authentication and cloud functionality, configure your Supabase project with:

- The `profiles` table.
- The `skill_analyses` table.
- Required Row Level Security policies.
- Email authentication.
- Automatic user profile creation.
- Authentication redirect URLs.

For local development, allow the required localhost redirect URLs.

For production deployment, configure the Site URL to match your deployed application and allow the corresponding authentication redirect URLs.

The original production application uses:

```text
https://skillsync-ai-henna.vercel.app
https://skillsync-ai-henna.vercel.app/login
https://skillsync-ai-henna.vercel.app/reset-password
```

Use your own deployed domain when configuring an independent instance.

A standalone database initialization script is not currently documented in this repository. Independent setup of cloud functionality requires matching the existing database configuration.

### 5. Run the development server

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

### 6. Build for production

```bash
npm run build
```

### 7. Start the production server

After completing a successful production build:

```bash
npm run start
```

## Testing and Validation

The project includes `test-career-matching.cjs` for career matching tests.

Run the test script after installing the project dependencies:

```bash
node test-career-matching.cjs
```

The following scenarios were manually exercised during v2.0 validation:

| Area | Validation |
| --- | --- |
| Weighted matching | Partial and complete skill matches, including 85% and 100% AI Engineer examples |
| Skill selection | Search, filtering, and selection across categories |
| Additional skills | Skills outside the target role do not increase its match score |
| Authentication | Account creation, sign-in, sign-out, and password recovery |
| Cloud profiles | User profile creation, loading, and saved skill retrieval |
| Career dashboard | Current target match, best career match, and dashboard statistics |
| History management | Search, filter, sort, detail view, and deletion |
| Historical results | Original saved scores remain separate from current profile calculations |
| Responsive UI | Desktop and selected mobile screens, including a 320px viewport |
| Database security | RLS ownership policies, guest restrictions, and cross-account access tests |
| Database triggers | Automatic profile creation and automatic RLS activation |
| Deployment | GitHub main branch deployed successfully to Vercel |

### Automated Test Results

| Metric | Result |
| --- | ---: |
| Career roles validated | 27 |
| Available skills | 168 |
| Skill combinations tested | 19,136 |
| Total automated checks | 19,315 |
| Passed checks | 19,315 |
| Failed checks | 0 |
| Test pass rate | 100% |

### Dependency Security

The dependencies were reviewed and updated during the v2.0.0 release preparation.

| Security check | Recorded result |
| --- | --- |
| Vulnerabilities before remediation | 11 |
| Critical vulnerabilities remaining | 0 |
| High vulnerabilities remaining | 0 |
| Moderate vulnerabilities remaining | 0 |
| npm audit | 0 vulnerabilities |
| npm audit --omit=dev | 0 vulnerabilities |
| TypeScript validation | Passed |
| Production build | Passed |

Unused Zod and Hook Form resolver dependencies were removed, and Next.js was updated to version 16.5.3.

Audit results reflect the known vulnerabilities reported at the time of testing and do not guarantee complete application security.


### Database Security Validation

| Security check | Recorded result |
| --- | --- |
| RLS enabled on application tables | Pass |
| Guest database access restrictions | Pass |
| Cross-account profile reading | Blocked |
| Cross-account analysis reading | Blocked |
| Cross-account profile modification | Blocked |
| Cross-account analysis deletion | Blocked |
| Unauthorized profile insertion | Blocked |
| Unauthorized analysis insertion | Blocked |
| Restricted direct trigger function execution | Pass |
| Automatic RLS activation | Pass |

At the end of the recorded database security checks, Supabase Security Advisor reported:

| Category | Result |
| --- | --- |
| Errors | 0 |
| Warnings | 1 |
| Informational suggestions | 0 |

The remaining warning was related to disabled leaked password protection.

These results reflect the recorded validation scenarios only and are not a guarantee that the application is free of security vulnerabilities.

## Deployment

The application is deployed on Vercel and connected to the GitHub repository.

```text
Local Development
        ↓
Git Commit
        ↓
GitHub Repository (main)
        ↓
Vercel Deployment
        ↓
Production Application
```

Production environment variables must be configured separately in the Vercel project settings.

**Live application:** [SkillSync AI](https://skillsync-ai-henna.vercel.app)

## Roadmap

### Phase 1 — Free IT Career Matching

Implemented and deployed as a portfolio MVP.

- 27 IT career paths.
- 168 available skills.
- Weighted skill matching.
- Skill gap analysis.
- Priority learning recommendations.
- Guest analysis.
- Email authentication.
- Cloud profile management.
- Personal career dashboard.
- Analysis history management.
- Responsive interface.
- Database access control and security validation.

### Phase 2 — Career Platform Expansion

Planned future development:

- Expand into additional career domains.
- Increase the number of supported career paths and skills.
- Refine career requirements and skill weights.
- Improve personalized learning recommendations.
- Enhance career exploration and comparison features.
- Explore skill proficiency assessment.

### Future Development

Potential features for future versions:

- Personalized learning roadmaps.
- Career progression tracking.
- Optional advanced features.
- AI-assisted recommendations.
- Additional career and skill data integrations.

Future features are subject to development scope and validation.

## Limitations

- Skills are self-reported and are not independently assessed.
- The current matching engine uses predefined rules and weighted requirements.
- Career requirements and weights are not derived from live job-market data.
- A high match score does not certify professional competency or guarantee employment.
- Historical scores may reflect different career requirements or skill selections.
- The current career dataset focuses on IT-related roles.
- Independent cloud setup requires additional database configuration.
- Security validation is limited to the recorded test scenarios.

## Author

**Nontaphat Petgorn**

Computer Engineering & AI Student<br>
Walailak University

Interests:

- Full-Stack Web Development
- Software Engineering
- Artificial Intelligence
- Database Systems
- Web Application Development

[GitHub Profile](https://github.com/peet480312)

---

**SkillSync AI v2.0 — Discover Your Career Matches.**