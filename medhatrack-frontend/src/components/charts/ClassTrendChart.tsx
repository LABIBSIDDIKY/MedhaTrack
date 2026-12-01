import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

export interface ClassTrendPoint {
  week: string;
  currentClass: number;
  previousCohort: number;
}

export const ClassTrendChart: React.FC<{ data: ClassTrendPoint[] }> = ({ data }) => {
  const { theme } = useTheme();
  const gridColor = theme === 'dark' ? '#233252' : '#E2E8F0';
  const tickColor = theme === 'dark' ? '#94A3B8' : '#475569';

  return (
    <div className="glass-panel p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-ink">Class Performance Overview</h3>
          <p className="text-xs text-muted">
            Weekly first-attempt understanding vs. prior cohort baseline
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            Current Term
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-muted">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Prior Period
          </span>
        </div>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="currentTermGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="prevTermGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="week"
              tick={{ fill: tickColor, fontSize: 12 }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: tickColor, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                return (
                  <div className="rounded-xl bg-white/95 dark:bg-surface border border-borderSubtle px-3.5 py-2.5 shadow-xl text-xs space-y-1">
                    <p className="font-bold text-ink">{label}</p>
                    <p className="text-blue-600 dark:text-brand-400 font-semibold">
                      Current Term: {payload[0]?.value}%
                    </p>
                    <p className="text-emerald-600 dark:text-emerald-400 font-medium">
                      Prior Period: {payload[1]?.value}%
                    </p>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="currentClass"
              stroke="#2563EB"
              strokeWidth={2.5}
              fill="url(#currentTermGrad)"
            />
            <Area
              type="monotone"
              dataKey="previousCohort"
              stroke="#10B981"
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="url(#prevTermGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};