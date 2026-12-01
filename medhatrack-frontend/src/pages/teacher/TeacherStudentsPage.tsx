import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, GraduationCap, Layers } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { buildYearSemesterSubjectTree } from '../../utils/grouping';
import { filterHierarchyTreeByStudentName } from '../../utils/search';
import { calculateAttendanceSummary, calculateUnderstanding } from '../../utils/metrics';
import { resolveGradeBand } from '../../utils/gradingScale';
import { SearchInput } from '../../components/common/SearchInput';
import { UnderstandingPill } from '../../components/common/MetricPrimitives';

export const TeacherStudentsPage: React.FC = () => {
  const { db, activeTeacherId } = usePrototypeStore();

  const [query, setQuery] = useState('');
  const [groupMode, setGroupMode] = useState<'student_cohort' | 'course_offering'>(
    'student_cohort'
  );

  const assignedCourseIds = useMemo(
    () =>
      new Set(
        db.teacherCourses
          .filter((tc) => tc.teacherId === activeTeacherId)
          .map((tc) => tc.courseId)
      ),
    [db.teacherCourses, activeTeacherId]
  );

  const hierarchyTree = useMemo(() => {
    const rawTree = buildYearSemesterSubjectTree(
      db.profiles,
      db.courses,
      db.studentCourses,
      groupMode,
      assignedCourseIds
    );
    return filterHierarchyTreeByStudentName(rawTree, query);
  }, [db.profiles, db.courses, db.studentCourses, groupMode, assignedCourseIds, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Authorized Students Directory
          </h1>
          <p className="text-sm text-muted mt-1">
            Grouped by Year → Semester → Subject. Click any student to inspect their full Year &amp; Semester transcript and Grade Bar Chart.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search student by name..."
            ariaLabel="Search authorized students by name"
            className="w-full sm:w-64"
          />

          <div className="glass-panel p-1 flex items-center gap-1 text-xs">
            <button
              type="button"
              onClick={() => setGroupMode('student_cohort')}
              className={`px-3 py-1.5 rounded-lg font-semibold fluid-interactive ${
                groupMode === 'student_cohort'
                  ? 'bg-blue-600 text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Student Cohort
            </button>
            <button
              type="button"
              onClick={() => setGroupMode('course_offering')}
              className={`px-3 py-1.5 rounded-lg font-semibold fluid-interactive ${
                groupMode === 'course_offering'
                  ? 'bg-blue-600 text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Course Catalog
            </button>
          </div>
        </div>
      </div>

      {hierarchyTree.length === 0 ? (
        <div className="glass-panel p-10 text-center text-sm text-muted">
          No students match your current search query.
        </div>
      ) : (
        <div className="space-y-6">
          {hierarchyTree.map((yearGroup) => (
            <section key={yearGroup.year} className="space-y-4">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-extrabold text-ink">
                  {yearGroup.label}
                </h2>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-elevated border border-borderSubtle text-muted">
                  {yearGroup.totalEnrollments} Enrollment{yearGroup.totalEnrollments === 1 ? '' : 's'}
                </span>
              </div>

              {yearGroup.semesters.map((semGroup) => (
                <div key={semGroup.semester} className="space-y-3 pl-0 sm:pl-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                    <Layers className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{semGroup.label}</span>
                  </div>

                  {semGroup.subjects.map((subj) => (
                    <div key={subj.course.id} className="glass-panel overflow-hidden">
                      <div className="px-5 py-3.5 bg-elevated/80 border-b border-borderSubtle flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-blue-600" />
                          <span className="font-bold text-sm text-ink">
                            {subj.course.code} — {subj.course.title} ({subj.course.section})
                          </span>
                        </div>
                        {subj.crossCohortCount > 0 && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30">
                            {subj.crossCohortCount} Cross-Cohort Student{subj.crossCohortCount === 1 ? '' : 's'}
                          </span>
                        )}
                      </div>

                      <div className="divide-y divide-borderSubtle/70">
                        {subj.students.map((item) => {
                          const stAttempts = db.attempts.filter(
                            (a) =>
                              a.studentId === item.student.id &&
                              a.courseId === subj.course.id
                          );
                          const understanding = calculateUnderstanding(stAttempts);
                          const band = resolveGradeBand(understanding);
                          const att = calculateAttendanceSummary(
                            db.attendance.filter(
                              (a) =>
                                a.studentId === item.student.id &&
                                a.courseId === subj.course.id
                            ),
                            db.institutionSettings.lateAttendanceWeight
                          );

                          return (
                            <div
                              key={`${subj.course.id}-${item.student.id}`}
                              className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-elevated/40"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                                  {item.student.initials}
                                </div>
                                <div>
                                  <Link
                                    to={`/teacher/students/${item.student.id}`}
                                    className="font-bold text-sm text-ink hover:text-blue-600 hover:underline"
                                  >
                                    {item.student.fullName}
                                  </Link>
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                                    <span>{item.cohortLabel}</span>
                                    {item.isCrossCohort && (
                                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold text-[10px]">
                                        Cross-Cohort
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-3">
                                <span className="text-xs text-muted">
                                  Attendance:{' '}
                                  <strong className="text-ink">
                                    {att.attendedRate === null
                                      ? '—'
                                      : `${att.attendedRate}%`}
                                  </strong>
                                </span>

                                <UnderstandingPill value={understanding} />

                                {band && (
                                  <span
                                    className="text-xs font-extrabold px-2 py-0.5 rounded-md border"
                                    style={{
                                      backgroundColor: `${band.color}18`,
                                      borderColor: `${band.color}55`,
                                      color: band.color,
                                    }}
                                  >
                                    {band.grade}
                                  </span>
                                )}

                                <Link
                                  to={`/teacher/students/${item.student.id}`}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold fluid-interactive"
                                >
                                  <span>Profile</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
};