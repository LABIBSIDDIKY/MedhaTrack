import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import {
  buildTeacherCombinedLeaderboard,
  calculateAttendanceSummary,
  calculateUnderstanding,
  detectAtRiskStudents,
} from '../../utils/metrics';
import { buildClassGradePieData } from '../../utils/gradingScale';
import { StatCard } from '../../components/common/MetricPrimitives';
import { ClassTrendChart, ClassTrendPoint } from '../../components/charts/ClassTrendChart';
import { AttendanceDonutChart } from '../../components/charts/AttendanceDonutChart';
import { ClassGradePieChart } from '../../components/charts/ClassGradePieChart';
import {
  cardRevealVariants,
  staggerContainerVariants,
} from '../../utils/motion';

const MOCK_TREND_DATA: ClassTrendPoint[] = [
  { week: 'Week 1', currentClass: 74, previousCohort: 70 },
  { week: 'Week 2', currentClass: 78, previousCohort: 73 },
  { week: 'Week 3', currentClass: 81, previousCohort: 75 },
  { week: 'Week 4', currentClass: 84, previousCohort: 77 },
];

export const TeacherDashboard: React.FC = () => {
  const { db, activeTeacherId, toggleLectureCompleted } = usePrototypeStore();

  const teacher = db.profiles.find((p) => p.id === activeTeacherId)!;

  const assignedCourses = useMemo(() => {
    const ids = new Set(
      db.teacherCourses
        .filter((tc) => tc.teacherId === activeTeacherId)
        .map((tc) => tc.courseId)
    );
    return db.courses.filter((c) => ids.has(c.id));
  }, [db.teacherCourses, db.courses, activeTeacherId]);

  const assignedCourseIds = useMemo(
    () => new Set(assignedCourses.map((c) => c.id)),
    [assignedCourses]
  );

  const uniqueStudentIds = useMemo(
    () =>
      new Set(
        db.studentCourses
          .filter((sc) => assignedCourseIds.has(sc.courseId))
          .map((sc) => sc.studentId)
      ),
    [db.studentCourses, assignedCourseIds]
  );

  const classOriginals = useMemo(
    () =>
      db.attempts.filter(
        (a) => assignedCourseIds.has(a.courseId) && a.attemptType === 'original'
      ),
    [db.attempts, assignedCourseIds]
  );

  const avgClassUnderstanding = useMemo(
    () => calculateUnderstanding(classOriginals),
    [classOriginals]
  );

  const teacherRank = useMemo(() => {
    const board = buildTeacherCombinedLeaderboard(
      db.profiles,
      db.courses,
      db.teacherCourses,
      db.attempts
    );
    return board.find((e) => e.profileId === activeTeacherId)?.rank ?? null;
  }, [db.profiles, db.courses, db.teacherCourses, db.attempts, activeTeacherId]);

  const classAttendance = useMemo(() => {
    const records = db.attendance.filter((a) => assignedCourseIds.has(a.courseId));
    return calculateAttendanceSummary(
      records,
      db.institutionSettings.lateAttendanceWeight
    );
  }, [db.attendance, assignedCourseIds, db.institutionSettings.lateAttendanceWeight]);

  const atRiskAlerts = useMemo(
    () =>
      detectAtRiskStudents(
        activeTeacherId,
        db.profiles,
        db.courses,
        db.teacherCourses,
        db.studentCourses,
        db.attendance,
        db.attempts,
        db.institutionSettings.lateAttendanceWeight
      ),
    [
      activeTeacherId,
      db.profiles,
      db.courses,
      db.teacherCourses,
      db.studentCourses,
      db.attendance,
      db.attempts,
      db.institutionSettings.lateAttendanceWeight,
    ]
  );

  const assignedLectures = useMemo(
    () =>
      db.lectures
        .filter((l) => assignedCourseIds.has(l.courseId))
        .sort((a, b) => a.lectureNumber - b.lectureNumber),
    [db.lectures, assignedCourseIds]
  );

  const pendingGradingCount = useMemo(
    () =>
      db.attempts.filter(
        (a) =>
          assignedCourseIds.has(a.courseId) &&
          a.gradingStatus === 'pending_teacher_review'
      ).length,
    [db.attempts, assignedCourseIds]
  );

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header Banner */}
      <motion.div
        variants={cardRevealVariants}
        className="glass-panel p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transform-gpu"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-brand-400">
            Faculty Command Center • Mentor ID {teacher.institutionalId}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
            Good Morning, {teacher.fullName}!
          </h1>
          <p className="text-sm text-muted mt-1">
            Monitor collective student understanding, lecture delivery, attendance, and per-class grade distributions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/teacher/assessments/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-sm fluid-interactive"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Create Exam</span>
          </Link>

          <Link
            to="/teacher/grading"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/85 dark:bg-elevated hover:bg-elevated border border-borderSubtle text-ink text-xs sm:text-sm font-semibold fluid-interactive"
          >
            <ClipboardCheck className="w-4 h-4 text-emerald-600" />
            <span>
              Grading Queue{pendingGradingCount > 0 ? ` (${pendingGradingCount})` : ''}
            </span>
          </Link>
        </div>
      </motion.div>

      {/* 4 Colorful Glass KPI Cards */}
      <motion.div
        variants={cardRevealVariants}
        className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 transform-gpu"
      >
        <StatCard
          label="Assigned Subjects"
          numericValue={assignedCourses.length}
          subtitle="Active sections this term"
          icon={<BookOpen className="w-5 h-5" />}
          colorScheme="blue"
        />
        <StatCard
          label="Total Students"
          numericValue={uniqueStudentIds.size}
          subtitle="Across assigned classes"
          icon={<Users className="w-5 h-5" />}
          colorScheme="emerald"
        />
        <StatCard
          label="Avg Class Understanding"
          staticValue={
            avgClassUnderstanding === null
              ? 'Not assessed'
              : `${avgClassUnderstanding}%`
          }
          delta="First-attempt"
          subtitle="Aggregated class marks"
          icon={<TrendingUp className="w-5 h-5" />}
          colorScheme="violet"
        />
        <StatCard
          label="Teacher Rank"
          staticValue={teacherRank ? `#${teacherRank}` : 'Unranked'}
          subtitle="Combined normalized standing"
          icon={<Trophy className="w-5 h-5" />}
          colorScheme="amber"
        />
      </motion.div>

      {/* Trend + Attendance Overview */}
      <motion.div
        variants={cardRevealVariants}
        className="grid lg:grid-cols-12 gap-6 items-start transform-gpu"
      >
        <div className="lg:col-span-7">
          <ClassTrendChart data={MOCK_TREND_DATA} />
        </div>
        <div className="lg:col-span-5">
          <AttendanceDonutChart
            present={classAttendance.present}
            late={classAttendance.late}
            absent={classAttendance.absent}
            attendedRate={classAttendance.attendedRate}
          />
        </div>
      </motion.div>

      {/* Per-Class Grade Distribution Pie Charts (All Students in Each Class) */}
      <motion.section variants={cardRevealVariants} className="space-y-4 transform-gpu">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-ink">
              Class Grade Distributions (A+ to F)
            </h2>
            <p className="text-xs text-muted">
              Multi-color grade breakdown across all enrolled students in each of your classes
            </p>
          </div>
          <Link
            to="/teacher/analytics"
            className="text-xs font-semibold text-blue-600 dark:text-brand-400 hover:underline"
          >
            Full Subject Analytics →
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          {assignedCourses.map((course) => {
            const pie = buildClassGradePieData(
              course.id,
              db.studentCourses,
              db.attempts
            );
            return (
              <ClassGradePieChart
                key={course.id}
                course={course}
                slices={pie.slices}
                assessedStudentsCount={pie.assessedStudentsCount}
                unassessedStudentsCount={pie.unassessedStudentsCount}
                totalEnrolledCount={pie.totalEnrolledCount}
              />
            );
          })}
        </div>
      </motion.section>

      {/* Manage Lectures + At-Risk Early Warning */}
      <motion.div
        variants={cardRevealVariants}
        className="grid lg:grid-cols-12 gap-6 items-start transform-gpu"
      >
        {/* Quick Lecture Delivery Management */}
        <div className="lg:col-span-7 glass-panel p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-ink">Manage Lecture Delivery</h3>
              <p className="text-xs text-muted">
                Marking a lecture completed confirms teacher delivery (not student mastery)
              </p>
            </div>
            <Link
              to="/teacher/subjects"
              className="text-xs font-semibold text-blue-600 dark:text-brand-400 hover:underline"
            >
              Open Workspaces
            </Link>
          </div>

          <ul className="divide-y divide-borderSubtle/70">
            {assignedLectures.slice(0, 4).map((lec) => {
              const course = db.courses.find((c) => c.id === lec.courseId);
              return (
                <li
                  key={lec.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-blue-600 dark:text-brand-400">
                      {course?.code} • Lecture #{lec.lectureNumber}
                    </p>
                    <p className="text-sm font-semibold text-ink truncate">
                      {lec.title}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleLectureCompleted(lec.id, activeTeacherId)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border shrink-0 fluid-interactive ${
                      lec.isCompletedByTeacher
                        ? 'bg-emerald-500/12 border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                        : 'bg-elevated border-borderSubtle text-muted hover:text-ink'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{lec.isCompletedByTeacher ? 'Delivered' : 'Mark Delivered'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* At-Risk Early Warning Callout */}
        <div className="lg:col-span-5 glass-panel p-5 space-y-4 border-rose-200/80 dark:border-rose-500/30 bg-gradient-to-br from-rose-500/[0.06] via-white/85 to-amber-500/[0.06] dark:from-rose-500/15 dark:via-surface/85 dark:to-amber-500/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <h3 className="text-base font-bold text-ink">
                Students Needing Attention
              </h3>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300">
              {atRiskAlerts.length} Flagged
            </span>
          </div>

          {atRiskAlerts.length === 0 ? (
            <p className="text-xs text-muted">
              No students currently fall below attendance or first-attempt understanding thresholds.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {atRiskAlerts.map((alert) => (
                <li
                  key={`${alert.student.id}-${alert.course.id}`}
                  className="rounded-xl bg-white/85 dark:bg-elevated/80 border border-borderSubtle p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/teacher/students/${alert.student.id}`}
                      className="text-sm font-bold text-ink hover:text-blue-600 truncate block"
                    >
                      {alert.student.fullName}
                    </Link>
                    <p className="text-[11px] text-muted">
                      {alert.course.code} • {alert.reasons.join(' • ')}
                    </p>
                  </div>
                  <Link
                    to={`/teacher/students/${alert.student.id}`}
                    aria-label={`View ${alert.student.fullName} profile`}
                    className="p-1.5 rounded-lg bg-elevated hover:bg-blue-600 hover:text-white text-muted fluid-interactive shrink-0"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};