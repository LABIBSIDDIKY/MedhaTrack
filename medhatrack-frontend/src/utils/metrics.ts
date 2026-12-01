import {
  AttendanceRecord,
  Course,
  ExamAttempt,
  LeaderboardEntry,
  PasswordValidationResult,
  Profile,
  StudentCourse,
  TeacherCourse,
  TeacherSubjectRankEntry,
} from '../types/medhatrack';

/**
 * Section 7: Understanding = (sum of first-attempt earned marks / sum of first-attempt available marks) * 100.
 * Excludes retakes and pending_teacher_review attempts so ungraded long answers don't falsely depress scores.
 * Returns null when no qualifying assessments exist (display "Not assessed", NOT 0%).
 */
export function calculateUnderstanding(attempts: ExamAttempt[]): number | null {
  const qualifying = attempts.filter(
    (a) =>
      a.attemptType === 'original' &&
      a.availableMarks > 0 &&
      a.gradingStatus !== 'pending_teacher_review'
  );
  if (qualifying.length === 0) return null;

  const totalEarned = qualifying.reduce((sum, a) => sum + a.earnedMarks, 0);
  const totalAvailable = qualifying.reduce((sum, a) => sum + a.availableMarks, 0);
  if (totalAvailable <= 0) return null;

  return Math.round((totalEarned / totalAvailable) * 1000) / 10;
}

export function formatUnderstanding(value: number | null): string {
  return value === null ? 'Not assessed' : `${Math.round(value)}%`;
}

/**
 * Keeps Original Score immutable and surfaces Retake separately as "Improved Score".
 */
export function getExamScoreSummary(
  attempts: ExamAttempt[],
  examId: string,
  studentId: string
) {
  const matching = attempts.filter(
    (a) => a.examId === examId && a.studentId === studentId
  );
  const original = matching.find((a) => a.attemptType === 'original') ?? null;
  const retakes = matching.filter((a) => a.attemptType === 'retake');

  let bestRetake: ExamAttempt | null = null;
  for (const retake of retakes) {
    if (
      !bestRetake ||
      retake.earnedMarks / retake.availableMarks >
        bestRetake.earnedMarks / bestRetake.availableMarks
    ) {
      bestRetake = retake;
    }
  }

  const originalPercent =
    original && original.availableMarks > 0
      ? Math.round((original.earnedMarks / original.availableMarks) * 1000) / 10
      : null;

  const improvedPercent =
    bestRetake && bestRetake.availableMarks > 0
      ? Math.round((bestRetake.earnedMarks / bestRetake.availableMarks) * 1000) / 10
      : null;

  return {
    originalAttempt: original,
    bestRetakeAttempt: bestRetake,
    originalPercent,
    improvedPercent,
    hasImproved:
      originalPercent !== null &&
      improvedPercent !== null &&
      improvedPercent > originalPercent,
  };
}

/**
 * Per-student, per-lecture attendance summary with configurable Late weight (default 0.5).
 * Any Late or Absent record disqualifies Perfect Attendance.
 */
export function calculateAttendanceSummary(
  records: AttendanceRecord[],
  lateWeight = 0.5
) {
  const total = records.length;
  const present = records.filter((r) => r.status === 'present').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const late = records.filter((r) => r.status === 'late').length;

  const weightedAttended = present + late * lateWeight;
  const attendedRate =
    total === 0 ? null : Math.round((weightedAttended / total) * 100);
  const isPerfectAttendance = total > 0 && present === total;

  return { total, present, absent, late, attendedRate, isPerfectAttendance };
}

/**
 * Competition ranking (1, 2, 3, 3, 5):
 * 1) Higher score ranks higher
 * 2) Equal scores break by lower serverElapsedSeconds (when available), then earlier serverTieBreakTimestamp
 * 3) Exact score AND exact tie-breaker share rank
 */
export function rankWithCompetitionRules<
  T extends Omit<LeaderboardEntry, 'rank' | 'rankDelta'>,
>(
  rawEntries: T[],
  previousRankMap: Record<string, number> = {}
): Array<T & { rank: number; previousRank?: number; rankDelta: number }> {
  const sorted = [...rawEntries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (
      a.serverElapsedSeconds !== undefined &&
      b.serverElapsedSeconds !== undefined &&
      a.serverElapsedSeconds !== b.serverElapsedSeconds
    ) {
      return a.serverElapsedSeconds - b.serverElapsedSeconds;
    }
    return (
      new Date(a.serverTieBreakTimestamp).getTime() -
      new Date(b.serverTieBreakTimestamp).getTime()
    );
  });

  const ranked: Array<T & { rank: number; previousRank?: number; rankDelta: number }> = [];

  for (let i = 0; i < sorted.length; i++) {
    const current = sorted[i];
    const prev = i > 0 ? sorted[i - 1] : null;
    const sameElapsed =
      prev !== null &&
      prev.serverElapsedSeconds === current.serverElapsedSeconds;
    const isExactTie =
      prev !== null &&
      prev.score === current.score &&
      sameElapsed &&
      prev.serverTieBreakTimestamp === current.serverTieBreakTimestamp;

    const rank = isExactTie ? ranked[i - 1].rank : i + 1;
    const previousRank = previousRankMap[current.profileId];
    const rankDelta = previousRank ? previousRank - rank : 0;

    ranked.push({
      ...current,
      rank,
      previousRank,
      rankDelta,
    });
  }

  return ranked;
}

/**
 * Category 1: Student Individual-Subject Leaderboard (first-attempt scores only; no private data).
 */
export function buildStudentIndividualLeaderboard(
  courseId: string,
  profiles: Profile[],
  studentCourses: StudentCourse[],
  attempts: ExamAttempt[],
  previousRankMap?: Record<string, number>
): LeaderboardEntry[] {
  const enrolledStudentIds = new Set(
    studentCourses.filter((sc) => sc.courseId === courseId).map((sc) => sc.studentId)
  );

  const raw: Omit<LeaderboardEntry, 'rank' | 'rankDelta'>[] = [];

  for (const profile of profiles) {
    if (profile.role !== 'student' || !enrolledStudentIds.has(profile.id)) continue;
    const courseOriginals = attempts.filter(
      (a) =>
        a.studentId === profile.id &&
        a.courseId === courseId &&
        a.attemptType === 'original' &&
        a.gradingStatus !== 'pending_teacher_review'
    );
    const understanding = calculateUnderstanding(courseOriginals);
    if (understanding === null) continue;

    const totalElapsed = courseOriginals.reduce(
      (sum, a) => sum + a.serverElapsedSeconds,
      0
    );
    const latestTimestamp = courseOriginals
      .map((a) => a.serverSubmittedAt)
      .sort()
      .at(-1)!;

    raw.push({
      profileId: profile.id,
      displayName: profile.fullName,
      initials: profile.initials,
      avatarUrl: profile.avatarUrl,
      score: understanding,
      serverElapsedSeconds: totalElapsed,
      serverTieBreakTimestamp: latestTimestamp,
      qualifyingCount: courseOriginals.length,
    });
  }

  return rankWithCompetitionRules(raw, previousRankMap);
}

/**
 * Category 2: Student Combined-Subject Leaderboard.
 * Equal-weight normalized subject scores; excludes unassessed subjects.
 */
export function buildStudentCombinedLeaderboard(
  profiles: Profile[],
  studentCourses: StudentCourse[],
  attempts: ExamAttempt[],
  previousRankMap?: Record<string, number>
): LeaderboardEntry[] {
  const raw: Omit<LeaderboardEntry, 'rank' | 'rankDelta'>[] = [];

  for (const profile of profiles) {
    if (profile.role !== 'student') continue;
    const enrolledCourseIds = studentCourses
      .filter((sc) => sc.studentId === profile.id)
      .map((sc) => sc.courseId);

    const subjectScores: number[] = [];
    const timestamps: string[] = [];

    for (const courseId of enrolledCourseIds) {
      const courseOriginals = attempts.filter(
        (a) =>
          a.studentId === profile.id &&
          a.courseId === courseId &&
          a.attemptType === 'original' &&
          a.gradingStatus !== 'pending_teacher_review'
      );
      const subjectScore = calculateUnderstanding(courseOriginals);
      if (subjectScore !== null) {
        subjectScores.push(subjectScore);
        const latestCourseTs = courseOriginals
          .map((a) => a.serverSubmittedAt)
          .sort()
          .at(-1);
        if (latestCourseTs) timestamps.push(latestCourseTs);
      }
    }

    if (subjectScores.length === 0) continue;

    const combinedAvg =
      Math.round(
        (subjectScores.reduce((sum, s) => sum + s, 0) / subjectScores.length) * 10
      ) / 10;

    const aggregateFinalizationTimestamp = timestamps.sort().at(-1)!;

    raw.push({
      profileId: profile.id,
      displayName: profile.fullName,
      initials: profile.initials,
      avatarUrl: profile.avatarUrl,
      score: combinedAvg,
      serverTieBreakTimestamp: aggregateFinalizationTimestamp,
      qualifyingCount: subjectScores.length,
      formulaNote: `Equal-weight avg across ${subjectScores.length} assessed subject(s)`,
    });
  }

  return rankWithCompetitionRules(raw, previousRankMap);
}

/**
 * Category 3: Teacher Individual-Subject Leaderboard (across comparable sections of a subject code).
 * Transparent formula: 75% first-attempt class understanding + 25% cohort improvement.
 */
export function buildTeacherSubjectLeaderboardByCode(
  subjectCode: string,
  profiles: Profile[],
  courses: Course[],
  teacherCourses: TeacherCourse[],
  attempts: ExamAttempt[],
  previousRankMap?: Record<string, number>
): TeacherSubjectRankEntry[] {
  const matchingOfferings = courses.filter((c) => c.code === subjectCode);
  if (matchingOfferings.length === 0) return [];

  const raw: Omit<TeacherSubjectRankEntry, 'rank' | 'rankDelta'>[] = [];

  for (const offering of matchingOfferings) {
    const offeringOriginals = attempts.filter(
      (a) =>
        a.courseId === offering.id &&
        a.attemptType === 'original' &&
        a.gradingStatus !== 'pending_teacher_review'
    );
    const classUnderstanding = calculateUnderstanding(offeringOriginals);
    if (classUnderstanding === null) continue;

    const offeringRetakes = attempts.filter(
      (a) =>
        a.courseId === offering.id &&
        a.attemptType === 'retake' &&
        a.gradingStatus !== 'pending_teacher_review'
    );
    let gainTotal = 0;
    let gainCount = 0;
    for (const retake of offeringRetakes) {
      const orig = offeringOriginals.find(
        (o) => o.examId === retake.examId && o.studentId === retake.studentId
      );
      if (orig && orig.availableMarks > 0 && retake.availableMarks > 0) {
        const gain =
          (retake.earnedMarks / retake.availableMarks -
            orig.earnedMarks / orig.availableMarks) *
          100;
        if (gain > 0) {
          gainTotal += Math.min(gain, 25);
          gainCount += 1;
        }
      }
    }

    const cohortGrowth =
      gainCount > 0
        ? Math.min(100, Math.round((70 + gainTotal / gainCount) * 10) / 10)
        : classUnderstanding;

    const difficultyAdjustment = Math.min(1.04, Math.max(0.96, offering.difficultyWeight));
    const compositeScore = Math.min(
      100,
      Math.round(
        (classUnderstanding * 0.75 + cohortGrowth * 0.25) * difficultyAdjustment * 10
      ) / 10
    );

    const latestTs = offeringOriginals
      .map((a) => a.serverSubmittedAt)
      .sort()
      .at(-1)!;

    const assignedTeacherIds = teacherCourses
      .filter((tc) => tc.courseId === offering.id)
      .map((tc) => tc.teacherId);

    for (const teacherId of assignedTeacherIds) {
      const teacher = profiles.find((p) => p.id === teacherId && p.role === 'teacher');
      if (!teacher) continue;

      raw.push({
        profileId: teacher.id,
        displayName: teacher.fullName,
        initials: teacher.initials,
        avatarUrl: teacher.avatarUrl,
        score: compositeScore,
        serverTieBreakTimestamp: latestTs,
        qualifyingCount: offeringOriginals.length,
        subjectCode: offering.code,
        subjectTitle: offering.title,
        courseOfferingId: offering.id,
        sectionLabel: offering.section,
        classUnderstanding,
        cohortGrowth,
        formulaNote: `75% Class Understanding (${classUnderstanding}%) + 25% Cohort Growth (${cohortGrowth}%)`,
      });
    }
  }

  return rankWithCompetitionRules(raw, previousRankMap);
}

export type TeacherRankSortField = 'rank' | 'score' | 'rankDelta' | 'name';
export type SortDirection = 'asc' | 'desc';

export function sortTeacherSubjectRankings(
  entries: TeacherSubjectRankEntry[],
  sortBy: TeacherRankSortField = 'rank',
  direction: SortDirection = 'asc'
): TeacherSubjectRankEntry[] {
  const factor = direction === 'asc' ? 1 : -1;

  return [...entries].sort((a, b) => {
    switch (sortBy) {
      case 'rank':
        if (a.rank !== b.rank) return (a.rank - b.rank) * factor;
        return a.displayName.localeCompare(b.displayName);
      case 'score':
        if (a.score !== b.score) return (a.score - b.score) * factor;
        return a.rank - b.rank;
      case 'rankDelta':
        if (a.rankDelta !== b.rankDelta) return (a.rankDelta - b.rankDelta) * factor;
        return a.rank - b.rank;
      case 'name':
        return a.displayName.localeCompare(b.displayName) * factor;
    }
  });
}

/**
 * Category 4: Teacher Combined-Subject Leaderboard across all assigned qualifying subjects.
 */
export function buildTeacherCombinedLeaderboard(
  profiles: Profile[],
  courses: Course[],
  teacherCourses: TeacherCourse[],
  attempts: ExamAttempt[],
  previousRankMap?: Record<string, number>
): LeaderboardEntry[] {
  const teachers = profiles.filter((p) => p.role === 'teacher');
  const raw: Omit<LeaderboardEntry, 'rank' | 'rankDelta'>[] = [];

  for (const teacher of teachers) {
    const assignedCourseIds = teacherCourses
      .filter((tc) => tc.teacherId === teacher.id)
      .map((tc) => tc.courseId);

    const subjectScores: number[] = [];
    const timestamps: string[] = [];

    for (const courseId of assignedCourseIds) {
      const course = courses.find((c) => c.id === courseId);
      if (!course) continue;
      const entries = buildTeacherSubjectLeaderboardByCode(
        course.code,
        profiles,
        courses,
        teacherCourses,
        attempts
      ).filter(
        (e) => e.profileId === teacher.id && e.courseOfferingId === courseId
      );

      for (const item of entries) {
        subjectScores.push(item.score);
        timestamps.push(item.serverTieBreakTimestamp);
      }
    }

    if (subjectScores.length === 0) continue;

    const avg =
      Math.round(
        (subjectScores.reduce((sum, s) => sum + s, 0) / subjectScores.length) * 10
      ) / 10;

    raw.push({
      profileId: teacher.id,
      displayName: teacher.fullName,
      initials: teacher.initials,
      avatarUrl: teacher.avatarUrl,
      score: avg,
      serverTieBreakTimestamp: timestamps.sort().at(-1)!,
      qualifyingCount: subjectScores.length,
      formulaNote: `Equal-weight normalized outcome across ${subjectScores.length} section(s)`,
    });
  }

  return rankWithCompetitionRules(raw, previousRankMap);
}

/**
 * Top-10 + Neighborhood windowing so bottom-of-table ranks aren't publicly shamed.
 */
export function applyLeaderboardWindow<T extends LeaderboardEntry>(
  entries: T[],
  currentUserId: string,
  mode: 'top10_plus_neighborhood' | 'full_list'
): T[] {
  if (mode === 'full_list' || entries.length <= 12) return entries;

  const userIndex = entries.findIndex((e) => e.profileId === currentUserId);
  const includedIndices = new Set<number>();

  for (let i = 0; i < Math.min(10, entries.length); i++) {
    includedIndices.add(i);
  }
  if (userIndex !== -1) {
    for (
      let i = Math.max(0, userIndex - 2);
      i <= Math.min(entries.length - 1, userIndex + 2);
      i++
    ) {
      includedIndices.add(i);
    }
  }

  return entries.filter((_, idx) => includedIndices.has(idx));
}

export interface AtRiskStudentAlert {
  student: Profile;
  course: Course;
  understanding: number | null;
  attendanceRate: number | null;
  reasons: string[];
}

export function detectAtRiskStudents(
  teacherId: string,
  profiles: Profile[],
  courses: Course[],
  teacherCourses: TeacherCourse[],
  studentCourses: StudentCourse[],
  attendance: AttendanceRecord[],
  attempts: ExamAttempt[],
  lateWeight = 0.5
): AtRiskStudentAlert[] {
  const assignedIds = new Set(
    teacherCourses.filter((tc) => tc.teacherId === teacherId).map((tc) => tc.courseId)
  );
  const alerts: AtRiskStudentAlert[] = [];

  for (const sc of studentCourses) {
    if (!assignedIds.has(sc.courseId)) continue;
    const student = profiles.find((p) => p.id === sc.studentId);
    const course = courses.find((c) => c.id === sc.courseId);
    if (!student || !course) continue;

    const studentAtt = attendance.filter(
      (a) => a.studentId === student.id && a.courseId === course.id
    );
    const attSummary = calculateAttendanceSummary(studentAtt, lateWeight);
    const studentAttempts = attempts.filter(
      (a) => a.studentId === student.id && a.courseId === course.id
    );
    const understanding = calculateUnderstanding(studentAttempts);

    const reasons: string[] = [];
    if (attSummary.attendedRate !== null && attSummary.attendedRate < 80) {
      reasons.push(`Low attendance (${attSummary.attendedRate}%)`);
    }
    if (understanding !== null && understanding < 75) {
      reasons.push(`First-attempt understanding ${understanding}%`);
    }

    if (reasons.length > 0) {
      alerts.push({
        student,
        course,
        understanding,
        attendanceRate: attSummary.attendedRate,
        reasons,
      });
    }
  }

  return alerts;
}

export function validatePasswordPolicy(password: string): PasswordValidationResult {
  const checks = {
    minLength10: password.length >= 10,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasDigit: /\d/.test(password),
  };
  return {
    isValid: Object.values(checks).every(Boolean),
    checks,
  };
}