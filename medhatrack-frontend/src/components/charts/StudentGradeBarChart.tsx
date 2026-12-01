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
import { GradeDistributionDatum } from '../../utils/gradingScale';
import { useTheme } from '../../context/ThemeContext';

interface StudentGradeBarChartProps {
  data: GradeDistributionDatum[];
  title?: string;
}

export const StudentGradeBarChart: React.FC<StudentGradeBarChartProps> = ({
  data,
  title = 'Grade Distribution Across Subjects',
}) => {
  const { theme } = useTheme();
  const gridColor = theme === 'dark' ? '#233252' : '#E2E8F0';
  const tickColor = theme === 'dark' ? '#CBD5E1' : '#334155';
  const yTickColor = theme === 'dark' ? '#94A3B8' : '#64748B';

  const totalGraded = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="glass-panel p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-ink">{title}</h3>
          <p className="text-xs text-muted">
            Count of assessed subjects per grade band (first-attempt Understanding only)
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-500/10 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
          {totalGraded} Assessed Subject{totalGraded === 1 ? '' : 's'}
        </span>
      </div>

      {totalGraded === 0 ? (
        <div className="h-56 flex items-center justify-center rounded-xl bg-elevated/60 border border-dashed border-borderSubtle text-sm text-muted">
          Not assessed in any subject yet.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="grade"
                tick={{ fill: tickColor, fontSize: 12, fontWeight: 700 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: yTickColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(59, 130, 246, 0.08)' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0].payload as GradeDistributionDatum;
                  return (
                    <div className="rounded-xl bg-white/95 dark:bg-surface border border-borderSubtle px-3.5 py-2.5 shadow-xl text-xs space-y-1">
                      <div className="flex items-center gap-2 font-bold text-ink">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span>
                          Grade {item.grade} ({item.interpretation})
                        </span>
                      </div>
                      <p className="text-muted">
                        Score Range: <strong className="text-ink">{item.intervalLabel}%</strong> • GP:{' '}
                        <strong className="text-ink">{item.gradePoint.toFixed(2)}</strong>
                      </p>
                      <p className="text-blue-600 dark:text-brand-300 font-semibold">
                        Subjects Earned: {item.count} ({item.percentage}%)
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={36}>
                {data.map((entry) => (
                  <Cell key={entry.grade} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};