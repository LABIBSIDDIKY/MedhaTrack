import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ThemeToggle } from '../../components/common/ThemeToggle';
import {
  cardRevealVariants,
  MOTION_TRANSITIONS,
  staggerContainerVariants,
} from '../../utils/motion';

const PIPELINE_STEPS = [
  { label: '1. Course / Subject', detail: 'Year → Semester catalog with cross-cohort support', color: 'from-blue-600 to-indigo-600', icon: <BookOpen className="w-4 h-4 text-white" /> },
  { label: '2. Lectures', detail: 'Teacher delivery tracked separately from student mastery', color: 'from-emerald-600 to-teal-600', icon: <CheckCircle2 className="w-4 h-4 text-white" /> },
  { label: '3. Notes & Past PDFs', detail: 'Lecture files + searchable past question archive', color: 'from-violet-600 to-purple-600', icon: <FileText className="w-4 h-4 text-white" /> },
  { label: '4. Per-Lecture Attendance', detail: 'Present, Absent & Late tracking per session', color: 'from-amber-500 to-orange-500', icon: <CalendarCheck className="w-4 h-4 text-white" /> },
  { label: '5. Timed Assessments', detail: 'MCQ, T/F, Short & Long answers + separate retakes', color: 'from-rose-600 to-pink-600', icon: <ClipboardCheck className="w-4 h-4 text-white" /> },
  { label: '6. Analytics & Rank', detail: 'Grade scale, bar/pie insights & fair leaderboards', color: 'from-cyan-600 to-blue-600', icon: <Trophy className="w-4 h-4 text-white" /> },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Frosted White Glass Public Navbar (Zero Admin UI) */}
      <header className="sticky top-0 z-30 border-b border-borderSubtle/80 bg-white/75 dark:bg-surface/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-glow">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-ink">
              MedhaTrack
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/contact"
              className="px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-muted hover:text-ink hover:bg-elevated fluid-interactive"
            >
              Contact Us
            </Link>
            <Link
              to="/login"
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-blue-700 dark:text-brand-300 bg-blue-500/10 hover:bg-blue-500/15 border border-blue-200 dark:border-brand-500/30 fluid-interactive"
            >
              User ID Sign In
            </Link>
            <ThemeToggle compact />
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <motion.section
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 space-y-14"
        >
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <motion.div
              variants={cardRevealVariants}
              className="lg:col-span-7 space-y-6 transform-gpu"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Aligned with UN SDG 4.4 • Ensure inclusive and equitable quality education </span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[1.1]">
                Clarity from lecture delivery to{' '}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 bg-clip-text text-transparent">
                  verified mastery.
                </span>
              </h1>

              <p className="text-base text-muted leading-relaxed max-w-2xl">
                MedhaTrack connects courses, lectures, notes, per-lecture attendance, timed assessments, and transparent leaderboards in one frosted-glass academic workspace—keeping teacher delivery distinct from student understanding.
              </p>

              {/* Interactive Demo Launchers (Student & Teacher) */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <motion.div whileHover={{ y: -2 }} transition={MOTION_TRANSITIONS.hover}>
                  <Link
                    to="/student/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-glow fluid-interactive"
                  >
                    <span>Explore Student Demo</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>

                <motion.div whileHover={{ y: -2 }} transition={MOTION_TRANSITIONS.hover}>
                  <Link
                    to="/teacher/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/85 dark:bg-elevated hover:bg-elevated border border-borderSubtle text-ink text-sm font-semibold fluid-interactive"
                  >
                    <span>Explore Teacher Demo</span>
                    <ArrowRight className="w-4 h-4 text-blue-600" />
                  </Link>
                </motion.div>
              </div>

              <p className="text-xs text-muted flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                Round 1 Interactive Frontend Mockup — static mock data only (no backend or AI APIs active).
              </p>
            </motion.div>

            {/* Colorful Stat Snapshot Glass Card */}
            <motion.div
              variants={cardRevealVariants}
              className="lg:col-span-5 glass-panel p-6 space-y-5 transform-gpu"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted">
                  Live Metric Integrity
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-brand-300">
                  First-Attempt Engine
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-4 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-200/80 dark:border-blue-500/25">
                  <BarChart3 className="w-5 h-5 text-blue-600 mb-2" />
                  <p className="text-2xl font-extrabold text-ink">82.7%</p>
                  <p className="text-xs text-muted">Aggregated Understanding</p>
                </div>

                <div className="rounded-xl p-4 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-200/80 dark:border-emerald-500/25">
                  <Award className="w-5 h-5 text-emerald-600 mb-2" />
                  <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
                    92.0%
                  </p>
                  <p className="text-xs text-muted">Separate Improved Score</p>
                </div>

                <div className="rounded-xl p-4 bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-200/80 dark:border-violet-500/25">
                  <Trophy className="w-5 h-5 text-violet-600 mb-2" />
                  <p className="text-2xl font-extrabold text-ink">4 Modes</p>
                  <p className="text-xs text-muted">Fair Competition Ranking</p>
                </div>

                <div className="rounded-xl p-4 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-200/80 dark:border-amber-500/25">
                  <ShieldCheck className="w-5 h-5 text-amber-600 mb-2" />
                  <p className="text-2xl font-extrabold text-ink">RLS Ready</p>
                  <p className="text-xs text-muted">Role-Isolated Security</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 6-Step Core Hierarchy */}
          <motion.div variants={cardRevealVariants} className="space-y-4 transform-gpu">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-ink">
                  Connected Academic Workflow
                </h2>
                <p className="text-xs sm:text-sm text-muted">
                  Every module follows a single auditable hierarchy from subject enrollment to verified outcomes.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PIPELINE_STEPS.map((step) => (
                <div
                  key={step.label}
                  className="glass-panel p-5 flex items-start gap-3.5"
                >
                  <div
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center shrink-0 shadow-sm`}
                  >
                    {step.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-ink">{step.label}</h3>
                    <p className="text-xs text-muted mt-1 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="border-t border-borderSubtle/80 bg-white/60 dark:bg-surface/60 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <span>MedhaTrack • Academic Progress, Assessment &amp; Gamification Platform</span>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-ink font-medium">
              User ID Login
            </Link>
            <Link to="/contact" className="hover:text-ink font-medium">
              Contact Us
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};