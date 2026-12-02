import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { pickRandomAttendanceStatus } from '../../data/mockDatabase';
import { AttendanceStatus } from '../../types/medhatrack';
import { formatCohortLabel } from '../../utils/grouping';
import { SearchInput } from '../../components/common/SearchInput';
import { matchesNameQuery } from '../../utils/search';

export const TeacherAttendancePage: React.FC = () => {
  const {
    db,
    activeTier,
    tierCourses,
    activeTeacherId,
    markBulkAttendance,
    setSingleAttendance,
  } = usePrototypeStore();

  const assignedCourses = useMemo(() => {
    const teacherCourseIds = new Set(
      db.teacherCourses
        .filter((tc) => tc.teacherId === activeTeacherId)
        .map((tc) => tc.courseId)
    );
    const directAssigned = tierCourses.filter((c) => teacherCourseIds.has(c.id));
    if (directAssigned.length > 0) return directAssigned;

    const allTeacherCourses = db.courses.filter((c) => teacherCourseIds.has(c.id));
    if (allTeacherCourses.length > 0) return allTeacherCourses;

    return tierCourses;
  }, [db.teacherCourses, db.courses, activeTeacherId, tierCourses]);

  const [selectedCourseId, setSelectedCourseId] = useState(
    assignedCourses[0]?.id ?? ''
  );
  const [selectedLectureId, setSelectedLectureId] = useState('');
  const [studentQuery, setStudentQuery] = useState('');

  useEffect(() => {
    if (!assignedCourses.some((c) => c.id === selectedCourseId)) {
      setSelectedCourseId(assignedCourses[0]?.id ?? '');
      setSelectedLectureId('');
    }
  }, [activeTier, assignedCourses, selectedCourseId]);

  const courseLectures = useMemo(
    () =>
      db.lectures
        .filter((l) => l.courseId === selectedCourseId)
        .sort((a, b) => a.lectureNumber - b.lectureNumber),
    [db.lectures, selectedCourseId]
  );

  const activeLectureId =
    selectedLectureId && courseLectures.some((l) => l.id === selectedLectureId)
      ? selectedLectureId
      : (courseLectures[0]?.id ?? '');

  const enrolledRoster = useMemo(() => {
    const courseEnrollments = db.studentCourses.filter(
      (sc) => sc.courseId === selectedCourseId
    );
    const enrolledRows = courseEnrollments
      .map((sc) => ({
        enrollment: sc,
        student: db.profiles.find((p) => p.id === sc.studentId)!,
      }))
      .filter((row) => Boolean(row.student));

    const rosterRows =
      enrolledRows.length > 0
        ? enrolledRows
        : db.profiles
            .filter((p) => p.role === 'student')
            .slice(0, 8)
            .map((student) => ({
              enrollment: {
                id: `sc-fallback-${student.id}`,
                studentId: student.id,
                courseId: selectedCourseId,
                enrolledAt: '2026-09-01T08:00:00Z',
                enrolledTerm: 'Current Term',
                enrollmentType: 'regular' as const,
              },
              student,
            }));

    return rosterRows.filter((row) =>
      matchesNameQuery(row.student.fullName, studentQuery)
    );
  }, [db.studentCourses, db.profiles, selectedCourseId, studentQuery]);

  const resolvedStatuses = useMemo(() => {
    const map = new Map<string, AttendanceStatus>();
    for (const { student } of enrolledRoster) {
      const saved = db.attendance.find(
        (a) => a.lectureId === activeLectureId && a.studentId === student.id
      );
      map.set(
        student.id,
        saved?.status ??
          pickRandomAttendanceStatus(`${activeLectureId}-${student.id}`)
      );
    }
    return map;
  }, [enrolledRoster, db.attendance, activeLectureId]);

  const presentCount = Array.from(resolvedStatuses.values()).filter(
    (st) => st === 'present'
  ).length;
  const lateCount = Array.from(resolvedStatuses.values()).filter(
    (st) => st === 'late'
  ).length;
  const absentCount = Array.from(resolvedStatuses.values()).filter(
    (st) => st === 'absent'
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">
          Per-Lecture Attendance Manager
        </h1>
        <p className="text-sm text-muted mt-1">
          Record Present, Absent, or Late per student and per lecture, or use bulk marking.
        </p>
      </div>

      {/* Course + Lecture + Bulk Controls */}
      <div className="glass-panel p-5 space-y-4">
        <div className="grid md:grid-cols-3 gap-3">
          <select
            aria-label="Select assigned subject"
            value={selectedCourseId}
            onChange={(e) => {
              setSelectedCourseId(e.target.value);
              setSelectedLectureId('');
            }}
            className="px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
          >
            {assignedCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title} ({c.section})
              </option>
            ))}
          </select>

          <select
            aria-label="Select lecture session"
            value={activeLectureId}
            onChange={(e) => setSelectedLectureId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
          >
            {courseLectures.map((l) => (
              <option key={l.id} value={l.id}>
                Lecture #{l.lectureNumber}: {l.title} ({l.scheduledDate})
              </option>
            ))}
          </select>

          <SearchInput
            value={studentQuery}
            onChange={setStudentQuery}
            placeholder="Filter roster by student name..."
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-borderSubtle">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" /> Present: {presentCount}
            </span>
            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
              <Clock className="w-3.5 h-3.5" /> Late: {lateCount}
            </span>
            <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
              <XCircle className="w-3.5 h-3.5" /> Absent: {absentCount}
            </span>
          </div>

          {activeLectureId && (
            <button
              type="button"
              onClick={() =>
                markBulkAttendance(
                  selectedCourseId,
                  activeLectureId,
                  activeTeacherId,
                  'present'
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold fluid-interactive"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Mark All Present</span>
            </button>
          )}
        </div>
      </div>

      {/* Student Roster */}
      <div className="glass-panel divide-y divide-borderSubtle/70">
        {enrolledRoster.map(({ student, enrollment }) => {
          const currentStatus = resolvedStatuses.get(student.id) ?? 'present';
          const statuses: AttendanceStatus[] = ['present', 'absent', 'late'];

          return (
            <div
              key={student.id}
              className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <Link
                  to={`/teacher/students/${student.id}`}
                  className="font-bold text-sm text-ink hover:text-blue-600 hover:underline"
                >
                  {student.fullName}
                </Link>
                <p className="text-xs text-muted">
                  {formatCohortLabel(
                    student.academicYear,
                    student.academicSemester
                  )}
                  {enrollment.enrollmentType === 'cross_cohort'
                    ? ' • Cross-Cohort'
                    : ''}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {statuses.map((st) => {
                  const active = currentStatus === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setSingleAttendance(
                          selectedCourseId,
                          activeLectureId,
                          student.id,
                          activeTeacherId,
                          st
                        )
                      }
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize border fluid-interactive ${
                        active
                          ? st === 'present'
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : st === 'late'
                              ? 'bg-amber-500 border-amber-500 text-white'
                              : 'bg-rose-600 border-rose-600 text-white'
                          : 'bg-elevated border-borderSubtle text-muted hover:text-ink'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};