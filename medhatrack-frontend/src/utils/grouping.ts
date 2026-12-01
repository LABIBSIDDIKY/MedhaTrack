import {
  AcademicSemester,
  AcademicYear,
  Course,
  EnrollmentType,
  Profile,
  StudentCourse,
} from '../types/medhatrack';

export interface EnrolledStudentItem {
  student: Profile;
  enrollment: StudentCourse;
  course: Course;
  isCrossCohort: boolean;
  cohortLabel: string;
}

export interface SubjectStudentGroup {
  course: Course;
  students: EnrolledStudentItem[];
  crossCohortCount: number;
}

export interface SemesterGroup {
  semester: AcademicSemester;
  label: string;
  subjects: SubjectStudentGroup[];
  totalEnrollments: number;
}

export interface YearHierarchyGroup {
  year: AcademicYear;
  label: string;
  semesters: SemesterGroup[];
  totalEnrollments: number;
}

export function formatCohortLabel(
  year?: AcademicYear,
  semester?: AcademicSemester
): string {
  if (!year || !semester) return 'Unassigned Cohort';
  return `Year ${year} · Sem ${semester}`;
}

export function resolveEnrollmentType(
  student: Profile,
  course: Course
): EnrollmentType {
  if (
    student.academicYear === course.catalogYear &&
    student.academicSemester === course.catalogSemester
  ) {
    return 'regular';
  }
  return 'cross_cohort';
}

export function buildYearSemesterSubjectTree(
  profiles: Profile[],
  courses: Course[],
  studentCourses: StudentCourse[],
  mode: 'student_cohort' | 'course_offering' = 'student_cohort',
  allowedCourseIds?: Set<string>
): YearHierarchyGroup[] {
  const profileMap = new Map(profiles.map((p) => [p.id, p]));
  const courseMap = new Map(courses.map((c) => [c.id, c]));

  const yearBuckets = new Map<
    AcademicYear,
    Map<AcademicSemester, Map<string, EnrolledStudentItem[]>>
  >();

  for (const sc of studentCourses) {
    if (allowedCourseIds && !allowedCourseIds.has(sc.courseId)) continue;

    const student = profileMap.get(sc.studentId);
    const course = courseMap.get(sc.courseId);
    if (!student || student.role !== 'student' || !course) continue;
    if (!student.academicYear || !student.academicSemester) continue;

    const groupYear: AcademicYear =
      mode === 'student_cohort' ? student.academicYear : course.catalogYear;
    const groupSemester: AcademicSemester =
      mode === 'student_cohort' ? student.academicSemester : course.catalogSemester;

    const isCrossCohort = resolveEnrollmentType(student, course) === 'cross_cohort';

    if (!yearBuckets.has(groupYear)) {
      yearBuckets.set(groupYear, new Map());
    }
    const semMap = yearBuckets.get(groupYear)!;
    if (!semMap.has(groupSemester)) {
      semMap.set(groupSemester, new Map());
    }
    const subjectMap = semMap.get(groupSemester)!;
    if (!subjectMap.has(course.id)) {
      subjectMap.set(course.id, []);
    }

    subjectMap.get(course.id)!.push({
      student,
      enrollment: sc,
      course,
      isCrossCohort,
      cohortLabel: formatCohortLabel(student.academicYear, student.academicSemester),
    });
  }

  return Array.from(yearBuckets.entries())
    .sort(([yA], [yB]) => yA - yB)
    .map(([year, semMap]) => {
      const semesters: SemesterGroup[] = Array.from(semMap.entries())
        .sort(([sA], [sB]) => sA - sB)
        .map(([semester, subjectMap]) => {
          const subjects: SubjectStudentGroup[] = Array.from(subjectMap.entries())
            .map(([courseId, items]) => {
              const sortedItems = [...items].sort((a, b) =>
                a.student.fullName.localeCompare(b.student.fullName)
              );
              return {
                course: courseMap.get(courseId)!,
                students: sortedItems,
                crossCohortCount: sortedItems.filter((i) => i.isCrossCohort).length,
              };
            })
            .sort((a, b) => a.course.code.localeCompare(b.course.code));

          return {
            semester,
            label: `Semester ${semester}`,
            subjects,
            totalEnrollments: subjects.reduce((sum, s) => sum + s.students.length, 0),
          };
        });

      return {
        year,
        label: `Year ${year}`,
        semesters,
        totalEnrollments: semesters.reduce((sum, s) => sum + s.totalEnrollments, 0),
      };
    });
}