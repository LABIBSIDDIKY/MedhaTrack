# MedhaTrack — Round 1 Prototype (Frontend Only)

> **Round 1 Status Notice:** This repository (`medhatrack-frontend`) is a **Round 1 frontend prototype** running on React client-side state (`PrototypeStore`) and seeded local mock data (`mockDatabase.ts`). Backend services, persistent cloud databases, authentication servers, and production Row-Level Security (RLS) are **not implemented in this build** and are planned for Round 2.

MedhaTrack is an academic management, assessment, and learning-outcome analytics frontend prototype designed for educational institutions in Bangladesh. Built with strict role isolation, structured institutional ID encoding, first-attempt mastery integrity, and interactive visual analytics, MedhaTrack separates genuine student understanding from retake practice and teacher lecture delivery.

## Team Members

| # | Name |
| :--- | :--- |
| 1 | Saiful Siddiky Labib |
| 2 | Rehan Khadem |
| 3 | Md Shah Naohaj Khan |
| 4 | Sarhan Saad |

## Table of Contents

- [Team Members](#team-members)
- [Core Architectural Pillars](#core-architectural-pillars)
- [Institutional ID Encoding System](#institutional-id-encoding-system)
- [Portal & Feature Breakdown](#portal--feature-breakdown)
- [Academic Integrity & Analytics Engine](#academic-integrity--analytics-engine)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Demo Credentials](#demo-credentials)
- [Project Guidelines](#project-guidelines)
- [AI Tools & Development Disclosure](#ai-tools--development-disclosure)
- [Roadmap (Post-Round 1)](#roadmap-post-round-1)
- [License](#license)

---

## Core Architectural Pillars

- **Multi-Tier Institutional Support (School, College, University):** Supports primary/secondary schools (KG through Class 10 / SSC), higher secondary colleges (Classes 11–12 / HSC), and universities (Undergraduate & Postgraduate) within a unified schema and ID validation engine.
- **Strict Role Separation (`/student`, `/teacher`, `/admin`):**
  - Students and teachers sign in via the public portal (`/login`) using structured numeric institutional IDs.
  - Administrators operate in a detached console (`/admin`) gated by an Employee ID (`EMP-YYYY-SSSS`), with zero exam authoring and zero admin gamification.
- **First-Attempt Mastery vs. Retake Isolation:**
  - Only a student's original (first) attempt counts toward primary subject understanding, class grade distributions, and competitive leaderboards.
  - Authorized retakes are recorded separately as **Improved Score** so students can practice without skewing cohort analytics.
- **Teacher Delivery vs. Student Mastery Decoupling:**
  - Marking lectures as delivered tracks curriculum pacing independently from student exam outcomes.

---

## Institutional ID Encoding System

In this Round 1 frontend build, MedhaTrack validates and parses structured institutional identifiers client-side upon sign-in and account provisioning (`src/utils/idCodes.ts`):

### 1. Student Institutional ID — 13 Digits (`YYYY L GG CC RRRR`)

| Segment | Digits | Description | Valid Values |
| :--- | :--- | :--- | :--- |
| `YYYY` | 4 | Admission / Enrollment Year | `1990` – `2099` (e.g., `2024`) |
| `L` | 1 | Institution Level Code | `1` = School, `2` = College, `3` = University |
| `GG` | 2 | Group or Department Code | `01` – `30` (e.g., `01` = Science, `02` = Commerce, `21` = CSE, `23` = SE) |
| `CC` | 2 | Class or Degree Level | `00` = KG, `01–10` = School, `11–12` = College, `13` = Undergrad, `14` = Postgrad |
| `RRRR` | 4 | Student Roll / Serial Number | `0001` – `9999` |

*Example:* `2024321130001` → Admission Year `2024` • University (`3`) • Dept `21` (CSE) • Undergraduate (`13`) • Roll `0001`.

### 2. Teacher Mentor Code — 7 Digits (`L GG SSSS`)

| Segment | Digits | Description | Valid Values |
| :--- | :--- | :--- | :--- |
| `L` | 1 | Institution Level Code | `1` = School, `2` = College, `3` = University |
| `GG` | 2 | Group or Department Code | `01` – `30` |
| `SSSS` | 4 | Faculty Serial Number | `0001` – `9999` |

*Example:* `3210001` → University (`3`) • Dept `21` (CSE) • Mentor Serial `0001`.

### 3. Admin Employee ID (`EMP-YYYY-SSSS`)

- **Format:** `EMP-` followed by a 4-digit appointment year and a 4-digit employee serial (e.g., `EMP-2024-0001`).

---

## Portal & Feature Breakdown

> **Note:** As a Round 1 frontend prototype, all interactive workflows run locally in browser memory (`PrototypeStore`) using seeded mock data (`mockDatabase.ts`).

### Public Routes (`/`, `/login`, `/contact`)
- **Landing Page (`/`):** Interactive overview of MedhaTrack's multi-tier architecture, grading rules, and one-click portal previews.
- **Role-Aware Sign-In (`/login`):** Real-time ID structure parser (detects 13-digit Student vs. 7-digit Teacher codes), password policy checklist (10+ characters, uppercase, lowercase, and digit), and quick-fill Bangladeshi demo presets.
- **Contact & Support (`/contact`):** Institutional inquiry UI and direct WhatsApp support action.

### Student Portal (`/student/*`)
- **Dashboard (`/student/dashboard`):** KPI overview cards, enrolled course progress, upcoming assessments, and recent activity.
- **Enrolled Subjects (`/student/subjects`):** Hierarchical `Year → Semester → Subject` view with automatic Regular vs. Cross-Cohort enrollment tagging.
- **Learning Progress (`/student/progress`):** Subject-wise first-attempt mastery bars, original vs. retake comparisons, and institutional grade point mappings.
- **Assessment Hub & Timed Exam Engine (`/student/exams`, `/student/exams/:examId/take`, `/student/exams/:examId/result`):**
  - Live countdown timer with automatic timeout submission.
  - Supports MCQ, True/False, Short Answer (auto-graded against accepted keys), and Long Answer (queued for manual teacher review).
  - Interactive Question Palette with **Flag for Review**, **Skip Question**, and pre-submit confirmation modal.
  - Post-submission breakdown with answer disclosure and explanations.
- **Lecture Notes & Past Question Bank (`/student/notes`, `/student/past-questions`):** Scoped access to lecture materials and filterable past Midterm/Final exam archives.
- **Attendance Tracker (`/student/attendance`):** Lecture-by-lecture status (`Present`, `Late`, `Absent`) and weighted attendance percentage.
- **Leaderboards & Achievements (`/student/leaderboard`, `/student/achievements`):** Competition-ranked individual and combined standings plus 10 frontend-simulated achievement milestones.
- **Profile Settings (`/student/profile`):** Editable contact info, study focus, location, bio, and avatar while keeping Full Name, Institutional ID, and Role locked.

### Detached Admin Console (`/admin`)
- **Isolated Authentication Gate:** Requires valid `EMP-YYYY-SSSS` ID and strong password (client-side prototype validation).
- **User Provisioning & ID Generator:** Live interactive generator for 13-digit Student IDs, 7-digit Teacher Codes, and Admin Employee IDs, plus account role governance.
- **Cross-Cohort Enrollment Manager:** Enroll students from any year or semester into target subjects with automatic cross-cohort classification.
- **Read-Only Leaderboard & Policy Oversight:** Configure student visibility of teacher leaderboards (`Full Visibility`, `Top Highlights Only`, `Faculty & Admin Only`), student window modes (`Top 10 + Neighborhood` or `Full Ranked List`), and institutional `Late` attendance weights (`0.0 – 1.0`).

---

## Academic Integrity & Analytics Engine

### 10-Band Institutional Grading Scale (`src/utils/gradingScale.ts`)

| Grade | Percentage Range | Grade Point |
| :--- | :--- | :--- |
| `A+` | 80–100% | 4.00 |
| `A` | 75–79% | 3.75 |
| `A-` | 70–74% | 3.50 |
| `B+` | 65–69% | 3.25 |
| `B` | 60–64% | 3.00 |
| `B-` | 55–59% | 2.75 |
| `C+` | 50–54% | 2.50 |
| `C` | 45–49% | 2.25 |
| `D` | 40–44% | 2.00 |
| `F` | 0–39% | 0.00 |

### Competition Ranking (`1, 2, 3, 3, 5`) (`src/utils/metrics.ts`)
- **Primary sort:** First-attempt percentage score (or normalized cohort score for teachers).
- **Tie-breaker 1:** Faster completion time (measured client-side in this Round 1 frontend prototype).
- **Tie-breaker 2:** Earlier finalization timestamp; exact ties share rank and skip subsequent rank numbers.

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework & Language** | React 18, TypeScript 5 |
| **Build Tool & Routing** | Vite 6, React Router DOM v6 |
| **Styling & Design System** | Tailwind CSS, Custom Glassmorphism Surfaces, Light/Dark Theme Engine |
| **Animations & Icons** | Motion (`motion/react`), Lucide React, `react-countup` |
| **Data Visualization** | Recharts (`PieChart`, `BarChart`, `LineChart`, `ResponsiveContainer`) |
| **State Management** | Client-Side React Context (`PrototypeStore`) with Seeded Mock Data (`mockDatabase.ts`) |

---

## Project Structure

```text
medhatrack-frontend/
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx                    # Main router & portal isolation boundaries
    ├── index.css                  # Theme tokens, glass panels & fluid utilities
    ├── vite-env.d.ts              # Vite import.meta.env type declarations
    ├── components/
    │   ├── charts/                # AttendanceDonutChart, ClassGradePieChart, ClassTrendChart, StudentGradeBarChart
    │   ├── common/                # MetricPrimitives, Modal, ProfileEditorCard, SearchInput, ThemeToggle
    │   ├── exam/                  # ExamTimer, QuestionPalette, QuestionRenderer, SubmitConfirmationModal
    │   ├── layout/                # AppShell (responsive sidebar & portal switcher)
    │   └── leaderboard/           # LeaderboardPodium, LeaderboardTable
    ├── context/
    │   ├── PrototypeStore.tsx     # Centralized frontend state, role actions & active session switching
    │   └── ThemeContext.tsx       # Persistent Light/Dark mode provider
    ├── data/
    │   └── mockDatabase.ts        # Bangladeshi University, College & School seed dataset
    ├── pages/
    │   ├── admin/                 # AdminConsolePage (/admin)
    │   ├── public/                # LandingPage, LoginPage, ContactUsPage
    │   ├── shared/                # LeaderboardPage, AchievementsPage
    │   ├── student/               # Dashboard, Subjects, Progress, ExamsHub, ExamTake, ExamResult, Notes, PastQuestions, Attendance, Profile
    │   └── teacher/               # Dashboard, Subjects, SubjectWorkspace, Students, StudentProfileView, ExamCreator, Grading, PastQuestions, Attendance, Analytics, Settings
    ├── types/
    │   └── medhatrack.ts          # Core TypeScript domain models & interfaces
    └── utils/
        ├── examGrading.ts         # Objective auto-grading & submission builder
        ├── gradingScale.ts        # 10-band institutional grade & pie slice builder
        ├── grouping.ts            # Year -> Semester -> Subject & cross-cohort classifiers
        ├── idCodes.ts             # 13-digit Student, 7-digit Teacher & EMP ID generators/parsers
        ├── metrics.ts             # Understanding, weighted attendance & competition ranking engine
        ├── motion.ts              # Shared Motion transition presets
        └── search.ts              # Normalized name & archive search utilities