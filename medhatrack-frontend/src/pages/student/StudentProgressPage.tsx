import React, { useMemo } from 'react';
import { Award, BrainCircuit, Sparkles, TrendingUp } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import {
  buildStudentGradeBarData,
  buildStudentResultsByYearSemester,
} from '../../utils/gradingScale';
import { calculateUnderstanding } from '../../utils/metrics';
import { StudentGradeBarChart } from '../../components/charts/StudentGradeBarChart';
import {
  PlaceholderNoticeBanner,
  ScoreComparisonTile,
  StatCard,
  UnderstandingPill,
} from '../../components/common/MetricPrimitives';

export const StudentProgressPage: React.FC = () => {
  const { db, activeStudentId } = usePrototypeStore();

  const studentAttempts = useMemo(
    () => db.attempts.filter((a) => a.studentId === activeStudentId),
    [db.attempts, activeStudentId]
  );

  const overallUnderstanding = useMemo(
    () => calculateUnderstanding(studentAttempts),
    [studentAttempts]
  );

  const { groups, allResults, cumulativeGpa } = useMemo(
    () =>
      buildStudentResultsByYearSemester(
        activeStudentId,
        db.courses,
        db.studentCourses,
        db.attempts
      ),
    [activeStudentId, db.courses, db.studentCourses, db.attempts]
  );

  const gradeBarData = useMemo(
    () => buildStudentGradeBarData(allResults),
    [allResults]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">
          My Progress &amp; Mastery Analytics
        </h1>
        <p className="text-sm text-muted mt-1">
          Aggregated first-attempt understanding, grade distribution, and separate retake growth.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard
          label="Aggregated Understanding"
          staticValue={
            overallUnderstanding === null
              ? 'Not assessed'
              : `${overallUnderstanding}%`
          }
          subtitle="Sum of earned / available first-attempt marks"
          icon={<TrendingUp className="w-5 h-5" />}
          colorScheme="blue"
        />
        <StatCard
          label="Cumulative GPA (4.00 Scale)"
          staticValue={cumulativeGpa === null ? 'N/A' : cumulativeGpa.toFixed(2)}
          subtitle="Derived from first-attempt grades"
          icon={<Award className="w-5 h-5" />}
          colorScheme="emerald"
        />
        <StatCard
          label="Assessed Subjects"
          staticValue={`${allResults.filter((r) => r.gradeBand !== null).length} / ${allResults.length}`}
          subtitle="Unassessed subjects excluded from average"
          icon={<Sparkles className="w-5 h-5" />}
          colorScheme="violet"
        />
      </div>

      {/* Grade Bar Chart */}
      <StudentGradeBarChart
        data={gradeBarData}
        title="My Subject Grade Distribution (A+ to F)"
      />

      {/* Year -> Semester Subject Breakdown */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-ink">
          Subject-by-Subject Original vs. Improved Score
        </h2>

        {groups.map((group) => (
          <div key={group.termLabel} className="glass-panel p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-borderSubtle pb-3">
              <h3 className="font-bold text-sm text-ink">{group.termLabel}</h3>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Term GPA: {group.termGpa === null ? 'Not assessed' : group.termGpa.toFixed(2)}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {group.subjects.map((subj) => (
                <div
                  key={subj.course.id}
                  className="rounded-xl bg-elevated/70 border border-borderSubtle p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-blue-600 dark:text-brand-400">
                        {subj.course.code}
                      </p>
                      <h4 className="font-bold text-sm text-ink">
                        {subj.course.title}
                      </h4>
                    </div>
                    {subj.gradeBand ? (
                      <span
                        className="text-xs font-extrabold px-2.5 py-1 rounded-lg border"
                        style={{
                          backgroundColor: `${subj.gradeBand.color}18`,
                          borderColor: `${subj.gradeBand.color}55`,
                          color: subj.gradeBand.color,
                        }}
                      >
                        {subj.gradeBand.grade} ({subj.gradeBand.gradePoint.toFixed(2)})
                      </span>
                    ) : (
                      <UnderstandingPill value={null} />
                    )}
                  </div>

                  <ScoreComparisonTile
                    originalPercent={subj.understandingPercent}
                    improvedPercent={subj.bestRetakePercent}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* AI Learning Report — Explicit Static Prototype Placeholder */}
      <section className="glass-panel p-6 space-y-4 border-violet-200/90 dark:border-violet-500/30 bg-gradient-to-br from-violet-500/[0.06] via-white/85 to-blue-500/[0.06] dark:from-violet-500/15 dark:via-surface/85 dark:to-blue-500/15">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">
                AI Personalized Learning Report
              </h2>
              <p className="text-xs text-muted">
                Topic-level strengths, error patterns, and recommended revision focus
              </p>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-300 dark:border-violet-500/30">
            Visual Placeholder Only • AI Build Phase Dec 11–20
          </span>
        </div>

        <PlaceholderNoticeBanner
          title="Static Prototype Preview"
          detail="Live AI synthesis is disabled during Round 1. In the authorized build window, AI insights will run exclusively via protected server-side Edge Functions."
        />

        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-white/80 dark:bg-elevated/80 border border-borderSubtle p-4 space-y-1">
            <p className="font-bold text-emerald-700 dark:text-emerald-300">
              Sample Strength Signal (Mockup)
            </p>
            <p className="text-muted leading-relaxed">
              Strong first-attempt accuracy in Software Engineering architectural modeling (90%) and OSI transport foundations (85%).
            </p>
          </div>
          <div className="rounded-xl bg-white/80 dark:bg-elevated/80 border border-borderSubtle p-4 space-y-1">
            <p className="font-bold text-amber-700 dark:text-amber-300">
              Sample Revision Focus (Mockup)
            </p>
            <p className="text-muted leading-relaxed">
              Review dynamic method dispatch in Java Polymorphism (original 72% → retake 92%) and prepare for Computer Architecture pipelining checks.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};