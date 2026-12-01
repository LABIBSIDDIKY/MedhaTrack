import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { ProfileEditorCard } from '../../components/common/ProfileEditorCard';

export const TeacherSettingsPage: React.FC = () => {
  const { db, activeTeacherId, updateOwnProfileInfo, resetPrototypeData } =
    usePrototypeStore();
  const [resetDone, setResetDone] = useState(false);

  const teacher = db.profiles.find((p) => p.id === activeTeacherId)!;

  const handleReset = () => {
    resetPrototypeData();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">
          Faculty Profile &amp; Workspace Settings
        </h1>
        <p className="text-sm text-muted mt-1">
          Add or update your profile picture, contact details, and consultation hours. Full Name and 7-Digit Mentor Code remain locked.
        </p>
      </div>

      <ProfileEditorCard
        profile={teacher}
        onSave={(updates) => updateOwnProfileInfo(teacher.id, updates)}
      />

      <div className="grid md:grid-cols-2 gap-5">
        <div className="glass-panel p-5 space-y-2 text-xs text-muted">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Teacher Access &amp; Privacy Guarantees</span>
          </h2>
          <p className="leading-relaxed">
            Your 7-digit Mentor Code (<span className="font-mono text-ink">{teacher.institutionalId}</span>) is never exposed on public leaderboards. Course rosters, attendance logs, and exam grading remain scoped strictly to your assigned sections.
          </p>
        </div>

        <div className="glass-panel p-5 space-y-3">
          <h2 className="text-base font-bold text-ink">Round 1 Demo State</h2>
          <p className="text-xs text-muted">
            Restore initial mock courses, attempts, attendance records, and past question PDFs if you modified them during a live walkthrough.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-elevated hover:bg-borderSubtle/60 border border-borderSubtle text-xs font-semibold text-ink fluid-interactive"
            >
              <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
              <span>Reset Prototype Data</span>
            </button>
            {resetDone && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" /> Restored
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};