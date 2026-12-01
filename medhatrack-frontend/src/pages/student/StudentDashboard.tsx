import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Trophy,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import {
  buildStudentCombinedLeaderboard,
  calculateAttendanceSummary,
  calculateUnderstanding,
} from '../../utils/metrics';
import { StatCard, UnderstandingPill } from '../../components/common/MetricPrimitives';
import {
  SubjectBarDatum,
  SubjectPerformanceChart,
} from '../../components/charts/SubjectPerformanceChart';
import {
  cardRevealVariants,
  staggerContainerVariants,
} from '../../utils/motion';

const BAR_COLORS = ['#2563EB', '#10B981', '#8B5CF6', '#F59E0B', '#06B6D4'];

export const StudentDashboard: React.FC = () => {
  const { db, activeStudentId } = usePrototypeStore();

  const student = db.profiles.find((p) => p.id === activeStudentId)!;

  const enrolledCourses = useMemo(() => {
    const ids = new Set(
      db.studentCourses
        .filter((sc) => sc.studentId === activeStudentId)
        .map((sc) => sc.courseId)
    );
    return db.courses.filter((c) => ids.has(c.id));
  }, [db.studentCourses, db.courses, activeStudentId]);

  const studentAttempts = useMemo(
    () => db.attempts.filter((a) => a.studentId === activeStudentId),
    [db.attempts, activeStudentId]
  );

  const overallUnderstanding = useMemo(
    () => calculateUnderstanding(studentAttempts),
    [studentAttempts]
  );

  const enrolledLectures = useMemo(() => {
    const courseIds = new Set(enrolledCourses.map((c) => c.id));
    return db.lectures.filter((l) => courseIds.has(l.courseId));
  }, [db.lectures, enrolledCourses]);

  const deliveredLecturesCount = enrolledLectures.filter(
    (l) => l.isCompletedByTeacher
  ).length;

  const attendanceSummary = useMemo(() => {
    const records = db.attendance.filter((a) => a.studentId === activeStudentId);
    return calculateAttendanceSummary(
      records,
      db.institutionSettings.lateAttendanceWeight
    );
  }, [db.attendance, activeStudentId, db.institutionSettings.lateAttendanceWeight]);

  const combinedRank = useMemo(() => {
    const board = buildStudentCombinedLeaderboard(
      db.profiles,
      db.studentCourses,
      db.attempts
    );
    return board.find((e) => e.profileId === activeStudentId)?.rank ?? null;
  }, [db.profiles, db.studentCourses, db.attempts, activeStudentId]);

  const subjectChartData: SubjectBarDatum[] = useMemo(
    () =>
      enrolledCourses.map((course, idx) => {
        const courseAttempts = studentAttempts.filter(
          (a) => a.courseId === course.id
        );
        const u = calculateUnderstanding(courseAttempts);
        return {
          code: course.code,
          title: course.title,
          understanding: u,
          displayScore: u === null ? 0 : Math.round(u),
          color: u === null ? '#94A3B8' : BAR_COLORS[idx % BAR_COLORS.length],
        };
      }),
    [enrolledCourses, studentAttempts]
  );

  const nextAvailableExam = useMemo(() => {
    const courseIds = new Set(enrolledCourses.map((c) => c.id));
    const attemptedExamIds = new Set(
      studentAttempts
        .filter((a) => a.attemptType === 'original')
        .map((a) => a.examId)
    );
    return (
      db.exams.find(
        (ex) => courseIds.has(ex.courseId) && !attemptedExamIds.has(ex.id)
      ) ?? db.exams.find((ex) => courseIds.has(ex.courseId))
    );
  }, [db.exams, enrolledCourses, studentAttempts]);

  const unlockedBadges = useMemo(
    () =>
      db.achievements.filter(
        (a) =>
          a.roleScope === 'student' &&
          a.unlockedByProfileIds.includes(activeStudentId)
      ),
    [db.achievements, activeStudentId]
  );

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <motion.div
        variants={cardRevealVariants}
        className="glass-panel p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transform-gpu"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-brand-400">
            Student Academic Overview • Year {student.academicYear} · Semester{' '}
            {student.academicSemester}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
            Welcome back, {student.fullName.split(' ')[0]}!
          </h1>
          <p className="text-sm text-muted mt-1">
            Track teacher-confirmed lecture delivery, first-attempt understanding, and upcoming exams.
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Overall First-Attempt Mastery
          </span>
          <UnderstandingPill value={overallUnderstanding} />
        </div>
      </motion.div>

      {/* 4 Colorful Glass KPI Cards */}
      <motion.div
        variants={cardRevealVariants}
        className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 transform-gpu"
      >
        <StatCard
          label="Enrolled Subjects"
          numericValue={enrolledCourses.length}
          subtitle="Active this term"
          icon={<BookOpen className="w-5 h-5" />}
          colorScheme="blue"
        />
        <StatCard
          label="Lectures Delivered"
          staticValue={`${deliveredLecturesCount} / ${enrolledLectures.length}`}
          subtitle="Teacher-confirmed delivery"
          icon={<CheckCircle2 className="w-5 h-5" />}
          colorScheme="emerald"
        />
        <StatCard
          label="Combined Rank"
          staticValue={combinedRank ? `#${combinedRank}` : 'Unranked'}
          delta="First-attempt"
          subtitle="Normalized across subjects"
          icon={<Trophy className="w-5 h-5" />}
          colorScheme="violet"
        />
        <StatCard
          label="Attendance Rate"
          numericValue={attendanceSummary.attendedRate ?? 0}
          suffix="%"
          subtitle={`${attendanceSummary.present} Present • ${attendanceSummary.late} Late`}
          icon={<CalendarCheck className="w-5 h-5" />}
          colorScheme="amber"
        />
      </motion.div>

      {/* Main Analytics + Next Exam Row */}
      <motion.div
        variants={cardRevealVariants}
        className="grid lg:grid-cols-12 gap-6 items-start transform-gpu"
      >
        <div className="lg:col-span-8">
          <SubjectPerformanceChart data={subjectChartData} />
        </div>

        <div className="lg:col-span-4 space-y-4">
          {/* Next Exam Card */}
          <div className="glass-panel p-5 bg-gradient-to-br from-blue-500/[0.08] via-white/80 to-violet-500/[0.08] dark:from-blue-500/15 dark:via-surface/85 dark:to-violet-500/15 border-blue-200/80 dark:border-brand-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-brand-300">
                Next Assessment
              </span>
              <ClipboardList className="w-4 h-4 text-blue-600" />
            </div>

            {nextAvailableExam ? (
              <>
                <div>
                  <h2 className="font-bold text-base text-ink leading-snug">
                    {nextAvailableExam.title}
                  </h2>
                  <p className="text-xs text-muted mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>
                      {nextAvailableExam.durationMinutes} min •{' '}
                      {nextAvailableExam.totalMarks} Marks
                    </span>
                  </p>
                </div>

                <Link
                  to={`/student/exams/${nextAvailableExam.id}/take`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-sm fluid-interactive"
                >
                  <span>Start Exam</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            ) : (
              <p className="text-xs text-muted">
                All scheduled assessments completed.
              </p>
            )}
          </div>

          {/* Unlocked Achievements Snapshot */}
          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink">Top Achievements</h3>
              <Link
                to="/student/achievements"
                className="text-xs font-semibold text-blue-600 dark:text-brand-400 hover:underline"
              >
                View All ({unlockedBadges.length})
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {unlockedBadges.slice(0, 3).map((badge) => (
                <div
                  key={badge.id}
                  className="rounded-xl bg-elevated/90 border border-borderSubtle p-2.5 text-center space-y-1"
                >
                  <Award className="w-5 h-5 text-amber-500 mx-auto" />
                  <p className="text-[11px] font-bold text-ink line-clamp-1">
                    {badge.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        variants={cardRevealVariants}
        className="glass-panel p-5 space-y-3 transform-gpu"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-ink">Recent Academic Activity</h3>
          <Link
            to="/student/subjects"
            className="text-xs font-semibold text-blue-600 dark:text-brand-400 hover:underline"
          >
            Open Subject Trackers
          </Link>
        </div>

        <div className="divide-y divide-borderSubtle/70 text-xs sm:text-sm">
          <div className="py-2.5 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2.5 text-ink">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Completed <strong>Java OOP &amp; Polymorphism</strong> retake — Improved Score:{' '}
                <strong className="text-emerald-600">92%</strong> (Original 72% preserved)
              </span>
            </span>
            <span className="text-xs text-muted shrink-0">2 days ago</span>
          </div>
          <div className="py-2.5 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2.5 text-ink">
              <FileText className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Accessed <strong>Subnetting &amp; NAT Lab Workbook</strong> (CSE-341)
              </span>
            </span>
            <span className="text-xs text-muted shrink-0">4 days ago</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};