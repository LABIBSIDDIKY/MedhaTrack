import {
  AcademicSemester,
  AcademicYear,
  Course,
  ExamAttempt,
  StudentCourse,
} from '../types/medhatrack';
import { calculateUnderstanding } from './metrics';

export type LetterGrade =
  | 'A+'
  | 'A'
  | 'A-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'C+'
  | 'C'
  | 'D'
  | 'F';

export interface GradeBand {
  grade: LetterGrade;
  intervalLabel: string;
  minScore: number;
  gradePoint: number;
  interpretation: string;
  color: string;
}

export const GRADE_SCALE: GradeBand[] = [
  { grade: 'A+', intervalLabel: '80-100', minScore: 80, gradePoint: 4.0, interpretation: 'Outstanding', color: '#10B981' },
  { grade: 'A', intervalLabel: '75-79', minScore: 75, gradePoint: 3.75, interpretation: 'Excellent', color: '#22C55E' },
  { grade: 'A-', intervalLabel: '70-74', minScore: 70, gradePoint: 3.5, interpretation: 'Quite Excellent', color: '#84CC16' },
  { grade: 'B+', intervalLabel: '65-69', minScore: 65, gradePoint: 3.25, interpretation: 'Very Good', color: '#06B6D4' },
  { grade: 'B', intervalLabel: '60-64', minScore: 60, gradePoint: 3.0, interpretation: 'Good', color: '#3B82F6' },
  { grade: 'B-', intervalLabel: '55-59', minScore: 55, gradePoint: 2.75, interpretation: 'Quite Good', color: '#6366F1' },
  { grade: 'C+', intervalLabel: '50-54', minScore: 50, gradePoint: 2.5, interpretation: 'Above Average', color: '#8B5CF6' },
  { grade: 'C', intervalLabel: '45-49', minScore: 45, gradePoint: 2.25, interpretation: 'Average', color: '#F59E0B' },
  { grade: 'D', intervalLabel: '40-44', minScore: 40, gradePoint: 2.0, interpretation: 'Poor', color: '#F97316' },
  { grade: 'F', intervalLabel: 'Less than 40', minScore: 0, gradePoint: 0.0, interpretation: 'Fail', color: '#EF4444' },
];

export function resolveGradeBand(scorePercent: number | null): GradeBand | null {
  if (scorePercent === null || Number.isNaN(scorePercent)) return null;
  const clamped = Math.max(0, Math.min(100, scorePercent));
  for (const band of GRADE_SCALE) {
    if (clamped >= band.minScore) return band;
  }
  return GRADE_SCALE[GRADE_SCALE.length - 1];
}

export interface StudentSubjectResult {
  course: Course;
  year: AcademicYear;
  semester: AcademicSemester;
  isCrossCohort: boolean;
  isAssignedToViewingTeacher: boolean;
  understandingPercent: number | null;
  bestRetakePercent: number | null;
  gradeBand: GradeBand | null;
}

export interface StudentTermResultGroup {
  year: AcademicYear;
  semester: AcademicSemester;
  termLabel: string;
  subjects: StudentSubjectResult[];
  termGpa: number | null;
}

export function buildStudentResultsByYearSemester(
  studentId: string,
  courses: Course[],
  studentCourses: StudentCourse[],
  attempts: ExamAttempt[],
  viewingTeacherCourseIds?: Set<string>
): {
  groups: StudentTermResultGroup[];
  allResults: StudentSubjectResult[];
  cumulativeGpa: number | null;
} {
  const courseMap = new Map(courses.map((c) => [c.id, c]));
  const enrollments = studentCourses.filter((sc) => sc.studentId === studentId);

  const allResults: StudentSubjectResult[] = [];

  for (const sc of enrollments) {
    const course = courseMap.get(sc.courseId);
    if (!course) continue;

    const subjectAttempts = attempts.filter(
      (a) => a.studentId === studentId && a.courseId === course.id
    );
    const understandingPercent = calculateUnderstanding(subjectAttempts);

    const retakes = subjectAttempts.filter(
      (a) => a.attemptType === 'retake' && a.availableMarks > 0 && a.gradingStatus !== 'pending_teacher_review'
    );
    const bestRetakePercent =
      retakes.length > 0
        ? Math.max(
            ...retakes.map((r) => Math.round((r.earnedMarks / r.availableMarks) * 1000) / 10)
          )
        : null;

    allResults.push({
      course,
      year: course.catalogYear,
      semester: course.catalogSemester,
      isCrossCohort: sc.enrollmentType === 'cross_cohort',
      isAssignedToViewingTeacher: viewingTeacherCourseIds
        ? viewingTeacherCourseIds.has(course.id)
        : true,
      understandingPercent,
      bestRetakePercent,
      gradeBand: resolveGradeBand(understandingPercent),
    });
  }

  allResults.sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    if (a.semester !== b.semester) return a.semester - b.semester;
    return a.course.code.localeCompare(b.course.code);
  });

  const groupMap = new Map<string, StudentSubjectResult[]>();
  for (const res of allResults) {
    const key = `${res.year}-${res.semester}`;
    if (!groupMap.has(key)) groupMap.set(key, []);
    groupMap.get(key)!.push(res);
  }

  const groups: StudentTermResultGroup[] = Array.from(groupMap.entries()).map(
    ([, subjects]) => {
      const graded = subjects.filter((s) => s.gradeBand !== null);
      const termGpa =
        graded.length > 0
          ? Math.round(
              (graded.reduce((sum, s) => sum + s.gradeBand!.gradePoint, 0) /
                graded.length) *
                100
            ) / 100
          : null;

      return {
        year: subjects[0].year,
        semester: subjects[0].semester,
        termLabel: `Year ${subjects[0].year} · Semester ${subjects[0].semester}`,
        subjects,
        termGpa,
      };
    }
  );

  const allGraded = allResults.filter((r) => r.gradeBand !== null);
  const cumulativeGpa =
    allGraded.length > 0
      ? Math.round(
          (allGraded.reduce((sum, r) => sum + r.gradeBand!.gradePoint, 0) /
            allGraded.length) *
            100
        ) / 100
      : null;

  return { groups, allResults, cumulativeGpa };
}

export interface GradeDistributionDatum {
  grade: LetterGrade;
  count: number;
  percentage: number;
  gradePoint: number;
  interpretation: string;
  intervalLabel: string;
  color: string;
}

export function buildStudentGradeBarData(
  results: StudentSubjectResult[]
): GradeDistributionDatum[] {
  const assessed = results.filter((r) => r.gradeBand !== null);
  const total = assessed.length;

  return GRADE_SCALE.map((band) => {
    const count = assessed.filter((r) => r.gradeBand?.grade === band.grade).length;
    return {
      grade: band.grade,
      count,
      percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
      gradePoint: band.gradePoint,
      interpretation: band.interpretation,
      intervalLabel: band.intervalLabel,
      color: band.color,
    };
  });
}

export function buildClassGradePieData(
  courseId: string,
  studentCourses: StudentCourse[],
  attempts: ExamAttempt[]
): {
  slices: GradeDistributionDatum[];
  assessedStudentsCount: number;
  unassessedStudentsCount: number;
  totalEnrolledCount: number;
} {
  const enrolledStudentIds = studentCourses
    .filter((sc) => sc.courseId === courseId)
    .map((sc) => sc.studentId);

  const counts = new Map<LetterGrade, number>();
  let assessedStudentsCount = 0;
  let unassessedStudentsCount = 0;

  for (const studentId of enrolledStudentIds) {
    const studentCourseAttempts = attempts.filter(
      (a) => a.studentId === studentId && a.courseId === courseId
    );
    const understanding = calculateUnderstanding(studentCourseAttempts);
    const band = resolveGradeBand(understanding);
    if (!band) {
      unassessedStudentsCount += 1;
    } else {
      assessedStudentsCount += 1;
      counts.set(band.grade, (counts.get(band.grade) ?? 0) + 1);
    }
  }

  const slices: GradeDistributionDatum[] = GRADE_SCALE.map((band) => {
    const count = counts.get(band.grade) ?? 0;
    return {
      grade: band.grade,
      count,
      percentage:
        assessedStudentsCount > 0
          ? Math.round((count / assessedStudentsCount) * 1000) / 10
          : 0,
      gradePoint: band.gradePoint,
      interpretation: band.interpretation,
      intervalLabel: band.intervalLabel,
      color: band.color,
    };
  }).filter((slice) => slice.count > 0);

  return {
    slices,
    assessedStudentsCount,
    unassessedStudentsCount,
    totalEnrolledCount: enrolledStudentIds.length,
  };
}