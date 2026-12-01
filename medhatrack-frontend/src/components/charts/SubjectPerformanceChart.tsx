import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';

export interface SubjectBarDatum {
  code: string;
  title: string;
  understanding: number | null;
  displayScore: number;
  color: string;
}

export const SubjectPerformanceChart: React.FC<{ data: SubjectBarDatum[] }> = ({
  data,
}) => {
  const { theme } = useTheme();
  const gridColor = theme === 'dark' ? '#233252' : '#E2E8F0';
  const tickColor = theme === 'dark' ? '#CBD5E1' : '#334155';
  const yTickColor = theme === 'dark' ? '#94A3B8' : '#64748B';

  return (
    <div className="glass-panel p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-ink">Subject Performance</h3>
          <p className="text-xs text-muted">
            First-attempt Understanding % across enrolled subjects
          </p>
        </div>
        <span className="text-[11px] font-medium text-muted">
          Unassessed subjects show 0 bar height with &ldquo;Not assessed&rdquo; label
        </span>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="code"
              tick={{ fill: tickColor, fontSize: 12, fontWeight: 600 }}
              axisLine={{ stroke: gridColor }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: yTickColor, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(59, 130, 246, 0.07)' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0].payload as SubjectBarDatum;
                return (
                  <div className="rounded-xl bg-white/95 dark:bg-surface border border-borderSubtle px-3.5 py-2.5 shadow-xl text-xs space-y-1">
                    <p className="font-bold text-ink">
                      {item.code} — {item.title}
                    </p>
                    <p className="text-blue-600 dark:text-brand-300 font-semibold">
                      Understanding:{' '}
                      {item.understanding === null
                        ? 'Not assessed'
                        : `${item.understanding}%`}
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="displayScore" radius={[10, 10, 0, 0]} maxBarSize={44}>
              {data.map((entry) => (
                <Cell key={entry.code} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};