import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Users } from 'lucide-react';
import {
  getTierFromInstitutionalId,
  usePrototypeStore,
} from '../../context/PrototypeStore';
import { calculateUnderstanding } from '../../utils/metrics';
import { UnderstandingPill } from '../../components/common/MetricPrimitives';

export const TeacherSubjectsPage: React.FC = () => {
  const { db, activeTeacherId, activeTier } = usePrototypeStore();

  const teacherProfile = useMemo(
    () => db.profiles.find((p) => p.id === activeTeacherId),
    [db.profiles, activeTeacherId]
  );

  const effectiveTier =
    getTierFromInstitutionalId(teacherProfile?.institutionalId) ?? activeTier;

  const assignedCourses = useMemo(() => {
    const ids = new Set(
      db.teacherCourses
        .filter((tc) => tc.teacherId === activeTeacherId)
        .map((tc) => tc.courseId)
    );

    return db.courses.filter((c) => {
      if (!ids.has(c.id)) return false;
      if (!effectiveTier) return true;

      const termLower = c.offeringTerm.toLowerCase();
      const deptLower = c.department.toLowerCase();
      const courseTier: '1' | '2' | '3' =
        termLower.includes('ssc') || deptLower.startsWith('school')
          ? '1'
          : termLower.includes('hsc') || deptLower.startsWith('college')
          ? '2'
          : '3';

      return courseTier === effectiveTier;
    });
  }, [db.teacherCourses, db.courses, activeTeacherId, effectiveTier]);

  const tierLabel =
    effectiveTier === '1'
      ? 'School (SSC)'
      : effectiveTier === '2'
      ? 'College (HSC)'
      : effectiveTier === '3'
      ? 'University'
      : 'Academic';

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-extrabold text-ink">My Assigned Subjects</h1>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/25">
            {tierLabel}
          </span>
        </div>
        <p className="text-sm text-muted mt-1">
          Showing subjects assigned to {teacherProfile?.fullName ?? 'active teacher'}. Open any workspace to manage lectures, notes, exams, attendance, students, and analytics.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {assignedCourses.map((course) => {
          const lectures = db.lectures.filter((l) => l.courseId === course.id);
          const delivered = lectures.filter((l) => l.isCompletedByTeacher).length;
          const enrolledCount = db.studentCourses.filter(
            (sc) => sc.courseId === course.id
          ).length;
          const courseOriginals = db.attempts.filter(
            (a) => a.courseId === course.id && a.attemptType === 'original'
          );
          const understanding = calculateUnderstanding(courseOriginals);

          const termSummary =
            effectiveTier === '1' || effectiveTier === '2'
              ? `${course.offeringTerm} • ${course.department}`
              : `Year ${course.catalogYear} · Sem ${course.catalogSemester} • ${course.offeringTerm}`;

          return (
            <div
              key={course.id}
              className="glass-panel p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
                    {course.code} • {course.section}
                  </span>
                  <span className="text-xs text-muted">{termSummary}</span>
                </div>

                <h2 className="text-xl font-bold text-ink">{course.title}</h2>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    <strong className="text-ink">{enrolledCount}</strong> Students
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <strong className="text-ink">
                      {delivered}/{lectures.length}
                    </strong>{' '}
                    Lectures Delivered
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-borderSubtle">
                <UnderstandingPill value={understanding} />

                <Link
                  to={`/teacher/subjects/${course.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold fluid-interactive"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Open 7-Tab Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};