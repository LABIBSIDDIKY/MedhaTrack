import React from 'react';
import { motion } from 'motion/react';
import { Crown, Medal } from 'lucide-react';
import { LeaderboardEntry } from '../../types/medhatrack';
import { MOTION_TRANSITIONS } from '../../utils/motion';

interface LeaderboardPodiumProps {
  entries: LeaderboardEntry[];
  highlightProfileId?: string;
  subjectLabel?: string;
}

const PODIUM_THEMES: Record<
  1 | 2 | 3,
  {
    heightClass: string;
    cardGradient: string;
    badgeBg: string;
    orderClass: string;
  }
> = {
  1: {
    heightClass: 'min-h-[210px]',
    cardGradient:
      'bg-gradient-to-b from-amber-400/20 via-white/85 to-amber-500/10 dark:from-amber-400/25 dark:via-surface/90 dark:to-amber-500/10 border-amber-300 dark:border-amber-400/50',
    badgeBg: 'bg-amber-500 text-white',
    orderClass: 'order-1 sm:order-2',
  },
  2: {
    heightClass: 'min-h-[180px]',
    cardGradient:
      'bg-gradient-to-b from-slate-300/25 via-white/85 to-slate-400/10 dark:from-slate-400/20 dark:via-surface/85 dark:to-slate-500/10 border-slate-300 dark:border-slate-500/40',
    badgeBg: 'bg-slate-600 text-white',
    orderClass: 'order-2 sm:order-1',
  },
  3: {
    heightClass: 'min-h-[165px]',
    cardGradient:
      'bg-gradient-to-b from-orange-400/20 via-white/85 to-amber-600/10 dark:from-orange-400/20 dark:via-surface/85 dark:to-amber-600/10 border-orange-300 dark:border-orange-500/40',
    badgeBg: 'bg-orange-600 text-white',
    orderClass: 'order-3',
  },
};

export const LeaderboardPodium: React.FC<LeaderboardPodiumProps> = ({
  entries,
  highlightProfileId,
  subjectLabel,
}) => {
  const topThree = entries.slice(0, 3);
  if (topThree.length === 0) return null;

  return (
    <div className="space-y-2.5">
      {subjectLabel && (
        <p className="text-xs font-semibold text-muted">
          Top Standings — <span className="text-ink">{subjectLabel}</span>
        </p>
      )}
      <div className="grid sm:grid-cols-3 gap-4 items-end">
        {topThree.map((entry, idx) => {
          const slot = (idx + 1) as 1 | 2 | 3;
          const style = PODIUM_THEMES[slot];
          const isMe = entry.profileId === highlightProfileId;

          return (
            <motion.div
              key={entry.profileId}
              layout="position"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={MOTION_TRANSITIONS.leaderboard}
              className={`glass-panel ${style.cardGradient} ${style.heightClass} ${style.orderClass} p-5 flex flex-col items-center justify-between text-center relative transform-gpu ${
                isMe ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="flex items-center gap-1.5">
                {entry.rank === 1 ? (
                  <Crown className="w-5 h-5 text-amber-500" />
                ) : (
                  <Medal className="w-4 h-4 text-muted" />
                )}
                <span
                  className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${style.badgeBg}`}
                >
                  #{entry.rank}
                </span>
              </div>

              <div className="my-2 flex flex-col items-center">
                {entry.avatarUrl ? (
                  <img
                    src={entry.avatarUrl}
                    alt={entry.displayName}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-md"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-base font-bold text-white shadow-md">
                    {entry.initials}
                  </div>
                )}

                <p className="font-bold text-sm text-ink mt-2.5">
                  {entry.displayName}
                  {isMe && (
                    <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white">
                      You
                    </span>
                  )}
                </p>
                {entry.formulaNote && (
                  <p className="text-[11px] text-muted mt-0.5 line-clamp-1">
                    {entry.formulaNote}
                  </p>
                )}
              </div>

              <div className="px-3.5 py-1 rounded-full bg-white/80 dark:bg-elevated border border-borderSubtle text-sm font-extrabold text-ink">
                {entry.score}%
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};