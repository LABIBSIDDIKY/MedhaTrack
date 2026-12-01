import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  RotateCcw,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { getExamScoreSummary } from '../../utils/metrics';
import { ScoreComparisonTile } from '../../components/common/MetricPrimitives';

export const StudentExamsHub: React.FC = () => {
  const { db, activeStudentId } = usePrototypeStore();

  const enrolledCourseIds = useMemo(
    () =>
      new Set(
        db.studentCourses
          .filter((sc) => sc.studentId === activeStudentId)
          .map((sc) => sc.courseId)
      ),
    [db.studentCourses, activeStudentId]
  );

  const visibleExams = useMemo(
    () => db.exams.filter((ex) => enrolledCourseIds.has(ex.courseId)),
    [db.exams, enrolledCourseIds]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Exams &amp; Assessments</h1>
        <p className="text-sm text-muted mt-1">
          Original attempts count toward primary understanding and leaderboards. Eligible retakes use a shorter timer and record a separate Improved Score.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {visibleExams.map((exam) => {
          const course = db.courses.find((c) => c.id === exam.courseId);
          const summary = getExamScoreSummary(
            db.attempts,
            exam.id,
            activeStudentId
          );
          const hasOriginal = Boolean(summary.originalAttempt);

          return (
            <div
              key={exam.id}
              className="glass-panel p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
                    {course?.code} • {course?.title}
                  </span>
                  {hasOriginal ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Attempted
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-brand-400">
                      <ClipboardList className="w-3.5 h-3.5" /> Available
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-base font-bold text-ink">{exam.title}</h2>
                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    {exam.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    Original: {exam.durationMinutes} min
                  </span>
                  {exam.retakeAllowed && exam.retakeDurationMinutes && (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-medium">
                      <RotateCcw className="w-3.5 h-3.5" />
                      Retake: {exam.retakeDurationMinutes} min
                    </span>
                  )}
                  <span>Total: {exam.totalMarks} Marks</span>
                </div>

                <ScoreComparisonTile
                  originalPercent={summary.originalPercent}
                  improvedPercent={summary.improvedPercent}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-borderSubtle/70">
                {!hasOriginal ? (
                  <Link
                    to={`/student/exams/${exam.id}/take`}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold fluid-interactive"
                  >
                    <span>Start First Attempt</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to={`/student/exams/${exam.id}/result`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-elevated hover:bg-borderSubtle/60 border border-borderSubtle text-xs sm:text-sm font-semibold text-ink fluid-interactive"
                    >
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>View Results</span>
                    </Link>

                    {exam.retakeAllowed && (
                      <Link
                        to={`/student/exams/${exam.id}/take?mode=retake`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold fluid-interactive"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>
                          Retake ({exam.retakeDurationMinutes ?? exam.durationMinutes}m)
                        </span>
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};