import React, { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  FileArchive,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Settings,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { ThemeToggle } from '../common/ThemeToggle';
import { MOTION_TRANSITIONS } from '../../utils/motion';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const STUDENT_NAV: NavItem[] = [
  { to: '/student/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: '/student/subjects', label: 'My Subjects', icon: <BookOpen className="w-4 h-4" /> },
  { to: '/student/progress', label: 'My Progress', icon: <BarChart3 className="w-4 h-4" /> },
  { to: '/student/exams', label: 'Exams', icon: <ClipboardList className="w-4 h-4" /> },
  { to: '/student/past-questions', label: 'Previous Questions', icon: <FileArchive className="w-4 h-4" /> },
  { to: '/student/notes', label: 'Lecture Notes', icon: <FileText className="w-4 h-4" /> },
  { to: '/student/attendance', label: 'Attendance', icon: <CalendarCheck className="w-4 h-4" /> },
  { to: '/student/leaderboard', label: 'Leaderboard', icon: <Trophy className="w-4 h-4" /> },
  { to: '/student/achievements', label: 'Achievements', icon: <Award className="w-4 h-4" /> },
  { to: '/student/profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
];

const TEACHER_NAV: NavItem[] = [
  { to: '/teacher/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: '/teacher/subjects', label: 'My Subjects', icon: <BookOpen className="w-4 h-4" /> },
  { to: '/teacher/students', label: 'Students', icon: <Users className="w-4 h-4" /> },
  { to: '/teacher/assessments', label: 'Assessments', icon: <ClipboardList className="w-4 h-4" /> },
  { to: '/teacher/past-questions', label: 'Past Papers (PDF)', icon: <FileArchive className="w-4 h-4" /> },
  { to: '/teacher/attendance', label: 'Attendance', icon: <CalendarCheck className="w-4 h-4" /> },
  { to: '/teacher/analytics', label: 'Progress & Analytics', icon: <BarChart3 className="w-4 h-4" /> },
  { to: '/teacher/leaderboard', label: 'Leaderboard', icon: <Trophy className="w-4 h-4" /> },
  { to: '/teacher/achievements', label: 'Achievements', icon: <Award className="w-4 h-4" /> },
  { to: '/teacher/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

/**
 * Isolated Student/Teacher workspace shell.
 * Never renders Admin navigation, Admin routes, or Admin links.
 */
export const AppShell: React.FC<{ role: 'student' | 'teacher' }> = ({ role }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { db, activeStudentId, activeTeacherId } = usePrototypeStore();

  const navItems = role === 'student' ? STUDENT_NAV : TEACHER_NAV;
  const activeProfile = db.profiles.find(
    (p) => p.id === (role === 'student' ? activeStudentId : activeTeacherId)
  );

  const SidebarContent = (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-4 overflow-y-auto pr-0.5">
        <Link to="/" className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-glow">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-base tracking-tight text-ink leading-none">
              MedhaTrack
            </p>
            <p className="text-[11px] text-muted mt-1 capitalize">
              {role} Workspace
            </p>
          </div>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium fluid-interactive ${
                  isActive
                    ? 'bg-blue-600/12 dark:bg-brand-500/20 text-blue-700 dark:text-brand-400 border border-blue-200 dark:border-brand-500/35 font-semibold'
                    : 'text-muted hover:bg-elevated hover:text-ink border border-transparent'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-2.5 pt-3 border-t border-borderSubtle/80">
        <div className="rounded-xl bg-gradient-to-br from-blue-500/10 via-white/70 to-emerald-500/10 dark:from-brand-500/15 dark:via-elevated/80 dark:to-emerald-500/10 border border-blue-200/70 dark:border-borderSubtle p-3 text-xs">
          <p className="font-semibold text-ink">
            {role === 'student' ? 'Keep Learning!' : 'Teach • Inspire • Excel'}
          </p>
          <p className="text-muted mt-0.5 leading-relaxed text-[11px]">
            Round 1 Interactive Prototype (static mock data).
          </p>
          <div className="flex items-center gap-3 mt-2 pt-2 border-t border-borderSubtle/60">
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-brand-400 hover:underline"
            >
              <LifeBuoy className="w-3 h-3" />
              <span>Support</span>
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-ink"
            >
              <LogOut className="w-3 h-3" />
              <span>Switch ID</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Desktop Frosted Glass Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-borderSubtle/80 bg-white/75 dark:bg-surface/80 backdrop-blur-xl sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={MOTION_TRANSITIONS.modal}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={MOTION_TRANSITIONS.modal}
              className="fixed inset-y-0 left-0 w-64 bg-white/95 dark:bg-surface border-r border-borderSubtle z-50 lg:hidden transform-gpu"
            >
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-muted hover:text-ink hover:bg-elevated fluid-interactive"
              >
                <X className="w-5 h-5" />
              </button>
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-borderSubtle/80 bg-white/75 dark:bg-surface/80 backdrop-blur-xl sticky top-0 z-30 px-4 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-muted hover:text-ink hover:bg-elevated fluid-interactive"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
              Static Mockup • Pre-Build Phase
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle compact />

            <Link
              to={role === 'student' ? '/student/profile' : '/teacher/settings'}
              className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl hover:bg-elevated fluid-interactive"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-ink leading-none">
                  {activeProfile?.fullName}
                </p>
                <p className="text-[11px] font-mono text-muted mt-1">
                  ID: {activeProfile?.institutionalId}
                </p>
              </div>
              {activeProfile?.avatarUrl ? (
                <img
                  src={activeProfile.avatarUrl}
                  alt={activeProfile.fullName}
                  className="w-9 h-9 rounded-full object-cover border border-blue-300 dark:border-brand-400/40"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                  {activeProfile?.initials}
                </div>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};