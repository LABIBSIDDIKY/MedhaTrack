import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LogIn,
  ShieldCheck,
  User,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { ThemeToggle } from '../../components/common/ThemeToggle';
import { PlaceholderNoticeBanner } from '../../components/common/MetricPrimitives';
import { classifyPublicUserId } from '../../utils/idCodes';
import { validatePasswordPolicy } from '../../utils/metrics';
import { MOTION_TRANSITIONS } from '../../utils/motion';

const TIER_DEMOS = [
  {
    tier: 'School Demo',
    student: { label: 'Student (Rafiul)', id: '2025101100001' },
    teacher: { label: 'Teacher (Rezaul)', id: '1010001' },
  },
  {
    tier: 'College Demo',
    student: { label: 'Student (Ayesha)', id: '2025201120001' },
    teacher: { label: 'Teacher (Nasrin)', id: '2010001' },
  },
  {
    tier: 'University Demo',
    student: { label: 'Student (Reehan)', id: '2024321130069' },
    teacher: { label: 'Teacher (Shah Naohaj)', id: '3210420' },
  },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginByInstitutionalId } = usePrototypeStore();

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const idCheck = userId.trim() ? classifyPublicUserId(userId) : null;
  const pwdCheck = validatePasswordPolicy(password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = classifyPublicUserId(userId);
    if (!parsed.role) {
      setError(parsed.error);
      return;
    }
    if (!pwdCheck.isValid) {
      setError(
        'Password must be at least 10 characters and include an uppercase letter, a lowercase letter, and a digit.'
      );
      return;
    }

    loginByInstitutionalId(userId);

    if (parsed.role === 'student') {
      navigate('/student/dashboard');
    } else {
      navigate('/teacher/dashboard');
    }
  };

  const fillDemoUser = (demoId: string) => {
    setUserId(demoId);
    setPassword('MedhaTrack2026');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="border-b border-borderSubtle/80 bg-white/75 dark:bg-surface/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-glow">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-ink">
              MedhaTrack
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted hover:text-ink px-3 py-2 rounded-xl hover:bg-elevated fluid-interactive"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </Link>
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={MOTION_TRANSITIONS.page}
          className="w-full max-w-md space-y-5 transform-gpu"
        >
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl font-extrabold text-ink">Sign in to MedhaTrack</h1>
            <p className="text-sm text-muted">
              Authenticate using your institutional User ID and Password.
            </p>
          </div>

          <PlaceholderNoticeBanner
            title="Round 1 Static Sign-In Preview"
            detail="Validates ID structure and password policy client-side only. Live Supabase Auth & server-side ID mapping activate in the Build Phase."
          />

          <form onSubmit={handleSubmit} className="glass-panel p-6 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-muted flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-600 dark:text-brand-400" />
                User ID (13-Digit Student ID or 7-Digit Mentor Code)
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="e.g., 2024321130069 or 3210420"
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle font-mono text-sm text-ink placeholder:font-sans placeholder:text-muted focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 fluid-interactive"
              />
              {idCheck && (
                <p
                  className={`text-[11px] font-semibold ${
                    idCheck.role
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {idCheck.role ? idCheck.summary : idCheck.error}
                </p>
              )}
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-muted flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-blue-600 dark:text-brand-400" />
                Password
              </span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 10 characters"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink placeholder:text-muted focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 fluid-interactive"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </label>

            {/* Mandatory Password Policy Checklist */}
            <div className="rounded-xl bg-elevated/80 border border-borderSubtle p-3 grid grid-cols-2 gap-1.5 text-[11px]">
              {[
                { ok: pwdCheck.checks.minLength10, label: '10+ characters' },
                { ok: pwdCheck.checks.hasUppercase, label: 'Uppercase letter' },
                { ok: pwdCheck.checks.hasLowercase, label: 'Lowercase letter' },
                { ok: pwdCheck.checks.hasDigit, label: 'At least 1 digit' },
              ].map((rule) => (
                <div
                  key={rule.label}
                  className={`flex items-center gap-1.5 ${
                    rule.ok
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-muted'
                  }`}
                >
                  <Check className="w-3 h-3 shrink-0" />
                  <span>{rule.label}</span>
                </div>
              ))}
            </div>

            {error && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold fluid-interactive"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>

            {/* 3-Tier Demo Auto-Fill (School, College, University) */}
            <div className="pt-3 border-t border-borderSubtle space-y-2.5">
              <p className="text-[11px] font-medium text-muted text-center">
                Quick Demo Auto-Fill (Password: MedhaTrack2026)
              </p>
              <div className="space-y-2">
                {TIER_DEMOS.map((group) => (
                  <div
                    key={group.tier}
                    className="rounded-xl bg-elevated/60 border border-borderSubtle p-2 space-y-1.5"
                  >
                    <p className="text-[11px] font-bold text-muted px-1">
                      {group.tier}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => fillDemoUser(group.student.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-surface hover:bg-borderSubtle/60 border border-borderSubtle text-xs font-semibold text-ink fluid-interactive"
                      >
                        {group.student.label}
                      </button>
                      <button
                        type="button"
                        onClick={() => fillDemoUser(group.teacher.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-surface hover:bg-borderSubtle/60 border border-borderSubtle text-xs font-semibold text-ink fluid-interactive"
                      >
                        {group.teacher.label}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </form>

          <p className="text-center text-xs text-muted flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            Protected role assignment; self-promotion is disabled.
          </p>
        </motion.div>
      </main>
    </div>
  );
};