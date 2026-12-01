import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Award, GraduationCap, ShieldCheck } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { ProfileEditorCard } from '../../components/common/ProfileEditorCard';
import { formatCohortLabel } from '../../utils/grouping';

export const StudentProfilePage: React.FC = () => {
  const { db, activeStudentId, updateOwnProfileInfo } = usePrototypeStore();

  const student = db.profiles.find((p) => p.id === activeStudentId)!;

  const unlockedBadges = useMemo(
    () =>
      db.achievements.filter(
        (a) =>
          a.roleScope === 'student' &&
          a.unlockedByProfileIds.includes(activeStudentId)
      ),
    [db.achievements, activeStudentId]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">My Student Profile</h1>
          <p className="text-sm text-muted mt-1">
            Update your profile picture and contact details. Full Name and 13-Digit Student ID are institution-locked.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
          <GraduationCap className="w-3.5 h-3.5" />
          {formatCohortLabel(student.academicYear, student.academicSemester)}
        </span>
      </div>

      <ProfileEditorCard
        profile={student}
        onSave={(updates) => updateOwnProfileInfo(student.id, updates)}
      />

      {/* Achievements & Account Security Summary */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="glass-panel p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Earned Badges ({unlockedBadges.length}/10)</span>
            </h2>
            <Link
              to="/student/achievements"
              className="text-xs font-semibold text-blue-600 dark:text-brand-400 hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {unlockedBadges.map((b) => (
              <span
                key={b.id}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200"
              >
                {b.title}
              </span>
            ))}
          </div>
        </div>

        <div className="glass-panel p-5 space-y-2 text-xs text-muted">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Privacy &amp; Role Governance</span>
          </h2>
          <p className="leading-relaxed">
            Your 13-digit Student ID (<span className="font-mono text-ink">{student.institutionalId}</span>), email, and private exam scripts are never exposed on public leaderboards. Role promotions are blocked client- and server-side.
          </p>
        </div>
      </div>
    </div>
  );
};