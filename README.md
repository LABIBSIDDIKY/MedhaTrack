# MedhaTrack — Unified Academic Management & Learning Outcomes Analytics Platform

![React](https://img.shields.io/badge/React-18.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Supabase Ready](https://img.shields.io/badge/Backend-Supabase_Ready-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

**MedhaTrack** is a full-stack academic management, assessment, and learning-outcome analytics platform built for **School (SSC)**, **College (HSC)**, and **University** institutions in Bangladesh. Designed with strict role isolation, structured institutional ID encoding, first-attempt mastery integrity, and interactive visual analytics, MedhaTrack separates genuine student understanding from retake practice and teacher lecture delivery.

---

## Table of Contents

- [Core Architectural Pillars](#core-architectural-pillars)
- [Institutional ID Encoding System](#institutional-id-encoding-system)
- [Portal & Feature Breakdown](#portal--feature-breakdown)
- [Academic Integrity & Analytics Engine](#academic-integrity--analytics-engine)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Demo Credentials (University, College & School)](#demo-credentials-university-college--school)
- [Supabase Production Integration](#supabase-production-integration)
- [License](#license)

---

## Core Architectural Pillars

1. **Multi-Tier Institutional Support (`School`, `College`, `University`)**
   Supports primary/secondary schools (KG through Class 10 / SSC), higher secondary colleges (Classes 11–12 / HSC), and universities (Undergraduate & Postgraduate) within a single unified schema and ID validation engine.
2. **Strict Role Separation (`/student`, `/teacher`, `/admin`)**
   - Students and teachers authenticate via the public portal (`/login`) using numeric institutional IDs.
   - Administrators operate in a completely detached console (`/admin`) gated by an Employee ID (`EMP-YYYY-SSSS`), with zero exam authoring and zero admin gamification.
3. **First-Attempt Mastery vs. Retake Isolation**
   - Only a student's **original (first) attempt** counts toward primary subject understanding, class grade distributions, and competitive leaderboards.
   - Authorized retakes are recorded separately as **Improved Score** so students can practice without skewing cohort analytics.
4. **Teacher Delivery vs. Student Mastery Decoupling**
   - Marking lectures as delivered tracks curriculum pacing independently from student exam outcomes.

---

## Institutional ID Encoding System

MedhaTrack validates and parses structured institutional identifiers automatically upon sign-in and account provisioning (`src/utils/idCodes.ts`):

### 1. Student Institutional ID — 13 Digits (`YYYY L GG CC RRRR`)

| Segment | Digits | Description | Valid Values |
| :--- | :---: | :--- | :--- |
| **`YYYY`** | 4 | Admission / Enrollment Year | `1990` – `2099` (e.g., `2024`) |
| **`L`** | 1 | Institution Level Code | `1` = School, `2` = College, `3` = University |
| **`GG`** | 2 | Group or Department Code | `01` – `30` (e.g., `01` = Science, `02` = Commerce, `21` = CSE, `23` = SE) |
| **`CC`** | 2 | Class or Degree Level | `00` = KG, `01–10` = School, `11–12` = College, `13` = Undergrad, `14` = Postgrad |
| **`RRRR`** | 4 | Student Roll / Serial Number | `0001` – `9999` |

> **Example:** `2024321130001` → Admission Year `2024` • University (`3`) • Dept `21` (CSE) • Undergraduate (`13`) • Roll `0001`.

### 2. Teacher Mentor Code — 7 Digits (`L GG SSSS`)

| Segment | Digits | Description | Valid Values |
| :--- | :---: | :--- | :--- |
| **`L`** | 1 | Institution Level Code | `1` = School, `2` = College, `3` = University |
| **`GG`** | 2 | Group or Department Code | `01` – `30` |
| **`SSSS`** | 4 | Faculty Serial Number | `0001` – `9999` |

> **Example:** `3210001` → University (`3`) • Dept `21` (CSE) • Mentor Serial `0001`.

### 3. Admin Employee ID (`EMP-YYYY-SSSS`)

- Format: `EMP-` followed by a 4-digit appointment year and a 4-digit employee serial (e.g., `EMP-2024-0001`).

---

## Portal & Feature Breakdown

### Public Routes (`/`, `/login`, `/contact`)
- **Landing Page (`/`)**: Interactive overview of MedhaTrack's multi-tier architecture, grading rules, and one-click portal previews.
- **Role-Aware Sign-In (`/login`)**: Real-time ID structure parser (detects 13-digit Student vs. 7-digit Teacher codes), password policy checklist (`10+` characters, uppercase, lowercase, and digit), and quick-fill Bangladeshi demo presets.
- **Contact & Support (`/contact`)**: Integrated inquiry form (Web3Forms-ready) and direct institutional WhatsApp support action.

### Student Portal (`/student/*`)
- **Dashboard (`/student/dashboard`)**: KPI overview cards, enrolled course progress, upcoming assessments, and recent activity.
- **Enrolled Subjects (`/student/subjects`)**: Hierarchical **Year → Semester → Subject** view with automatic `Regular` vs. `Cross-Cohort` enrollment tagging.
- **Learning Progress (`/student/progress`)**: Subject-wise first-attempt mastery bars, original vs. retake comparisons, and institutional grade point mappings.
- **Assessment Hub & Timed Exam Engine (`/student/exams`, `/student/exams/:examId/take`, `/student/exams/:examId/result`)**:
  - Live countdown timer with automatic timeout submission.
  - Supports **MCQ**, **True/False**, **Short Answer** (auto-graded against accepted keys), and **Long Answer** (queued for manual teacher review).
  - Interactive **Question Palette** with *Flag for Review*, *Skip Question*, and pre-submit confirmation modal.
  - Post-submission breakdown with answer disclosure and explanations.
- **Lecture Notes & Past Question Bank (`/student/notes`, `/student/past-questions`)**: Scoped access to lecture PDFs and filterable past Midterm/Final exam archives.
- **Attendance Tracker (`/student/attendance`)**: Lecture-by-lecture status (`Present`, `Late`, `Absent`) and weighted attendance percentage.
- **Leaderboards & Achievements (`/student/leaderboard`, `/student/achievements`)**: Competition-ranked individual and combined standings plus 10 server-verified achievement badges.
- **Profile Settings (`/student/profile`)**: Editable contact info, study focus, location, bio, and avatar while keeping Full Name, Institutional ID, and Role locked.

### Teacher Portal (`/teacher/*`)
- **Faculty Dashboard (`/teacher/dashboard`)**: Assigned course metrics, pending manual grading alerts, and lecture completion summary.
- **Subject Workspace (`/teacher/subjects`, `/teacher/subjects/:courseId`)**: Create lectures, toggle lecture delivery status, and upload, replace, or delete lecture note PDFs.
- **Student Roster & Profile View (`/teacher/students`, `/teacher/students/:studentId`)**: Inspect enrolled students across assigned sections, cross-cohort status, attendance rates, and exam performance.
- **Exam Authoring Studio (`/teacher/assessments/new`)**: Build multi-format exams (`MCQ`, `True/False`, `Short`, `Long`) with custom duration, retake permissions, retake duration, and post-submit answer/explanation visibility toggles.
- **Manual Grading Queue (`/teacher/grading`)**: Review and score student long-answer submissions with written feedback that dynamically recalculates attempt totals.
- **Past Question Archive & Attendance (`/teacher/past-questions`, `/teacher/attendance`)**: Upload/manage previous exam papers and record individual or bulk lecture attendance (`Present`, `Late`, `Absent`).
- **Subject Analytics (`/teacher/analytics`)**: Per-class 10-band grade distribution pie charts, cohort trend comparisons, attendance donut charts, and the official grading scale table.

### Detached Admin Console (`/admin`)
- **Isolated Authentication Gate**: Requires valid `EMP-YYYY-SSSS` ID and strong password.
- **User Provisioning & ID Generator**: Live interactive generator for 13-digit Student IDs, 7-digit Teacher Codes, and Admin Employee IDs, plus account role governance.
- **Cross-Cohort Enrollment Manager**: Enroll students from any year or semester into target subjects with automatic cross-cohort classification.
- **Read-Only Leaderboard & Policy Oversight**: Configure student visibility of teacher leaderboards (`Full Visibility`, `Top Highlights Only`, `Faculty & Admin Only`), student window modes (`Top 10 + Neighborhood` or `Full Ranked List`), and institutional `Late` attendance weights (`0.0 – 1.0`).

---

## Academic Integrity & Analytics Engine

- **10-Band Institutional Grading Scale (`src/utils/gradingScale.ts`)**:
  - `A+` (`80–100%`, `4.00`), `A` (`75–79%`, `3.75`), `A-` (`70–74%`, `3.50`), `B+` (`65–69%`, `3.25`), `B` (`60–64%`, `3.00`), `B-` (`55–59%`, `2.75`), `C+` (`50–54%`, `2.50`), `C` (`45–49%`, `2.25`), `D` (`40–44%`, `2.00`), `F` (`0–39%`, `0.00`).
- **Competition Ranking (`1, 2, 3, 3, 5`) (`src/utils/metrics.ts`)**:
  - Primary sort by first-attempt percentage score (or normalized cohort score for teachers).
  - Tie-breaker 1: Faster server-verified completion time (`serverElapsedSeconds`).
  - Tie-breaker 2: Earlier finalization timestamp; exact ties share rank and skip subsequent rank numbers.

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework & Language** | React 18, TypeScript 5 |
| **Build Tool & Routing** | Vite 6, React Router DOM v6 |
| **Styling & Design System** | Tailwind CSS, Custom Glassmorphism Surfaces, Light/Dark Theme Engine |
| **Animations & Icons** | Motion (`motion/react`), Lucide React, `react-countup` |
| **Data Visualization** | Recharts (`PieChart`, `BarChart`, `LineChart`, `ResponsiveContainer`) |
| **State & Backend Target** | React Context (`PrototypeStore`) → Supabase (Auth, PostgreSQL + RLS, Private Storage) |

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
    ├── App.tsx                         # Main router & portal isolation boundaries
    ├── index.css                       # Theme tokens, glass panels & fluid utilities
    ├── vite-env.d.ts                   # Vite import.meta.env type declarations
    ├── components/
    │   ├── charts/                     # AttendanceDonutChart, ClassGradePieChart, ClassTrendChart, StudentGradeBarChart
    │   ├── common/                     # MetricPrimitives, Modal, ProfileEditorCard, SearchInput, ThemeToggle
    │   ├── exam/                       # ExamTimer, QuestionPalette, QuestionRenderer, SubmitConfirmationModal
    │   ├── layout/                     # AppShell (responsive sidebar & portal switcher)
    │   └── leaderboard/                # LeaderboardPodium, LeaderboardTable
    ├── context/
    │   ├── PrototypeStore.tsx          # Centralized state, role actions & active session switching
    │   └── ThemeContext.tsx            # Persistent Light/Dark mode provider
    ├── data/
    │   └── mockDatabase.ts             # Bangladeshi University, College & School seed dataset
    ├── pages/
    │   ├── admin/                      # AdminConsolePage (/admin)
    │   ├── public/                     # LandingPage, LoginPage, ContactUsPage
    │   ├── shared/                     # LeaderboardPage, AchievementsPage
    │   ├── student/                    # Dashboard, Subjects, Progress, ExamsHub, ExamTake, ExamResult, Notes, PastQuestions, Attendance, Profile
    │   └── teacher/                    # Dashboard, Subjects, SubjectWorkspace, Students, StudentProfileView, ExamCreator, Grading, PastQuestions, Attendance, Analytics, Settings
    ├── types/
    │   └── medhatrack.ts               # Core TypeScript domain models & interfaces
    └── utils/
        ├── examGrading.ts              # Objective auto-grading & submission builder
        ├── gradingScale.ts             # 10-band institutional grade & pie slice builder
        ├── grouping.ts                 # Year -> Semester -> Subject & cross-cohort classifiers
        ├── idCodes.ts                  # 13-digit Student, 7-digit Teacher & EMP ID generators/parsers
        ├── metrics.ts                  # Understanding, weighted attendance & competition ranking engine
        ├── motion.ts                   # Shared Motion transition presets
        └── search.ts                   # Normalized name & archive search utilities
```

---

## Getting Started

### Prerequisites
- **Node.js** `18.0+` and **npm** `9.0+`

### 1. Install Dependencies

```bash
git clone [https://github.com/LABIBSIDDIKY/medhatrack-frontend.git](https://github.com/LABIBSIDDIKY/medhatrack-frontend.git)
cd medhatrack-frontend
npm install
```

### 2. Configure Environment Variables (Optional for Local Prototype)

Create a `.env.local` file in the root directory when connecting Supabase or Web3Forms:

```env
VITE_SUPABASE_URL=[https://your-project-ref.supabase.co](https://your-project-ref.supabase.co)
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

VITE_ENABLE_WEB3FORMS=false
VITE_WEB3FORMS_ACCESS_KEY=your-web3forms-key
```

### 3. Run Development Server & Production Build

```bash
# Start local development server at http://localhost:5173
npm run dev

# Type-check and build optimized production bundle
npm run build
```

> **Windows PowerShell Note:** If script execution is restricted on Windows, run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once before running `npm run dev`.

---

## Demo Credentials (University, College & School)

All public student and teacher demo accounts accept any valid password meeting the 10-character policy (e.g., `MedhaTrack2026`). The Admin console (`/admin`) uses `AdminSecure2026`.

| Institution Tier | Role | Name | User / Employee ID | Demo Password |
| :--- | :--- | :--- | :--- | :--- |
| **University (`3`)** | Student | Tahmid Hasan (CSE) | `2024321130001` | `MedhaTrack2026` |
| **University (`3`)** | Teacher | Dr. Sadia Sultana (CSE) | `3210001` | `MedhaTrack2026` |
| **College (`2`)** | Student | Ayesha Siddika (HSC Science) | `2025201120001` | `MedhaTrack2026` |
| **College (`2`)** | Teacher | Prof. Nasrin Akter (HSC Science) | `2010001` | `MedhaTrack2026` |
| **School (`1`)** | Student | Rafiul Karim (SSC Class 10) | `2025101100001` | `MedhaTrack2026` |
| **School (`1`)** | Teacher | Md. Rezaul Karim (SSC Science) | `1010001` | `MedhaTrack2026` |
| **Administration** | Admin | Zahidul Hasan (`/admin`) | `EMP-2024-0001` | `AdminSecure2026` |

---

## Supabase Production Integration

To transition from the local `PrototypeStore` to a live Supabase backend:

1. **Client Setup**: Install `@supabase/supabase-js` and initialize `src/lib/supabase.ts` using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. **PostgreSQL Schema & RLS**: Provision tables matching `src/types/medhatrack.ts` (`profiles`, `courses`, `teacher_courses`, `student_courses`, `lectures`, `lecture_notes`, `attendance`, `exams`, `questions`, `exam_attempts`, `previous_questions`, `achievements`, `institution_settings`) with Row-Level Security policies enforcing role boundaries and locking `full_name`, `institutional_id`, and `role`.
3. **Authentication Lookup**: Map institutional IDs (`2024321130001`, `3210001`, `EMP-2024-0001`) to account emails via a server-side RPC/Edge Function prior to calling `supabase.auth.signInWithPassword`.
4. **Private File Storage**: Store lecture notes, past question PDFs, and avatars in private Supabase Storage buckets (`lecture-notes`, `past-questions`, `avatars`) served via time-limited `createSignedUrl` links.

---

## License

This project is licensed under the **MIT License**. Developed by **Saiful Siddiky Labib** (`@LABIBSIDDIKY`).
