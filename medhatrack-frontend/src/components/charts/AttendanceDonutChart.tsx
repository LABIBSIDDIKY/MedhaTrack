import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

interface AttendanceDonutChartProps {
  present: number;
  late: number;
  absent: number;
  attendedRate: number | null;
}

export const AttendanceDonutChart: React.FC<AttendanceDonutChartProps> = ({
  present,
  late,
  absent,
  attendedRate,
}) => {
  const { theme } = useTheme();
  const strokeColor = theme === 'dark' ? '#111A2E' : '#FFFFFF';

  const slices = [
    { name: 'Present', value: present, color: '#10B981' },
    { name: 'Late', value: late, color: '#F59E0B' },
    { name: 'Absent', value: absent, color: '#EF4444' },
  ].filter((s) => s.value > 0);

  return (
    <div className="glass-panel p-5 flex flex-col justify-between gap-4">
      <div>
        <h3 className="text-base font-bold text-ink">Attendance Overview</h3>
        <p className="text-xs text-muted">
          Per-lecture status distribution (Late weighted at 0.5)
        </p>
      </div>

      {slices.length === 0 ? (
        <div className="h-48 flex items-center justify-center rounded-xl bg-elevated/60 border border-dashed border-borderSubtle text-xs text-muted">
          No attendance sessions recorded yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 items-center">
          <div className="relative h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={74}
                  paddingAngle={3}
                  stroke={strokeColor}
                  strokeWidth={2}
                >
                  {slices.map((s) => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as (typeof slices)[number];
                    return (
                      <div className="rounded-xl bg-white/95 dark:bg-surface border border-borderSubtle px-3 py-2 shadow-lg text-xs">
                        <span className="font-semibold text-ink">
                          {item.name}: {item.value} record{item.value === 1 ? '' : 's'}
                        </span>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-extrabold text-ink">
                {attendedRate === null ? '—' : `${attendedRate}%`}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-muted">
                Rate
              </span>
            </div>
          </div>

          <ul className="space-y-2 text-xs">
            {[
              { label: 'Present', count: present, color: '#10B981' },
              { label: 'Late', count: late, color: '#F59E0B' },
              { label: 'Absent', count: absent, color: '#EF4444' },
            ].map((row) => (
              <li
                key={row.label}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-elevated/80 border border-borderSubtle"
              >
                <span className="flex items-center gap-2 font-medium text-ink">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: row.color }}
                  />
                  {row.label}
                </span>
                <span className="font-bold text-ink">{row.count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};