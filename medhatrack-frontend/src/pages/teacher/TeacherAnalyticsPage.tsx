import React, { useMemo, useState } from 'react';
import { Award, BarChart3, CheckCircle2, Users } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import {
  calculateAttendanceSummary,
  calculateUnderstanding,
} from '../../utils/metrics';
import { buildClassGradePieData, GRADE_SCALE } from '../../utils/gradingScale';
import { StatCard } from '../../components/common/MetricPrimitives';
import { ClassGradePieChart } from '../../components/charts/ClassGradePieChart';
import {
  ClassTrendChart,
  ClassTrendPoint,
} from '../../components/charts/ClassTrendChart';
import { AttendanceDonutChart } from '../../components/charts/AttendanceDonutChart';

const COHORT_TREND: ClassTrendPoint[] = [
  { week: 'Week 1', currentClass: 74, previousCohort: 70 },
  { week: 'Week 2', currentClass: 78, previousCohort: 73 },
  { week: 'Week 3', currentClass: 81, previousCohort: 75 },
  { week: 'Week 4', currentClass: 84, previousCohort: 77 },
];

export const TeacherAnalyticsPage: React.FC = () => {
  const { db, activeTeacherId } = usePrototypeStore();

  const assignedCourses = useMemo(() => {
    const ids = new Set(
      db.teacherCourses
        .filter((tc) => tc.teacherId === activeTeacherId)
        .map((tc) => tc.courseId)
    );
    return db.courses.filter((c) => ids.has(c.id));
  }, [db.teacherCourses, db.courses, activeTeacherId]);

  const [selectedCourseId, setSelectedCourseId] = useState<string>('all');

  const visibleCourses = useMemo(
    () =>
      selectedCourseId === 'all'
        ? assignedCourses
        : assignedCourses.filter((c) => c.id === selectedCourseId),
    [assignedCourses, selectedCourseId]
  );

  const visibleCourseIds = useMemo(
    () => new Set(visibleCourses.map((c) => c.id)),
    [visibleCourses]
  );

  const enrolledCount = useMemo(
    () =>
      new Set(
        db.studentCourses
          .filter((sc) => visibleCourseIds.has(sc.courseId))
          .map((sc) => sc.studentId)
      ).size,
    [db.studentCourses, visibleCourseIds]
  );

  const qualifyingOriginals = useMemo(
    () =>
      db.attempts.filter(
        (a) => visibleCourseIds.has(a.courseId) && a.attemptType === 'original'
      ),
    [db.attempts, visibleCourseIds]
  );

  const collectiveUnderstanding = useMemo(
    () => calculateUnderstanding(qualifyingOriginals),
    [qualifyingOriginals]
  );

  const lectures = useMemo(
    () => db.lectures.filter((l) => visibleCourseIds.has(l.courseId)),
    [db.lectures, visibleCourseIds]
  );
  const deliveredLectures = lectures.filter((l) => l.isCompletedByTeacher).length;

  const attendanceSummary = useMemo(
    () =>
      calculateAttendanceSummary(
        db.attendance.filter((a) => visibleCourseIds.has(a.courseId)),
        db.institutionSettings.lateAttendanceWeight
      ),
    [db.attendance, visibleCourseIds, db.institutionSettings.lateAttendanceWeight]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Subject Progress &amp; Grade Analytics
          </h1>
          <p className="text-sm text-muted mt-1">
            Collective first-attempt understanding, per-class grade pie charts, and delivery vs. mastery separation.
          </p>
        </div>

        <select
          aria-label="Filter analytics by assigned subject"
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-white/85 dark:bg-elevated border border-borderSubtle text-sm font-medium text-ink focus:outline-none focus:border-blue-500"
        >
          <option value="all">All Assigned Subjects ({assignedCourses.length})</option>
          {assignedCourses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} — {c.title} ({c.section})
            </option>
          ))}
        </select>
      </div>

      {/* Colorful KPI Summary */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Collective Understanding"
          staticValue={
            collectiveUnderstanding === null
              ? 'Not assessed'
              : `${collectiveUnderstanding}%`
          }
          subtitle="First-attempt marks only"
          icon={<BarChart3 className="w-5 h-5" />}
          colorScheme="blue"
        />
        <StatCard
          label="Enrolled Students"
          numericValue={enrolledCount}
          subtitle="Unique students in scope"
          icon={<Users className="w-5 h-5" />}
          colorScheme="emerald"
        />
        <StatCard
          label="Teacher Delivery"
          staticValue={`${deliveredLectures} / ${lectures.length}`}
          subtitle="Distinct from student mastery"
          icon={<CheckCircle2 className="w-5 h-5" />}
          colorScheme="violet"
        />
        <StatCard
          label="Weighted Attendance"
          staticValue={
            attendanceSummary.attendedRate === null
              ? 'No records'
              : `${attendanceSummary.attendedRate}%`
          }
          subtitle={`${attendanceSummary.present} Present • ${attendanceSummary.late} Late`}
          icon={<Award className="w-5 h-5" />}
          colorScheme="amber"
        />
      </div>

      {/* Per-Class Grade Pie Charts */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-ink">
          Class Grade Distribution Pie Charts (All Students per Class)
        </h2>

        <div className="grid lg:grid-cols-2 gap-5">
          {visibleCourses.map((course) => {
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
      </section>

      {/* Trend & Attendance Charts */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <ClassTrendChart data={COHORT_TREND} />
        </div>
        <div className="lg:col-span-5">
          <AttendanceDonutChart
            present={attendanceSummary.present}
            late={attendanceSummary.late}
            absent={attendanceSummary.absent}
            attendedRate={attendanceSummary.attendedRate}
          />
        </div>
      </div>

      {/* Official 10-Band Grading Scale Reference */}
      <div className="glass-panel overflow-hidden">
        <div className="px-5 py-3.5 bg-elevated/80 border-b border-borderSubtle">
          <h3 className="text-sm font-bold text-ink">
            Institutional 10-Band Grading Scale Reference
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="text-xs uppercase text-muted border-b border-borderSubtle">
              <tr>
                <th className="px-5 py-3">Grade</th>
                <th className="px-5 py-3">Score Interval (%)</th>
                <th className="px-5 py-3">Grade Point</th>
                <th className="px-5 py-3">Interpretation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSubtle/70">
              {GRADE_SCALE.map((band) => (
                <tr key={band.grade} className="hover:bg-elevated/40">
                  <td className="px-5 py-2.5 font-extrabold text-ink flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: band.color }}
                    />
                    <span>{band.grade}</span>
                  </td>
                  <td className="px-5 py-2.5 font-mono text-ink">
                    {band.intervalLabel}
                  </td>
                  <td className="px-5 py-2.5 font-bold text-ink">
                    {band.gradePoint.toFixed(2)}
                  </td>
                  <td className="px-5 py-2.5 text-muted">{band.interpretation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};