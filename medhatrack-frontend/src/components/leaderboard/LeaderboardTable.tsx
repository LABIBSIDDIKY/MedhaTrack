import React from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import {
  LeaderboardEntry,
  TeacherSubjectRankEntry,
} from '../../types/medhatrack';
import { MOTION_TRANSITIONS } from '../../utils/motion';

interface LeaderboardTableProps {
  entries: Array<LeaderboardEntry | TeacherSubjectRankEntry>;
  highlightProfileId?: string;
  showSectionColumn?: boolean;
  emptyMessage?: string;
}

function isTeacherSubjectEntry(
  entry: LeaderboardEntry | TeacherSubjectRankEntry
): entry is TeacherSubjectRankEntry {
  return 'sectionLabel' in entry;
}

export const LeaderboardTable: React.FC<LeaderboardTableProps> = ({
  entries,
  highlightProfileId,
  showSectionColumn = false,
  emptyMessage = 'No qualifying standings available for this filter yet.',
}) => {
  if (entries.length === 0) {
    return (
      <div className="glass-panel p-8 text-center text-sm text-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="glass-panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-muted bg-elevated/80 border-b border-borderSubtle">
            <tr>
              <th className="px-5 py-3.5">Rank</th>
              <th className="px-5 py-3.5">Name</th>
              {showSectionColumn && <th className="px-5 py-3.5">Section</th>}
              <th className="px-5 py-3.5">Movement</th>
              <th className="px-5 py-3.5">Qualifying</th>
              <th className="px-5 py-3.5 text-right">Normalized Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borderSubtle/70">
            {entries.map((row) => {
              const isMe = row.profileId === highlightProfileId;
              return (
                <motion.tr
                  key={`${row.profileId}-${isTeacherSubjectEntry(row) ? row.courseOfferingId : 'std'}`}
                  layout="position"
                  transition={MOTION_TRANSITIONS.leaderboard}
                  className={`transform-gpu ${
                    isMe
                      ? 'bg-blue-500/10 dark:bg-brand-500/15'
                      : 'hover:bg-elevated/50'
                  }`}
                >
                  <td className="px-5 py-3.5 font-extrabold text-ink">
                    #{row.rank}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {row.avatarUrl ? (
                        <img
                          src={row.avatarUrl}
                          alt={row.displayName}
                          className="w-8 h-8 rounded-full object-cover border border-borderSubtle"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                          {row.initials}
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-ink">
                          {row.displayName}
                          {isMe && (
                            <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                              Your Rank
                            </span>
                          )}
                        </p>
                        {row.formulaNote && (
                          <p className="text-[11px] text-muted">{row.formulaNote}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  {showSectionColumn && (
                    <td className="px-5 py-3.5 text-xs font-semibold text-muted">
                      {isTeacherSubjectEntry(row) ? row.sectionLabel : '—'}
                    </td>
                  )}

                  <td className="px-5 py-3.5">
                    {row.rankDelta > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <ArrowUp className="w-3.5 h-3.5" /> +{row.rankDelta}
                      </span>
                    ) : row.rankDelta < 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                        <ArrowDown className="w-3.5 h-3.5" /> {row.rankDelta}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <Minus className="w-3.5 h-3.5" /> 0
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-3.5 text-xs text-muted">
                    {row.qualifyingCount} item{row.qualifyingCount === 1 ? '' : 's'}
                  </td>

                  <td className="px-5 py-3.5 text-right font-extrabold text-ink">
                    {row.score}%
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};