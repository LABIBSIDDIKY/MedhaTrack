import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, GraduationCap, Lock, ShieldCheck } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { formatCohortLabel } from '../../utils/grouping';
import {
  buildStudentGradeBarData,
  buildStudentResultsByYearSemester,
} from '../../utils/gradingScale';
import { StudentGradeBarChart } from '../../components/charts/StudentGradeBarChart';
import { UnderstandingPill } from '../../components/common/MetricPrimitives';

export const TeacherStudentProfileView: React.FC = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const { db, activeTeacherId } = usePrototypeStore();

  const student = db.profiles.find(
    (p) => p.id === studentId && p.role === 'student'
  );

  const teacherAssignedCourseIds = useMemo(
    () =>
      new Set(
        db.teacherCourses
          .filter((tc) => tc.teacherId === activeTeacherId)
          .map((tc) => tc.courseId)
      ),
    [db.teacherCourses, activeTeacherId]
  );

  const { groups, allResults, cumulativeGpa } = useMemo(() => {
    if (!student) {
      return { groups: [], allResults: [], cumulativeGpa: null };
    }
    return buildStudentResultsByYearSemester(
      student.id,
      db.courses,
      db.studentCourses,
      db.attempts,
      teacherAssignedCourseIds
    );
  }, [student, db.courses, db.studentCourses, db.attempts, teacherAssignedCourseIds]);

  const gradeBarData = useMemo(
    () => buildStudentGradeBarData(allResults),
    [allResults]
  );

  if (!student) {
    return (
      <div className="glass-panel p-8 space-y-4">
        <p className="text-sm text-ink font-semibold">
          Student profile not found or unauthorized.
        </p>
        <Link
          to="/teacher/students"
          className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Link
            to="/teacher/students"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Authorized Students
          </Link>
          <div className="flex items-center gap-4">
            {student.avatarUrl ? (
              <img
                src={student.avatarUrl}
                alt={student.fullName}
                className="w-14 h-14 rounded-2xl object-cover border border-blue-300"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-lg font-bold text-white shadow-sm">
                {student.initials}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-extrabold text-ink">{student.fullName}</h1>
              <p className="text-sm text-muted">
                {student.department} •{' '}
                <span className="text-blue-600 dark:text-brand-300 font-semibold">
                  {formatCohortLabel(student.academicYear, student.academicSemester)}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="glass-panel px-4 py-3 text-center min-w-[125px]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Cumulative GPA
            </p>
            <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {cumulativeGpa === null ? 'N/A' : cumulativeGpa.toFixed(2)}
            </p>
          </div>
          <div className="glass-panel px-4 py-3 text-center min-w-[125px]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Enrolled Subjects
            </p>
            <p className="text-xl font-extrabold text-ink mt-0.5">
              {allResults.length}
            </p>
          </div>
        </div>
      </div>

      {/* Security Scope Banner */}
      <div className="rounded-xl bg-blue-500/10 border border-blue-200 dark:border-brand-500/25 px-4 py-3 flex items-start gap-3 text-xs text-ink">
        <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <p>
          <strong>Authorized Transcript View:</strong> All subject results are shown sorted by Year and Semester. Detailed exam scripts and per-lecture attendance remain scoped strictly to your assigned classes.
        </p>
      </div>

      {/* Grade Bar Chart (One Bar per Grade A+ through F) */}
      <StudentGradeBarChart
        data={gradeBarData}
        title={`${student.fullName} — Grade Distribution Bar Chart`}
      />

      {/* Results Sorted by Year -> Semester */}
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-ink">
            All Subject Results (Sorted by Year &amp; Semester)
          </h2>
        </div>

        {groups.map((group) => (
          <section key={group.termLabel} className="glass-panel overflow-hidden">
            <div className="px-5 py-3.5 bg-elevated/80 border-b border-borderSubtle flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-ink text-sm">{group.termLabel}</h3>
              </div>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/12 border border-emerald-200 dark:border-emerald-500/25 px-2.5 py-1 rounded-full">
                Term GPA:{' '}
                {group.termGpa === null ? 'Not assessed' : group.termGpa.toFixed(2)}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-muted border-b border-borderSubtle">
                  <tr>
                    <th className="px-5 py-3">Subject</th>
                    <th className="px-5 py-3">Primary Understanding</th>
                    <th className="px-5 py-3">Grade</th>
                    <th className="px-5 py-3">Grade Point</th>
                    <th className="px-5 py-3">Improved Score (Retake)</th>
                    <th className="px-5 py-3">Access Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderSubtle/70">
                  {group.subjects.map((row) => (
                    <tr key={row.course.id} className="hover:bg-elevated/40">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-ink">
                          {row.course.code} — {row.course.title}
                        </div>
                        {row.isCrossCohort && (
                          <span className="inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25">
                            Cross-Cohort Enrollment
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <UnderstandingPill value={row.understandingPercent} />
                      </td>
                      <td className="px-5 py-3.5">
                        {row.gradeBand ? (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold border"
                            style={{
                              backgroundColor: `${row.gradeBand.color}18`,
                              borderColor: `${row.gradeBand.color}55`,
                              color: row.gradeBand.color,
                            }}
                          >
                            {row.gradeBand.grade} • {row.gradeBand.interpretation}
                          </span>
                        ) : (
                          <span className="text-xs text-muted">Not assessed</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-ink">
                        {row.gradeBand ? row.gradeBand.gradePoint.toFixed(2) : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        {row.bestRetakePercent !== null ? (
                          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/12 border border-emerald-200 dark:border-emerald-500/25 px-2.5 py-1 rounded-full">
                            {row.bestRetakePercent}% (Separate)
                          </span>
                        ) : (
                          <span className="text-xs text-muted">No retake</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {row.isAssignedToViewingTeacher ? (
                          <span className="text-xs font-semibold text-blue-600 dark:text-brand-300">
                            Your Assigned Class
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-muted">
                            <Lock className="w-3 h-3" /> Summary Only
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};