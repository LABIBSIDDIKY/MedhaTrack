export type UserRole = 'student' | 'teacher' | 'admin';
export type AcademicYear = 1 | 2 | 3 | 4;
export type AcademicSemester = 1 | 2;
export type EnrollmentType = 'regular' | 'cross_cohort';

export interface Profile {
  id: string;
  /** 13-digit Student ID | 7-digit Teacher Mentor Code | Admin Employee ID (EMP-YYYY-SSSS) */
  institutionalId: string;
  fullName: string;
  initials: string;
  role: UserRole;
  department: string;
  email: string;
  phone?: string;
  bio?: string;
  location?: string;
  officeOrStudyNote?: string;
  avatarUrl?: string;
  /** Student cohort standing (supports Year -> Semester -> Subject grouping) */
  academicYear?: AcademicYear;
  academicSemester?: AcademicSemester;
}

export type EditableProfileFields = Partial<
  Pick<
    Profile,
    'email' | 'phone' | 'bio' | 'location' | 'officeOrStudyNote' | 'avatarUrl'
  >
>;

export interface Course {
  id: string;
  code: string;
  title: string;
  section: string;
  department: string;
  catalogYear: AcademicYear;
  catalogSemester: AcademicSemester;
  offeringTerm: string;
  difficultyWeight: number;
}

export interface TeacherCourse {
  id: string;
  teacherId: string;
  courseId: string;
  isLead: boolean;
}

export interface StudentCourse {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
  enrolledTerm: string;
  enrollmentType: EnrollmentType;
}

export interface Lecture {
  id: string;
  courseId: string;
  lectureNumber: number;
  title: string;
  description: string;
  scheduledDate: string;
  /** Teacher-confirmed delivery status ONLY — never student mastery */
  isCompletedByTeacher: boolean;
  completedAt?: string;
  completedByTeacherId?: string;
}

export interface LectureNote {
  id: string;
  lectureId: string;
  courseId: string;
  title: string;
  fileName: string;
  fileType: 'PDF' | 'PPTX' | 'DOCX' | 'MD';
  fileSizeLabel: string;
  uploadedByTeacherId: string;
  uploadedAt: string;
  accessScope: 'enrolled_and_assigned_only';
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface AttendanceRecord {
  id: string;
  lectureId: string;
  courseId: string;
  studentId: string;
  status: AttendanceStatus;
  markedByTeacherId: string;
  markedAt: string;
}

export type QuestionType = 'tf' | 'mcq' | 'short' | 'long';

export interface QuestionOption {
  id: string;
  label: string;
  text: string;
}

export interface Question {
  id: string;
  examId: string;
  order: number;
  type: QuestionType;
  prompt: string;
  marks: number;
  options?: QuestionOption[];
  correctOptionId?: string;
  correctBoolean?: boolean;
  acceptedShortAnswers?: string[];
  requiresTeacherReview?: boolean;
  explanation: string;
}

export interface Exam {
  id: string;
  courseId: string;
  lectureId?: string;
  title: string;
  description: string;
  totalMarks: number;
  durationMinutes: number;
  retakeAllowed: boolean;
  retakeDurationMinutes?: number;
  passingScorePercent?: number;
  availableFrom: string;
  availableUntil: string;
  discloseAnswersAfterSubmit: boolean;
  discloseExplanationsAfterSubmit: boolean;
  createdByTeacherId: string;
}

export interface AttemptAnswer {
  questionId: string;
  selectedOptionId?: string;
  booleanAnswer?: boolean;
  textAnswer?: string;
  flaggedForReview: boolean;
  wasSkipped: boolean;
  awardedMarks?: number;
  isCorrect?: boolean;
  teacherFeedback?: string;
}

export type AttemptType = 'original' | 'retake';
export type GradingStatus = 'auto_graded' | 'pending_teacher_review' | 'teacher_graded';

export interface ExamAttempt {
  id: string;
  examId: string;
  courseId: string;
  studentId: string;
  attemptType: AttemptType;
  startedAt: string;
  serverSubmittedAt: string;
  serverElapsedSeconds: number;
  timedOut: boolean;
  earnedMarks: number;
  availableMarks: number;
  gradingStatus: GradingStatus;
  answers: AttemptAnswer[];
}

export type PastExamCategory = 'Midterm' | 'Final' | 'Class Test' | 'Quiz';

export interface PreviousQuestionPaper {
  id: string;
  title: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  teacherId: string;
  teacherName: string;
  examYear: number;
  termLabel: string;
  examCategory: PastExamCategory;
  fileName: string;
  fileSizeLabel: string;
  uploadedAt: string;
  accessScope: 'enrolled_and_department_only';
  localObjectUrl?: string;
}

export interface AchievementDefinition {
  id: string;
  /** Gamification strictly for students and teachers (never admins) */
  roleScope: 'student' | 'teacher';
  title: string;
  description: string;
  criteriaLabel: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  unlockedByProfileIds: string[];
}

export interface InstitutionSettings {
  lateAttendanceWeight: number;
  teacherLeaderboardStudentVisibility: 'full' | 'top_highlights_only' | 'faculty_admin_only';
  studentLeaderboardWindowMode: 'top10_plus_neighborhood' | 'full_list';
}

export interface LeaderboardEntry {
  rank: number;
  profileId: string;
  displayName: string;
  initials: string;
  avatarUrl?: string;
  score: number;
  previousRank?: number;
  rankDelta: number;
  serverElapsedSeconds?: number;
  serverTieBreakTimestamp: string;
  qualifyingCount: number;
  formulaNote?: string;
}

export interface TeacherSubjectRankEntry extends LeaderboardEntry {
  subjectCode: string;
  subjectTitle: string;
  courseOfferingId: string;
  sectionLabel: string;
  classUnderstanding: number;
  cohortGrowth: number;
}

export interface PasswordValidationResult {
  isValid: boolean;
  checks: {
    minLength10: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasDigit: boolean;
  };
}

export interface MockDatabase {
  profiles: Profile[];
  courses: Course[];
  teacherCourses: TeacherCourse[];
  studentCourses: StudentCourse[];
  lectures: Lecture[];
  lectureNotes: LectureNote[];
  attendance: AttendanceRecord[];
  exams: Exam[];
  questions: Question[];
  attempts: ExamAttempt[];
  previousQuestions: PreviousQuestionPaper[];
  achievements: AchievementDefinition[];
  institutionSettings: InstitutionSettings;
}