import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { AchievementDefinition } from '../../types/medhatrack';
import { StatCard } from '../../components/common/MetricPrimitives';
import { MOTION_TRANSITIONS } from '../../utils/motion';

const TIER_STYLES: Record<
  AchievementDefinition['tier'],
  { badge: string; cardTint: string }
> = {
  bronze: {
    badge:
      'bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-500/30',
    cardTint: 'border-orange-200/80 dark:border-orange-500/25',
  },
  silver: {
    badge:
      'bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-500/30',
    cardTint: 'border-slate-300/80 dark:border-slate-500/30',
  },
  gold: {
    badge:
      'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/35',
    cardTint: 'border-amber-300/90 dark:border-amber-500/35',
  },
  platinum: {
    badge:
      'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-300 dark:border-violet-500/35',
    cardTint: 'border-violet-300/90 dark:border-violet-500/35',
  },
};

export const AchievementsPage: React.FC<{ role: 'student' | 'teacher' }> = ({
  role,
}) => {
  const { db, activeStudentId, activeTeacherId } = usePrototypeStore();
  const profileId = role === 'student' ? activeStudentId : activeTeacherId;
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const roleBadges = useMemo(
    () => db.achievements.filter((a) => a.roleScope === role),
    [db.achievements, role]
  );

  const unlockedCount = roleBadges.filter((b) =>
    b.unlockedByProfileIds.includes(profileId)
  ).length;

  const visibleBadges = useMemo(
    () =>
      roleBadges.filter((b) => {
        const isUnlocked = b.unlockedByProfileIds.includes(profileId);
        if (filter === 'unlocked') return isUnlocked;
        if (filter === 'locked') return !isUnlocked;
        return true;
      }),
    [roleBadges, profileId, filter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink capitalize">
            {role} Achievements &amp; Milestones
          </h1>
          <p className="text-sm text-muted mt-1">
            {role === 'student'
              ? 'Earned through first-attempt mastery, verified retake comebacks, attendance, and leaderboard standing.'
              : 'Earned through collective class understanding, cohort growth, timely delivery, and classroom engagement.'}
          </p>
        </div>

        <div className="glass-panel p-1 flex items-center gap-1 text-xs">
          {(['all', 'unlocked', 'locked'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg font-semibold capitalize fluid-interactive ${
                filter === tab
                  ? 'bg-blue-600 text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard
          label="Unlocked Badges"
          staticValue={`${unlockedCount} / ${roleBadges.length}`}
          icon={<Award className="w-5 h-5" />}
          colorScheme="amber"
        />
        <StatCard
          label="Completion Rate"
          numericValue={
            roleBadges.length > 0
              ? Math.round((unlockedCount / roleBadges.length) * 100)
              : 0
          }
          suffix="%"
          icon={<Sparkles className="w-5 h-5" />}
          colorScheme="violet"
        />
        <StatCard
          label="Verification Policy"
          staticValue="Server-Side"
          subtitle="Zero vanity upload or click farming"
          icon={<CheckCircle2 className="w-5 h-5" />}
          colorScheme="emerald"
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleBadges.map((badge) => {
          const unlocked = badge.unlockedByProfileIds.includes(profileId);
          const tier = TIER_STYLES[badge.tier];

          return (
            <motion.div
              key={badge.id}
              whileHover={{ y: -2 }}
              transition={MOTION_TRANSITIONS.hover}
              className={`glass-panel p-5 flex flex-col justify-between gap-4 transform-gpu ${
                unlocked ? tier.cardTint : 'opacity-75'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                      unlocked
                        ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm'
                        : 'bg-elevated text-muted border border-borderSubtle'
                    }`}
                  >
                    {unlocked ? (
                      <Award className="w-5 h-5" />
                    ) : (
                      <Lock className="w-5 h-5" />
                    )}
                  </div>

                  <span
                    className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${tier.badge}`}
                  >
                    {badge.tier}
                  </span>
                </div>

                <div>
                  <h2 className="font-bold text-base text-ink">{badge.title}</h2>
                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-borderSubtle/70 flex items-center justify-between text-xs">
                <span className="text-muted">{badge.criteriaLabel}</span>
                {unlocked ? (
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                  </span>
                ) : (
                  <span className="font-medium text-muted">Locked</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};