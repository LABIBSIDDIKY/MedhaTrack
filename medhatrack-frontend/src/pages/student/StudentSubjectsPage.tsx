import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  GraduationCap,
  User,
} from 'lucide-react';
import {
  getTierFromInstitutionalId,
  usePrototypeStore,
} from '../../context/PrototypeStore';
import {
  calculateAttendanceSummary,
  calculateUnderstanding,
  getExamScoreSummary,
} from '../../utils/metrics';
import {
  ScoreComparisonTile,
  UnderstandingPill,
} from '../../components/common/MetricPrimitives';
import { SearchInput } from '../../components/common/SearchInput';
import { matchesNameQuery } from '../../utils/search';

export const StudentSubjectsPage: React.FC = () => {
  const { db, activeStudentId, activeTier } = usePrototypeStore();
  const [teacherQuery, setTeacherQuery] = useState('');
  const [expandedCourseId, setExpandedCourseId] = useState<string>('');

  const studentProfile = useMemo(
    () => db.profiles.find((p) => p.id === activeStudentId),
    [db.profiles, activeStudentId]
  );

  const effectiveTier =
    getTierFromInstitutionalId(studentProfile?.institutionalId) ?? activeTier;

  const enrolledItems = useMemo(() => {
    const enrollments = db.studentCourses.filter(
      (sc) => sc.studentId === activeStudentId
    );
    return enrollments
      .map((sc) => {
        const course = db.courses.find((c) => c.id === sc.courseId);
        if (!course) return null;

        const teacherIds = db.teacherCourses
          .filter((tc) => tc.courseId === course.id)
          .map((tc) => tc.teacherId);
        const instructors = db.profiles.filter((p) => teacherIds.includes(p.id));

        const assignedTeacherTier = instructors
          .map((t) => getTierFromInstitutionalId(t.institutionalId))
          .find((t): t is '1' | '2' | '3' => Boolean(t));

        const termLower = course.offeringTerm.toLowerCase();
        const deptLower = course.department.toLowerCase();
        const courseTier: '1' | '2' | '3' =
          assignedTeacherTier ??
          (termLower.includes('ssc') || deptLower.startsWith('school')
            ? '1'
            : termLower.includes('hsc') || deptLower.startsWith('college')
            ? '2'
            : '3');

        if (effectiveTier && courseTier !== effectiveTier) {
          return null;
        }

        return { enrollment: sc, course, instructors, courseTier };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .filter((item) => {
        if (!teacherQuery.trim()) return true;
        const combined = `${item.course.code} ${item.course.title} ${item.instructors
          .map((i) => i.fullName)
          .join(' ')}`;
        return matchesNameQuery(combined, teacherQuery);
      })
      .sort(
        (a, b) =>
          a.course.catalogYear - b.course.catalogYear ||
          a.course.catalogSemester - b.course.catalogSemester ||
          a.course.code.localeCompare(b.course.code)
      );
  }, [db, activeStudentId, effectiveTier, teacherQuery]);

  useEffect(() => {
    if (enrolledItems.length === 0) {
      setExpandedCourseId('');
      return;
    }
    const stillExists = enrolledItems.some(
      (item) => item.course.id === expandedCourseId
    );
    if (!stillExists) {
      setExpandedCourseId(enrolledItems[0].course.id);
    }
  }, [enrolledItems, expandedCourseId]);

  // Group enrolled subjects by tier-appropriate track/term label
  const groupedByTerm = useMemo(() => {
    const map = new Map<string, typeof enrolledItems>();
    for (const item of enrolledItems) {
      const key =
        item.courseTier === '1'
          ? `School (SSC) · ${item.course.section}`
          : item.courseTier === '2'
          ? `College (HSC) · ${item.course.section}`
          : `Year ${item.course.catalogYear} · Semester ${item.course.catalogSemester}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return Array.from(map.entries());
  }, [enrolledItems]);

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-ink">
              My Subjects &amp; Lecture Trackers
            </h1>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/25">
              {tierLabel}
            </span>
          </div>
          <p className="text-sm text-muted mt-1">
            Showing subjects for {studentProfile?.fullName ?? 'active student'}. Teacher lecture delivery is tracked separately from your first-attempt understanding.
          </p>
        </div>

        <SearchInput
          value={teacherQuery}
          onChange={setTeacherQuery}
          placeholder="Search subject or instructor name..."
          ariaLabel="Search subject or instructor by name"
          className="w-full sm:w-72"
        />
      </div>

      {groupedByTerm.map(([termLabel, items]) => (
        <section key={termLabel} className="space-y-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
              {termLabel}
            </h2>
          </div>

          <div className="space-y-4">
            {items.map(({ enrollment, course, instructors }) => {
              const lectures = db.lectures
                .filter((l) => l.courseId === course.id)
                .sort((a, b) => a.lectureNumber - b.lectureNumber);
              const deliveredCount = lectures.filter(
                (l) => l.isCompletedByTeacher
              ).length;

              const courseAttempts = db.attempts.filter(
                (a) =>
                  a.studentId === activeStudentId && a.courseId === course.id
              );
              const understanding = calculateUnderstanding(courseAttempts);

              const courseAtt = db.attendance.filter(
                (a) =>
                  a.studentId === activeStudentId && a.courseId === course.id
              );
              const attSummary = calculateAttendanceSummary(
                courseAtt,
                db.institutionSettings.lateAttendanceWeight
              );

              const isExpanded = expandedCourseId === course.id;

              return (
                <div key={course.id} className="glass-panel overflow-hidden">
                  {/* Subject Tracker Header */}
                  <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
                          {course.code} • {course.section}
                        </span>
                        {enrollment.enrollmentType === 'cross_cohort' && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30">
                            Cross-Cohort (Catalog Y{course.catalogYear}·S{course.catalogSemester})
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-ink">{course.title}</h3>

                      <p className="text-xs text-muted flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-blue-600" />
                        <span>
                          Instructor:{' '}
                          <strong className="text-ink">
                            {instructors.map((i) => i.fullName).join(', ')}
                          </strong>
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="px-3 py-2 rounded-xl bg-elevated/90 border border-borderSubtle text-xs">
                        <p className="text-muted">Delivery</p>
                        <p className="font-bold text-ink">
                          {deliveredCount}/{lectures.length} Lectures
                        </p>
                      </div>

                      <div className="px-3 py-2 rounded-xl bg-elevated/90 border border-borderSubtle text-xs">
                        <p className="text-muted">Attendance</p>
                        <p className="font-bold text-ink">
                          {attSummary.attendedRate === null
                            ? 'No records'
                            : `${attSummary.attendedRate}%`}
                        </p>
                      </div>

                      <UnderstandingPill value={understanding} />

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCourseId(isExpanded ? '' : course.id)
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold fluid-interactive"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{isExpanded ? 'Hide Lectures' : 'Lecture Tracker'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Lecture-Level Tracker */}
                  {isExpanded && (
                    <div className="border-t border-borderSubtle bg-elevated/40 p-5 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted">
                        Lecture-Level Tracker (Delivery, Notes, Attendance &amp; Quiz Scores)
                      </p>

                      {lectures.map((lec) => {
                        const notesCount = db.lectureNotes.filter(
                          (n) => n.lectureId === lec.id
                        ).length;
                        const att = db.attendance.find(
                          (a) =>
                            a.lectureId === lec.id && a.studentId === activeStudentId
                        );
                        const linkedExam = db.exams.find(
                          (ex) => ex.lectureId === lec.id
                        );
                        const scoreSummary = linkedExam
                          ? getExamScoreSummary(
                              db.attempts,
                              linkedExam.id,
                              activeStudentId
                            )
                          : null;

                        return (
                          <div
                            key={lec.id}
                            className="rounded-xl bg-white/85 dark:bg-surface/90 border border-borderSubtle p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-bold text-blue-600 dark:text-brand-400">
                                    Lecture #{lec.lectureNumber}
                                  </span>
                                  {lec.isCompletedByTeacher ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                                      <CheckCircle2 className="w-3 h-3" /> Teacher Delivered
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                                      <Clock className="w-3 h-3" /> Upcoming Delivery
                                    </span>
                                  )}
                                </div>
                                <h4 className="font-bold text-sm text-ink mt-1">
                                  {lec.title}
                                </h4>
                                <p className="text-xs text-muted mt-0.5">
                                  {lec.description}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <Link
                                  to="/student/notes"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-elevated border border-borderSubtle text-ink font-medium hover:border-blue-400 fluid-interactive"
                                >
                                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                                  <span>{notesCount} Note{notesCount === 1 ? '' : 's'}</span>
                                </Link>

                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-elevated border border-borderSubtle font-semibold capitalize text-ink">
                                  <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>{att ? att.status : 'Not marked'}</span>
                                </span>
                              </div>
                            </div>

                            {linkedExam && scoreSummary && (
                              <div className="pt-2 border-t border-borderSubtle/70 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-semibold text-ink">
                                    Linked Quiz: {linkedExam.title}
                                  </span>
                                  <Link
                                    to={
                                      scoreSummary.originalAttempt
                                        ? `/student/exams/${linkedExam.id}/result`
                                        : `/student/exams/${linkedExam.id}/take`
                                    }
                                    className="font-semibold text-blue-600 dark:text-brand-400 hover:underline"
                                  >
                                    {scoreSummary.originalAttempt
                                      ? 'View Breakdown'
                                      : 'Take Quiz'}
                                  </Link>
                                </div>
                                <ScoreComparisonTile
                                  originalPercent={scoreSummary.originalPercent}
                                  improvedPercent={scoreSummary.improvedPercent}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};