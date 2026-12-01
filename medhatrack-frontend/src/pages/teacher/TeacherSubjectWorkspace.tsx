import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  FilePlus2,
  FileText,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { AttendanceStatus } from '../../types/medhatrack';
import {
  calculateAttendanceSummary,
  calculateUnderstanding,
} from '../../utils/metrics';
import { buildClassGradePieData } from '../../utils/gradingScale';
import { formatCohortLabel } from '../../utils/grouping';
import { ClassGradePieChart } from '../../components/charts/ClassGradePieChart';
import { UnderstandingPill } from '../../components/common/MetricPrimitives';
import { SearchInput } from '../../components/common/SearchInput';
import { matchesNameQuery } from '../../utils/search';

type WorkspaceTab =
  | 'Overview'
  | 'Lectures'
  | 'Notes'
  | 'Exams'
  | 'Attendance'
  | 'Students'
  | 'Analytics';

const TABS: WorkspaceTab[] = [
  'Overview',
  'Lectures',
  'Notes',
  'Exams',
  'Attendance',
  'Students',
  'Analytics',
];

export const TeacherSubjectWorkspace: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const {
    db,
    activeTeacherId,
    toggleLectureCompleted,
    addLecture,
    addLectureNote,
    replaceLectureNote,
    deleteLectureNote,
    markBulkAttendance,
    setSingleAttendance,
  } = usePrototypeStore();

  const assignedCourses = useMemo(() => {
    const ids = new Set(
      db.teacherCourses
        .filter((tc) => tc.teacherId === activeTeacherId)
        .map((tc) => tc.courseId)
    );
    return db.courses.filter((c) => ids.has(c.id));
  }, [db.teacherCourses, db.courses, activeTeacherId]);

  const course =
    assignedCourses.find((c) => c.id === courseId) ?? assignedCourses[0];

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('Overview');

  // New Lecture Form State
  const [lecTitle, setLecTitle] = useState('');
  const [lecDesc, setLecDesc] = useState('');
  const [lecDate, setLecDate] = useState('2026-12-05');

  // New Note Form State
  const [noteLectureId, setNoteLectureId] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteFileName, setNoteFileName] = useState('');

  // Attendance Lecture Selector
  const [attLectureId, setAttLectureId] = useState('');

  // Students Tab Search
  const [studentSearch, setStudentSearch] = useState('');

  if (!course) {
    return (
      <div className="glass-panel p-8">
        <p className="text-sm text-ink">No assigned courses found.</p>
      </div>
    );
  }

  const courseLectures = db.lectures
    .filter((l) => l.courseId === course.id)
    .sort((a, b) => a.lectureNumber - b.lectureNumber);

  const selectedAttLectureId =
    attLectureId && courseLectures.some((l) => l.id === attLectureId)
      ? attLectureId
      : (courseLectures[0]?.id ?? '');

  const selectedNoteLectureId =
    noteLectureId && courseLectures.some((l) => l.id === noteLectureId)
      ? noteLectureId
      : (courseLectures[0]?.id ?? '');

  const enrolledStudents = db.studentCourses
    .filter((sc) => sc.courseId === course.id)
    .map((sc) => {
      const student = db.profiles.find((p) => p.id === sc.studentId)!;
      return { enrollment: sc, student };
    })
    .filter((item) => Boolean(item.student));

  const courseNotes = db.lectureNotes.filter((n) => n.courseId === course.id);
  const courseExams = db.exams.filter((e) => e.courseId === course.id);
  const classOriginals = db.attempts.filter(
    (a) => a.courseId === course.id && a.attemptType === 'original'
  );
  const classUnderstanding = calculateUnderstanding(classOriginals);
  const pieData = buildClassGradePieData(
    course.id,
    db.studentCourses,
    db.attempts
  );

  const handleCreateLecture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lecTitle.trim()) return;
    addLecture({
      courseId: course.id,
      lectureNumber: courseLectures.length + 1,
      title: lecTitle.trim(),
      description: lecDesc.trim() || 'Lecture topic and guided exercises.',
      scheduledDate: lecDate,
      isCompletedByTeacher: false,
    });
    setLecTitle('');
    setLecDesc('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !selectedNoteLectureId) return;
    const cleanFile =
      noteFileName.trim() ||
      `${course.code}_${noteTitle.trim().replace(/\s+/g, '_')}.pdf`;
    addLectureNote({
      lectureId: selectedNoteLectureId,
      courseId: course.id,
      title: noteTitle.trim(),
      fileName: cleanFile.endsWith('.pdf') ? cleanFile : `${cleanFile}.pdf`,
      fileType: 'PDF',
      fileSizeLabel: '1.5 MB',
      uploadedByTeacherId: activeTeacherId,
      uploadedAt: new Date().toISOString(),
      accessScope: 'enrolled_and_assigned_only',
    });
    setNoteTitle('');
    setNoteFileName('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            to="/teacher/subjects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Subjects
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
              {course.code} • {course.section}
            </span>
            <span className="text-xs text-muted">
              Year {course.catalogYear} · Semester {course.catalogSemester} •{' '}
              {course.offeringTerm}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-ink">{course.title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <UnderstandingPill value={classUnderstanding} />
        </div>
      </div>

      {/* 7-Tab Navigation Bar */}
      <div className="glass-panel p-1.5 flex flex-wrap gap-1">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold fluid-interactive ${
              activeTab === tab
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-muted hover:text-ink hover:bg-elevated'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'Overview' && (
        <div className="grid md:grid-cols-3 gap-4">
          <div className="glass-panel p-5 space-y-1">
            <p className="text-xs font-semibold uppercase text-muted">
              Enrolled Students
            </p>
            <p className="text-2xl font-extrabold text-ink">
              {enrolledStudents.length}
            </p>
            <p className="text-xs text-muted">
              Includes regular &amp; cross-cohort enrollments
            </p>
          </div>
          <div className="glass-panel p-5 space-y-1">
            <p className="text-xs font-semibold uppercase text-muted">
              Lecture Delivery Status
            </p>
            <p className="text-2xl font-extrabold text-ink">
              {courseLectures.filter((l) => l.isCompletedByTeacher).length} /{' '}
              {courseLectures.length}
            </p>
            <p className="text-xs text-muted">
              Teacher delivery (distinct from mastery)
            </p>
          </div>
          <div className="glass-panel p-5 space-y-1">
            <p className="text-xs font-semibold uppercase text-muted">
              Published Assessments
            </p>
            <p className="text-2xl font-extrabold text-ink">{courseExams.length}</p>
            <Link
              to="/teacher/assessments/new"
              className="inline-block text-xs font-semibold text-blue-600 dark:text-brand-400 hover:underline pt-1"
            >
              + Author New Exam
            </Link>
          </div>
        </div>
      )}

      {/* TAB 2: LECTURES */}
      {activeTab === 'Lectures' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateLecture}
            className="lg:col-span-4 glass-panel p-5 space-y-4"
          >
            <h2 className="text-base font-bold text-ink">Add Lecture</h2>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Lecture Title *</span>
              <input
                type="text"
                value={lecTitle}
                onChange={(e) => setLecTitle(e.target.value)}
                placeholder="e.g., Dynamic Routing Protocols"
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Description</span>
              <textarea
                rows={3}
                value={lecDesc}
                onChange={(e) => setLecDesc(e.target.value)}
                placeholder="Key learning topics..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Scheduled Date</span>
              <input
                type="date"
                value={lecDate}
                onChange={(e) => setLecDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold fluid-interactive"
            >
              <Plus className="w-4 h-4" />
              <span>Create Lecture #{courseLectures.length + 1}</span>
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {courseLectures.map((lec) => (
              <div
                key={lec.id}
                className="glass-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-bold text-blue-600 dark:text-brand-400">
                    Lecture #{lec.lectureNumber} • {lec.scheduledDate}
                  </span>
                  <h3 className="font-bold text-base text-ink">{lec.title}</h3>
                  <p className="text-xs text-muted mt-0.5">{lec.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleLectureCompleted(lec.id, activeTeacherId)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border shrink-0 fluid-interactive ${
                    lec.isCompletedByTeacher
                      ? 'bg-emerald-500/12 border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-elevated border-borderSubtle text-muted hover:text-ink'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {lec.isCompletedByTeacher
                      ? 'Delivered (Confirmed)'
                      : 'Mark Delivered'}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: NOTES (Multi-file upload/replace/delete simulation) */}
      {activeTab === 'Notes' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddNote}
            className="lg:col-span-4 glass-panel p-5 space-y-4"
          >
            <h2 className="text-base font-bold text-ink">Attach Lecture Note</h2>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Target Lecture</span>
              <select
                value={selectedNoteLectureId}
                onChange={(e) => setNoteLectureId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              >
                {courseLectures.map((l) => (
                  <option key={l.id} value={l.id}>
                    Lecture #{l.lectureNumber}: {l.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Note Title *</span>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="e.g., Week 3 Summary Slides"
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">File Name (.pdf)</span>
              <input
                type="text"
                value={noteFileName}
                onChange={(e) => setNoteFileName(e.target.value)}
                placeholder="e.g., Week3_Slides.pdf"
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold fluid-interactive"
            >
              <Plus className="w-4 h-4" />
              <span>Add Note Attachment</span>
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {courseNotes.map((note) => {
              const lec = courseLectures.find((l) => l.id === note.lectureId);
              return (
                <div
                  key={note.id}
                  className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[11px] font-bold text-blue-600 dark:text-brand-400">
                        Lecture #{lec?.lectureNumber ?? '?'}
                      </span>
                      <h3 className="font-bold text-sm text-ink">{note.title}</h3>
                      <p className="text-xs text-muted">
                        {note.fileName} • {note.fileSizeLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        replaceLectureNote(note.id, {
                          fileName: `Revised_${note.fileName}`,
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-elevated border border-borderSubtle text-xs font-semibold text-ink hover:border-blue-400 fluid-interactive"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLectureNote(note.id)}
                      aria-label={`Delete ${note.title}`}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-500/12 fluid-interactive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: EXAMS */}
      {activeTab === 'Exams' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">
              Subject Exams ({courseExams.length})
            </h2>
            <Link
              to="/teacher/assessments/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold fluid-interactive"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>Author New Exam</span>
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {courseExams.map((ex) => (
              <div key={ex.id} className="glass-panel p-5 space-y-2">
                <h3 className="font-bold text-base text-ink">{ex.title}</h3>
                <p className="text-xs text-muted">{ex.description}</p>
                <p className="text-xs font-semibold text-ink pt-1">
                  {ex.totalMarks} Marks • {ex.durationMinutes} min
                  {ex.retakeAllowed && ex.retakeDurationMinutes
                    ? ` (Retake: ${ex.retakeDurationMinutes} min)`
                    : ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ATTENDANCE (Per-Student, Per-Lecture + Bulk Mark) */}
      {activeTab === 'Attendance' && (
        <div className="glass-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-muted">
                Select Lecture:
              </label>
              <select
                value={selectedAttLectureId}
                onChange={(e) => setAttLectureId(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              >
                {courseLectures.map((l) => (
                  <option key={l.id} value={l.id}>
                    Lecture #{l.lectureNumber}: {l.title} ({l.scheduledDate})
                  </option>
                ))}
              </select>
            </div>

            {selectedAttLectureId && (
              <button
                type="button"
                onClick={() =>
                  markBulkAttendance(
                    course.id,
                    selectedAttLectureId,
                    activeTeacherId,
                    'present'
                  )
                }
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold fluid-interactive"
              >
                Mark All Present (Bulk)
              </button>
            )}
          </div>

          <div className="divide-y divide-borderSubtle/70">
            {enrolledStudents.map(({ student, enrollment }) => {
              const record = db.attendance.find(
                (a) =>
                  a.lectureId === selectedAttLectureId &&
                  a.studentId === student.id
              );
              const statuses: AttendanceStatus[] = ['present', 'absent', 'late'];

              return (
                <div
                  key={student.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <Link
                      to={`/teacher/students/${student.id}`}
                      className="font-bold text-sm text-ink hover:text-blue-600"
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
                      const active = record?.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            setSingleAttendance(
                              course.id,
                              selectedAttLectureId,
                              student.id,
                              activeTeacherId,
                              st
                            )
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize border fluid-interactive ${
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
      )}

      {/* TAB 6: STUDENTS (Searchable + Click to Full Transcript Profile) */}
      {activeTab === 'Students' && (
        <div className="glass-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Enrolled Students ({enrolledStudents.length})</span>
            </h2>
            <SearchInput
              value={studentSearch}
              onChange={setStudentSearch}
              placeholder="Search student by name..."
              className="w-full sm:w-64"
            />
          </div>

          <div className="divide-y divide-borderSubtle/70">
            {enrolledStudents
              .filter(({ student }) =>
                matchesNameQuery(student.fullName, studentSearch)
              )
              .map(({ student, enrollment }) => {
                const stAttempts = db.attempts.filter(
                  (a) => a.studentId === student.id && a.courseId === course.id
                );
                const stUnderstanding = calculateUnderstanding(stAttempts);
                const stAtt = calculateAttendanceSummary(
                  db.attendance.filter(
                    (a) =>
                      a.studentId === student.id && a.courseId === course.id
                  ),
                  db.institutionSettings.lateAttendanceWeight
                );

                return (
                  <div
                    key={student.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <Link
                        to={`/teacher/students/${student.id}`}
                        className="font-bold text-sm text-ink hover:text-blue-600 underline-offset-2 hover:underline"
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

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs text-muted">
                        Attendance:{' '}
                        <strong className="text-ink">
                          {stAtt.attendedRate === null
                            ? '—'
                            : `${stAtt.attendedRate}%`}
                        </strong>
                      </span>
                      <UnderstandingPill value={stUnderstanding} />
                      <Link
                        to={`/teacher/students/${student.id}`}
                        className="px-3 py-1.5 rounded-xl bg-elevated hover:bg-blue-600 hover:text-white border border-borderSubtle text-xs font-semibold text-ink fluid-interactive"
                      >
                        Full Transcript
                      </Link>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 7: ANALYTICS */}
      {activeTab === 'Analytics' && (
        <ClassGradePieChart
          course={course}
          slices={pieData.slices}
          assessedStudentsCount={pieData.assessedStudentsCount}
          unassessedStudentsCount={pieData.unassessedStudentsCount}
          totalEnrolledCount={pieData.totalEnrolledCount}
        />
      )}
    </div>
  );
};