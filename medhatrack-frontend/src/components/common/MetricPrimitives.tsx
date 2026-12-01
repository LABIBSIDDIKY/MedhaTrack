import React from 'react';
import CountUp from 'react-countup';
import { motion } from 'motion/react';
import { Info, TrendingUp } from 'lucide-react';
import { MOTION_TRANSITIONS } from '../../utils/motion';

export type StatColorScheme = 'blue' | 'emerald' | 'violet' | 'amber' | 'rose';

const COLOR_SCHEME_STYLES: Record<
  StatColorScheme,
  { cardTint: string; iconBadge: string; deltaBadge: string }
> = {
  blue: {
    cardTint:
      'bg-gradient-to-br from-blue-500/[0.08] via-white/80 to-indigo-500/[0.08] dark:from-blue-500/15 dark:via-surface/80 dark:to-indigo-500/15 border-blue-200/80 dark:border-blue-500/25',
    iconBadge: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm',
    deltaBadge:
      'text-blue-700 dark:text-blue-300 bg-blue-500/10 border-blue-200 dark:border-blue-500/25',
  },
  emerald: {
    cardTint:
      'bg-gradient-to-br from-emerald-500/[0.08] via-white/80 to-teal-500/[0.08] dark:from-emerald-500/15 dark:via-surface/80 dark:to-teal-500/15 border-emerald-200/80 dark:border-emerald-500/25',
    iconBadge: 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-sm',
    deltaBadge:
      'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25',
  },
  violet: {
    cardTint:
      'bg-gradient-to-br from-violet-500/[0.08] via-white/80 to-purple-500/[0.08] dark:from-violet-500/15 dark:via-surface/80 dark:to-purple-500/15 border-violet-200/80 dark:border-violet-500/25',
    iconBadge: 'bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-sm',
    deltaBadge:
      'text-violet-700 dark:text-violet-300 bg-violet-500/10 border-violet-200 dark:border-violet-500/25',
  },
  amber: {
    cardTint:
      'bg-gradient-to-br from-amber-500/[0.09] via-white/80 to-orange-500/[0.08] dark:from-amber-500/15 dark:via-surface/80 dark:to-orange-500/15 border-amber-200/80 dark:border-amber-500/25',
    iconBadge: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm',
    deltaBadge:
      'text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-200 dark:border-amber-500/25',
  },
  rose: {
    cardTint:
      'bg-gradient-to-br from-rose-500/[0.08] via-white/80 to-pink-500/[0.08] dark:from-rose-500/15 dark:via-surface/80 dark:to-pink-500/15 border-rose-200/80 dark:border-rose-500/25',
    iconBadge: 'bg-gradient-to-br from-rose-600 to-pink-600 text-white shadow-sm',
    deltaBadge:
      'text-rose-700 dark:text-rose-300 bg-rose-500/10 border-rose-200 dark:border-rose-500/25',
  },
};

interface StatCardProps {
  label: string;
  numericValue?: number;
  suffix?: string;
  prefix?: string;
  staticValue?: string;
  delta?: string;
  subtitle?: string;
  icon: React.ReactNode;
  colorScheme?: StatColorScheme;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  numericValue,
  suffix = '',
  prefix = '',
  staticValue,
  delta,
  subtitle,
  icon,
  colorScheme = 'blue',
}) => {
  const palette = COLOR_SCHEME_STYLES[colorScheme];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={MOTION_TRANSITIONS.hover}
      className={`glass-panel ${palette.cardTint} p-5 flex flex-col justify-between gap-3 transform-gpu`}
    >
      <div className="flex items-center justify-between gap-2">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${palette.iconBadge}`}
        >
          {icon}
        </div>
        {delta && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold border px-2.5 py-0.5 rounded-full ${palette.deltaBadge}`}
          >
            <TrendingUp className="w-3 h-3" />
            {delta}
          </span>
        )}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          {label}
        </p>
        <p className="text-2xl font-extrabold text-ink mt-1 tracking-tight">
          {staticValue !== undefined ? (
            staticValue
          ) : numericValue !== undefined ? (
            <CountUp
              end={numericValue}
              duration={0.85}
              prefix={prefix}
              suffix={suffix}
              preserveValue
            />
          ) : (
            '—'
          )}
        </p>
        {subtitle && <p className="text-[11px] text-muted mt-1">{subtitle}</p>}
      </div>
    </motion.div>
  );
};

export const UnderstandingPill: React.FC<{ value: number | null }> = ({ value }) => {
  if (value === null) {
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
        Not assessed
      </span>
    );
  }
  const color =
    value >= 85
      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
      : value >= 65
        ? 'bg-blue-500/12 text-blue-700 dark:text-brand-300 border-blue-300 dark:border-brand-500/30'
        : 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-500/30';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${color}`}
    >
      {Math.round(value)}% Understanding
    </span>
  );
};

export const ScoreComparisonTile: React.FC<{
  originalPercent: number | null;
  improvedPercent: number | null;
}> = ({ originalPercent, improvedPercent }) => (
  <div className="grid grid-cols-2 gap-3">
    <div className="rounded-xl bg-blue-500/[0.06] dark:bg-elevated/80 border border-blue-200/80 dark:border-borderSubtle p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
        Original Score
      </p>
      <p className="text-lg font-extrabold text-ink mt-0.5">
        {originalPercent === null ? 'Not assessed' : `${originalPercent}%`}
      </p>
      <p className="text-[11px] text-muted mt-0.5">Primary mastery &amp; rank</p>
    </div>
    <div className="rounded-xl bg-emerald-500/[0.08] dark:bg-emerald-950/35 border border-emerald-200/90 dark:border-emerald-500/30 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
        Improved Score
      </p>
      <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300 mt-0.5">
        {improvedPercent === null ? 'No retake yet' : `${improvedPercent}%`}
      </p>
      <p className="text-[11px] text-emerald-700/80 dark:text-emerald-200/75 mt-0.5">
        Tracked separately
      </p>
    </div>
  </div>
);

export const PlaceholderNoticeBanner: React.FC<{
  title: string;
  detail: string;
}> = ({ title, detail }) => (
  <div className="rounded-xl border border-amber-300/80 dark:border-amber-500/30 bg-amber-50/85 dark:bg-amber-500/10 backdrop-blur-md px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-100">
    <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
    <div>
      <span className="font-semibold text-amber-800 dark:text-amber-300">
        {title}:{' '}
      </span>
      <span>{detail}</span>
    </div>
  </div>
);