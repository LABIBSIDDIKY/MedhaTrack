import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Course } from '../../types/medhatrack';
import { GradeDistributionDatum } from '../../utils/gradingScale';
import { useTheme } from '../../context/ThemeContext';

interface ClassGradePieChartProps {
  course: Course;
  slices: GradeDistributionDatum[];
  assessedStudentsCount: number;
  unassessedStudentsCount: number;
  totalEnrolledCount: number;
}

export const ClassGradePieChart: React.FC<ClassGradePieChartProps> = ({
  course,
  slices,
  assessedStudentsCount,
  unassessedStudentsCount,
  totalEnrolledCount,
}) => {
  const { theme } = useTheme();
  const strokeColor = theme === 'dark' ? '#111A2E' : '#FFFFFF';

  return (
    <div className="glass-panel p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
              {course.code} • {course.section}
            </span>
            <span className="text-xs text-muted">
              Year {course.catalogYear} · Sem {course.catalogSemester}
            </span>
          </div>
          <h3 className="text-base font-bold text-ink mt-1.5">{course.title}</h3>
          <p className="text-xs text-muted">
            {totalEnrolledCount} Enrolled • {assessedStudentsCount} Assessed
          </p>
        </div>

        {unassessedStudentsCount > 0 && (
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-elevated text-muted border border-borderSubtle shrink-0">
            {unassessedStudentsCount} Not assessed
          </span>
        )}
      </div>

      {slices.length === 0 ? (
        <div className="h-52 flex items-center justify-center rounded-xl bg-elevated/60 border border-dashed border-borderSubtle text-xs sm:text-sm text-muted text-center px-4">
          Not assessed — no qualifying exam attempts recorded for this class yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4 items-center">
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="count"
                  nameKey="grade"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke={strokeColor}
                  strokeWidth={2}
                >
                  {slices.map((slice) => (
                    <Cell key={slice.grade} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as GradeDistributionDatum;
                    return (
                      <div className="rounded-xl bg-white/95 dark:bg-surface border border-borderSubtle px-3 py-2 shadow-xl text-xs space-y-1">
                        <div className="flex items-center gap-2 font-bold text-ink">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span>
                            {item.grade} — {item.interpretation}
                          </span>
                        </div>
                        <p className="text-muted">
                          Score: {item.intervalLabel}% • GP {item.gradePoint.toFixed(2)}
                        </p>
                        <p className="text-blue-600 dark:text-brand-300 font-semibold">
                          {item.count} student{item.count === 1 ? '' : 's'} ({item.percentage}%)
                        </p>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="space-y-2 text-xs">
            {slices.map((slice) => (
              <li
                key={slice.grade}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-elevated/80 border border-borderSubtle"
              >
                <span className="flex items-center gap-2 text-ink font-semibold">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span>
                    {slice.grade}{' '}
                    <span className="text-muted font-normal">
                      ({slice.interpretation})
                    </span>
                  </span>
                </span>
                <span className="font-bold text-ink">
                  {slice.count}{' '}
                  <span className="text-muted font-normal">({slice.percentage}%)</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};