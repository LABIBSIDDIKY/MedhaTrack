import React, { useMemo } from 'react';
import { CalendarCheck, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { getTierDemoBundle } from '../../data/mockDatabase';
import { calculateAttendanceSummary } from '../../utils/metrics';
import { StatCard } from '../../components/common/MetricPrimitives';

export const StudentAttendancePage: React.FC = () => {
  const { db, activeTier, tierCourses, activeStudentId } = usePrototypeStore();
  const lateWeight = db.institutionSettings.lateAttendanceWeight;

  const tierCourseIds = useMemo(
    () => new Set(tierCourses.map((c) => c.id)),
    [tierCourses]
  );

  const myRecords = useMemo(
    () =>
      db.attendance
        .filter(
          (a) => a.studentId === activeStudentId && tierCourseIds.has(a.courseId)
        )
        .sort((a, b) => b.markedAt.localeCompare(a.markedAt)),
    [db.attendance, activeStudentId, tierCourseIds]
  );

  const enrolledCourses = useMemo(() => {
    const ids = new Set(
      db.studentCourses
        .filter(
          (sc) => sc.studentId === activeStudentId && tierCourseIds.has(sc.courseId)
        )
        .map((sc) => sc.courseId)
    );
    const matching = db.courses.filter((c) => ids.has(c.id));
    return matching.length > 0 ? matching : tierCourses.slice(0, 4);
  }, [db.studentCourses, db.courses, activeStudentId, tierCourseIds]);

  const demoBundle = useMemo(
    () =>
      getTierDemoBundle(
        activeTier,
        enrolledCourses[0]?.title,
        enrolledCourses[0]?.code
      ),
    [activeTier, enrolledCourses]
  );

  const isUsingDemoFallback = myRecords.length === 0;

  const overall = useMemo(() => {
    if (!isUsingDemoFallback) {
      return calculateAttendanceSummary(myRecords, lateWeight);
    }
    const { presentCount, lateCount, absentCount, attendancePercent } =
      demoBundle.attendanceSummary;
    return {
      total: presentCount + lateCount + absentCount,
      present: presentCount,
      late: lateCount,
      absent: absentCount,
      attendedRate: attendancePercent,
    };
  }, [isUsingDemoFallback, myRecords, lateWeight, demoBundle.attendanceSummary]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Attendance Tracker</h1>
          <p className="text-sm text-muted mt-1">
            Recorded per student and per lecture (Present = 1.0, Late = {lateWeight}, Absent = 0).
          </p>
        </div>
        {isUsingDemoFallback && (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/12 text-blue-600 dark:text-brand-300 border border-blue-200 dark:border-brand-500/30">
            Sample Demo Data
          </span>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Weighted Attendance"
          numericValue={overall.attendedRate ?? 0}
          suffix="%"
          icon={<CalendarCheck className="w-5 h-5" />}
          colorScheme="blue"
        />
        <StatCard
          label="Present Sessions"
          numericValue={overall.present}
          icon={<CheckCircle2 className="w-5 h-5" />}
          colorScheme="emerald"
        />
        <StatCard
          label="Late Arrivals"
          numericValue={overall.late}
          icon={<Clock className="w-5 h-5" />}
          colorScheme="amber"
        />
        <StatCard
          label="Absent Sessions"
          numericValue={overall.absent}
          icon={<XCircle className="w-5 h-5" />}
          colorScheme="rose"
        />
      </div>

      {/* Per-Subject Attendance Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {enrolledCourses.map((course) => {
          const records = myRecords.filter((r) => r.courseId === course.id);
          const summary =
            records.length > 0
              ? calculateAttendanceSummary(records, lateWeight)
              : {
                  total:
                    demoBundle.attendanceSummary.presentCount +
                    demoBundle.attendanceSummary.lateCount +
                    demoBundle.attendanceSummary.absentCount,
                  present: demoBundle.attendanceSummary.presentCount,
                  late: demoBundle.attendanceSummary.lateCount,
                  absent: demoBundle.attendanceSummary.absentCount,
                  attendedRate: demoBundle.attendanceSummary.attendancePercent,
                };

          return (
            <div key={course.id} className="glass-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-blue-600 dark:text-brand-400">
                    {course.code} • {course.section}
                  </p>
                  <h2 className="font-bold text-base text-ink">{course.title}</h2>
                </div>
                <span className="text-lg font-extrabold text-ink">
                  {summary.attendedRate === null ? '—' : `${summary.attendedRate}%`}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold">
                  Present: {summary.present}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/12 text-amber-700 dark:text-amber-300 font-semibold">
                  Late: {summary.late}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-rose-500/12 text-rose-700 dark:text-rose-300 font-semibold">
                  Absent: {summary.absent}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Individual Lecture Attendance Log */}
      <div className="glass-panel overflow-hidden">
        <div className="px-5 py-3.5 bg-elevated/80 border-b border-borderSubtle">
          <h3 className="text-sm font-bold text-ink">Per-Lecture Attendance Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted border-b border-borderSubtle">
              <tr>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Lecture</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSubtle/70">
              {!isUsingDemoFallback
                ? myRecords.map((rec) => {
                    const course = db.courses.find((c) => c.id === rec.courseId);
                    const lecture = db.lectures.find(
                      (l) => l.id === rec.lectureId
                    );
                    const badgeClass =
                      rec.status === 'present'
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                        : rec.status === 'late'
                          ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                          : 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30';

                    return (
                      <tr key={rec.id} className="hover:bg-elevated/50">
                        <td className="px-5 py-3 font-semibold text-ink">
                          {course?.code} — {course?.title}
                        </td>
                        <td className="px-5 py-3 text-muted">
                          Lecture #{lecture?.lectureNumber}: {lecture?.title}
                        </td>
                        <td className="px-5 py-3 text-xs text-muted">
                          {lecture?.scheduledDate}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold capitalize border ${badgeClass}`}
                          >
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                : demoBundle.attendanceSummary.recentSessions.map((session) => {
                    const badgeClass =
                      session.status === 'present'
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                        : session.status === 'late'
                          ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                          : 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30';

                    return (
                      <tr key={session.id} className="hover:bg-elevated/50">
                        <td className="px-5 py-3 font-semibold text-ink">
                          {enrolledCourses[0]?.code ?? 'DEMO'} —{' '}
                          {enrolledCourses[0]?.title ?? 'Active Tier Subject'}
                        </td>
                        <td className="px-5 py-3 text-muted">
                          {session.sessionTitle}
                        </td>
                        <td className="px-5 py-3 text-xs text-muted">
                          {session.date}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold capitalize border ${badgeClass}`}
                          >
                            {session.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};