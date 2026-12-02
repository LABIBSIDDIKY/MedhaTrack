import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  AttendanceStatus,
  Course,
  EditableProfileFields,
  Exam,
  ExamAttempt,
  InstitutionSettings,
  Lecture,
  LectureNote,
  MockDatabase,
  PreviousQuestionPaper,
  Profile,
  Question,
  UserRole,
} from '../types/medhatrack';
import { DEMO_ACTIVE_IDS, INITIAL_MOCK_DB } from '../data/mockDatabase';

export type InstitutionTierCode = '1' | '2' | '3';

export function getTierFromInstitutionalId(
  institutionalId?: string | null
): InstitutionTierCode | null {
  if (!institutionalId) return null;
  const cleaned = institutionalId.trim();

  if (/^\d{13}$/.test(cleaned)) {
    const level = cleaned[4];
    return level === '1' || level === '2' || level === '3' ? level : null;
  }

  if (/^\d{7}$/.test(cleaned)) {
    const level = cleaned[0];
    return level === '1' || level === '2' || level === '3' ? level : null;
  }

  return null;
}

export function getCourseTierCode(
  course: Course,
  db: MockDatabase
): InstitutionTierCode {
  const combined = `${course.offeringTerm} ${course.department} ${course.code}`;

  if (/\bhsc\b|\bcollege\b|-c(11|12)\b|\bclass\s*(11|12)\b/i.test(combined)) {
    return '2';
  }
  if (
    /\bssc\b|\bschool\b|-c([1-9]|10)\b|\bclass\s*([1-9]|10)\b/i.test(combined)
  ) {
    return '1';
  }
  if (/\buniversity\b|-y[1-4]s[1-3]\b|\byear\s*[1-4]\b/i.test(combined)) {
    return '3';
  }

  const assignedTeacherIds = db.teacherCourses
    .filter((tc) => tc.courseId === course.id)
    .map((tc) => tc.teacherId);

  for (const teacherId of assignedTeacherIds) {
    const teacher = db.profiles.find((p) => p.id === teacherId);
    const tier = getTierFromInstitutionalId(teacher?.institutionalId);
    if (tier) return tier;
  }

  return '3';
}

function cloneInitialDb(): MockDatabase {
  return JSON.parse(JSON.stringify(INITIAL_MOCK_DB)) as MockDatabase;
}

export interface PrototypeStoreContextValue {
  db: MockDatabase;
  activeStudentId: string;
  activeTeacherId: string;
  activeAdminId: string;
  activeTier: InstitutionTierCode | null;
  tierCourses: Course[];
  setActiveStudentId: (id: string) => void;
  setActiveTeacherId: (id: string) => void;
  setActiveAdminId: (id: string) => void;
  loginByInstitutionalId: (institutionalId: string) => void;
  updateOwnProfileInfo: (profileId: string, updates: EditableProfileFields) => void;
  adminUpdateUserRole: (profileId: string, role: UserRole) => void;
  adminRegisterProfile: (profile: Omit<Profile, 'id'>) => void;
  adminEnrollStudentInCourse: (studentId: string, courseId: string) => void;
  updateInstitutionSettings: (updates: Partial<InstitutionSettings>) => void;
  toggleLectureCompletion: (lectureId: string, teacherId: string) => void;
  toggleLectureCompleted: (lectureId: string, teacherId: string) => void;
  addLecture: (lecture: Omit<Lecture, 'id'>) => void;
  addLectureNote: (note: Omit<LectureNote, 'id'>) => void;
  replaceLectureNote: (
    noteId: string,
    updates: Partial<Omit<LectureNote, 'id'>>
  ) => void;
  deleteLectureNote: (noteId: string) => void;
  setAttendanceStatus: (
    lectureId: string,
    courseId: string,
    studentId: string,
    status: AttendanceStatus,
    teacherId: string
  ) => void;
  setSingleAttendance: (
    courseId: string,
    lectureId: string,
    studentId: string,
    teacherId: string,
    status: AttendanceStatus
  ) => void;
  bulkSetAttendance: (
    lectureId: string,
    courseId: string,
    studentIds: string[],
    status: AttendanceStatus,
    teacherId: string
  ) => void;
  markBulkAttendance: (
    courseId: string,
    lectureId: string,
    teacherId: string,
    status: AttendanceStatus
  ) => void;
  createExamWithQuestions: (
    exam: Omit<Exam, 'id'> & { id?: string },
    questions: Omit<Question, 'id' | 'examId'>[]
  ) => void;
  recordExamAttempt: (attempt: ExamAttempt) => void;
  submitExamAttempt: (attempt: ExamAttempt) => void;
  gradeLongAnswer: (
    attemptId: string,
    questionId: string,
    awardedMarks: number,
    teacherFeedback?: string
  ) => void;
  addPreviousQuestion: (paper: Omit<PreviousQuestionPaper, 'id'>) => void;
  deletePreviousQuestion: (paperId: string) => void;
  resetPrototypeData: () => void;
}

const PrototypeStoreContext = createContext<PrototypeStoreContextValue | undefined>(
  undefined
);

export const PrototypeStoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [db, setDb] = useState<MockDatabase>(() => cloneInitialDb());
  const [activeStudentId, setActiveStudentIdRaw] = useState<string>(
    DEMO_ACTIVE_IDS.studentId
  );
  const [activeTeacherId, setActiveTeacherIdRaw] = useState<string>(
    DEMO_ACTIVE_IDS.teacherId
  );
  const [activeAdminId, setActiveAdminId] = useState<string>(
    DEMO_ACTIVE_IDS.adminId
  );

  const activeTier = useMemo<InstitutionTierCode | null>(() => {
    const studentProfile = db.profiles.find((p) => p.id === activeStudentId);
    const teacherProfile = db.profiles.find((p) => p.id === activeTeacherId);
    return (
      getTierFromInstitutionalId(studentProfile?.institutionalId) ??
      getTierFromInstitutionalId(teacherProfile?.institutionalId) ??
      '3'
    );
  }, [db.profiles, activeStudentId, activeTeacherId]);

  const tierCourses = useMemo<Course[]>(() => {
    if (!activeTier) return db.courses;
    const scoped = db.courses.filter(
      (course) => getCourseTierCode(course, db) === activeTier
    );
    return scoped.length > 0 ? scoped : db.courses;
  }, [db, activeTier]);

  const setActiveStudentId = (id: string) => {
    setActiveStudentIdRaw(id);
    const studentProfile = db.profiles.find((p) => p.id === id);
    const tier = getTierFromInstitutionalId(studentProfile?.institutionalId);
    if (tier) {
      const currentTeacher = db.profiles.find((p) => p.id === activeTeacherId);
      const currentTeacherTier = getTierFromInstitutionalId(
        currentTeacher?.institutionalId
      );
      if (currentTeacherTier !== tier) {
        const matchingTeacher = db.profiles.find(
          (p) =>
            p.role === 'teacher' &&
            getTierFromInstitutionalId(p.institutionalId) === tier
        );
        if (matchingTeacher) {
          setActiveTeacherIdRaw(matchingTeacher.id);
        }
      }
    }
  };

  const setActiveTeacherId = (id: string) => {
    setActiveTeacherIdRaw(id);
    const teacherProfile = db.profiles.find((p) => p.id === id);
    const tier = getTierFromInstitutionalId(teacherProfile?.institutionalId);
    if (tier) {
      const currentStudent = db.profiles.find((p) => p.id === activeStudentId);
      const currentStudentTier = getTierFromInstitutionalId(
        currentStudent?.institutionalId
      );
      if (currentStudentTier !== tier) {
        const matchingStudent = db.profiles.find(
          (p) =>
            p.role === 'student' &&
            getTierFromInstitutionalId(p.institutionalId) === tier
        );
        if (matchingStudent) {
          setActiveStudentIdRaw(matchingStudent.id);
        }
      }
    }
  };

  const loginByInstitutionalId = (institutionalId: string) => {
    const cleaned = institutionalId.trim();
    const matched = db.profiles.find((p) => p.institutionalId === cleaned);
    if (!matched) return;

    const tier = getTierFromInstitutionalId(matched.institutionalId);

    if (matched.role === 'student') {
      setActiveStudentIdRaw(matched.id);
      if (tier) {
        const matchingTeacher = db.profiles.find(
          (p) =>
            p.role === 'teacher' &&
            getTierFromInstitutionalId(p.institutionalId) === tier
        );
        if (matchingTeacher) {
          setActiveTeacherIdRaw(matchingTeacher.id);
        }
      }
    } else if (matched.role === 'teacher') {
      setActiveTeacherIdRaw(matched.id);
      if (tier) {
        const matchingStudent = db.profiles.find(
          (p) =>
            p.role === 'student' &&
            getTierFromInstitutionalId(p.institutionalId) === tier
        );
        if (matchingStudent) {
          setActiveStudentIdRaw(matchingStudent.id);
        }
      }
    } else if (matched.role === 'admin') {
      setActiveAdminId(matched.id);
    }
  };

  const updateOwnProfileInfo = (
    profileId: string,
    updates: EditableProfileFields
  ) => {
    setDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === profileId ? { ...p, ...updates } : p
      ),
    }));
  };

  const adminUpdateUserRole = (profileId: string, role: UserRole) => {
    setDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === profileId ? { ...p, role } : p
      ),
    }));
  };

  const adminRegisterProfile = (profile: Omit<Profile, 'id'>) => {
    const prefix =
      profile.role === 'student'
        ? 'stu'
        : profile.role === 'teacher'
        ? 'tch'
        : 'adm';
    const id = `${prefix}-${Date.now()}`;
    setDb((prev) => ({
      ...prev,
      profiles: [...prev.profiles, { ...profile, id }],
    }));
  };

  const adminEnrollStudentInCourse = (studentId: string, courseId: string) => {
    setDb((prev) => {
      const exists = prev.studentCourses.some(
        (sc) => sc.studentId === studentId && sc.courseId === courseId
      );
      if (exists) return prev;

      const student = prev.profiles.find((p) => p.id === studentId);
      const course = prev.courses.find((c) => c.id === courseId);
      const isRegular =
        student?.academicYear === course?.catalogYear &&
        student?.academicSemester === course?.catalogSemester;

      return {
        ...prev,
        studentCourses: [
          ...prev.studentCourses,
          {
            id: `sc-${Date.now()}`,
            studentId,
            courseId,
            enrolledAt: new Date().toISOString(),
            enrolledTerm: course?.offeringTerm ?? 'Fall 2026',
            enrollmentType: isRegular ? 'regular' : 'cross_cohort',
          },
        ],
      };
    });
  };

  const updateInstitutionSettings = (updates: Partial<InstitutionSettings>) => {
    setDb((prev) => ({
      ...prev,
      institutionSettings: {
        ...prev.institutionSettings,
        ...updates,
      },
    }));
  };

  const toggleLectureCompletion = (lectureId: string, teacherId: string) => {
    setDb((prev) => ({
      ...prev,
      lectures: prev.lectures.map((lec) => {
        if (lec.id !== lectureId) return lec;
        const nextCompleted = !lec.isCompletedByTeacher;
        return {
          ...lec,
          isCompletedByTeacher: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : undefined,
          completedByTeacherId: nextCompleted ? teacherId : undefined,
        };
      }),
    }));
  };

  const addLecture = (lecture: Omit<Lecture, 'id'>) => {
    setDb((prev) => ({
      ...prev,
      lectures: [...prev.lectures, { ...lecture, id: `lec-${Date.now()}` }],
    }));
  };

  const addLectureNote = (note: Omit<LectureNote, 'id'>) => {
    setDb((prev) => ({
      ...prev,
      lectureNotes: [...prev.lectureNotes, { ...note, id: `note-${Date.now()}` }],
    }));
  };

  const replaceLectureNote = (
    noteId: string,
    updates: Partial<Omit<LectureNote, 'id'>>
  ) => {
    setDb((prev) => ({
      ...prev,
      lectureNotes: prev.lectureNotes.map((n) =>
        n.id === noteId
          ? { ...n, ...updates, uploadedAt: new Date().toISOString() }
          : n
      ),
    }));
  };

  const deleteLectureNote = (noteId: string) => {
    setDb((prev) => ({
      ...prev,
      lectureNotes: prev.lectureNotes.filter((n) => n.id !== noteId),
    }));
  };

  const setAttendanceStatus = (
    lectureId: string,
    courseId: string,
    studentId: string,
    status: AttendanceStatus,
    teacherId: string
  ) => {
    setDb((prev) => {
      const existingIndex = prev.attendance.findIndex(
        (a) => a.lectureId === lectureId && a.studentId === studentId
      );
      const now = new Date().toISOString();

      if (existingIndex >= 0) {
        const updated = [...prev.attendance];
        updated[existingIndex] = {
          ...updated[existingIndex],
          status,
          markedByTeacherId: teacherId,
          markedAt: now,
        };
        return { ...prev, attendance: updated };
      }

      return {
        ...prev,
        attendance: [
          ...prev.attendance,
          {
            id: `att-${Date.now()}-${studentId}`,
            lectureId,
            courseId,
            studentId,
            status,
            markedByTeacherId: teacherId,
            markedAt: now,
          },
        ],
      };
    });
  };

  const bulkSetAttendance = (
    lectureId: string,
    courseId: string,
    studentIds: string[],
    status: AttendanceStatus,
    teacherId: string
  ) => {
    const now = new Date().toISOString();
    setDb((prev) => {
      const updated = [...prev.attendance];
      for (const studentId of studentIds) {
        const idx = updated.findIndex(
          (a) => a.lectureId === lectureId && a.studentId === studentId
        );
        if (idx >= 0) {
          updated[idx] = {
            ...updated[idx],
            status,
            markedByTeacherId: teacherId,
            markedAt: now,
          };
        } else {
          updated.push({
            id: `att-${Date.now()}-${studentId}`,
            lectureId,
            courseId,
            studentId,
            status,
            markedByTeacherId: teacherId,
            markedAt: now,
          });
        }
      }
      return { ...prev, attendance: updated };
    });
  };

  const markBulkAttendance = (
    courseId: string,
    lectureId: string,
    teacherId: string,
    status: AttendanceStatus
  ) => {
    const enrolledStudentIds = db.studentCourses
      .filter((sc) => sc.courseId === courseId)
      .map((sc) => sc.studentId);
    bulkSetAttendance(lectureId, courseId, enrolledStudentIds, status, teacherId);
  };

  const createExamWithQuestions = (
    exam: Omit<Exam, 'id'> & { id?: string },
    questions: Omit<Question, 'id' | 'examId'>[]
  ) => {
    const examId = exam.id ?? `ex-${Date.now()}`;
    const newQuestions: Question[] = questions.map((q, index) => ({
      ...q,
      id: `q-${examId}-${index + 1}`,
      examId,
    }));

    setDb((prev) => ({
      ...prev,
      exams: [...prev.exams, { ...exam, id: examId }],
      questions: [...prev.questions, ...newQuestions],
    }));
  };

  const recordExamAttempt = (attempt: ExamAttempt) => {
    setDb((prev) => ({
      ...prev,
      attempts: [...prev.attempts, attempt],
    }));
  };

  const gradeLongAnswer = (
    attemptId: string,
    questionId: string,
    awardedMarks: number,
    teacherFeedback?: string
  ) => {
    setDb((prev) => ({
      ...prev,
      attempts: prev.attempts.map((att) => {
        if (att.id !== attemptId) return att;

        const updatedAnswers = att.answers.map((ans) =>
          ans.questionId === questionId
            ? {
                ...ans,
                awardedMarks,
                isCorrect: awardedMarks > 0,
                teacherFeedback,
              }
            : ans
        );

        const totalEarned = updatedAnswers.reduce(
          (sum, ans) => sum + (ans.awardedMarks ?? 0),
          0
        );

        const hasUnreviewed = updatedAnswers.some(
          (ans) => ans.awardedMarks === undefined
        );

        return {
          ...att,
          answers: updatedAnswers,
          earnedMarks: totalEarned,
          gradingStatus: hasUnreviewed
            ? 'pending_teacher_review'
            : 'teacher_graded',
        };
      }),
    }));
  };

  const addPreviousQuestion = (paper: Omit<PreviousQuestionPaper, 'id'>) => {
    setDb((prev) => ({
      ...prev,
      previousQuestions: [
        { ...paper, id: `pq-${Date.now()}` },
        ...prev.previousQuestions,
      ],
    }));
  };

  const deletePreviousQuestion = (paperId: string) => {
    setDb((prev) => ({
      ...prev,
      previousQuestions: prev.previousQuestions.filter((p) => p.id !== paperId),
    }));
  };

  const resetPrototypeData = () => {
    setDb(cloneInitialDb());
    setActiveStudentIdRaw(DEMO_ACTIVE_IDS.studentId);
    setActiveTeacherIdRaw(DEMO_ACTIVE_IDS.teacherId);
    setActiveAdminId(DEMO_ACTIVE_IDS.adminId);
  };

  return (
    <PrototypeStoreContext.Provider
      value={{
        db,
        activeStudentId,
        activeTeacherId,
        activeAdminId,
        activeTier,
        tierCourses,
        setActiveStudentId,
        setActiveTeacherId,
        setActiveAdminId,
        loginByInstitutionalId,
        updateOwnProfileInfo,
        adminUpdateUserRole,
        adminRegisterProfile,
        adminEnrollStudentInCourse,
        updateInstitutionSettings,
        toggleLectureCompletion,
        toggleLectureCompleted: toggleLectureCompletion,
        addLecture,
        addLectureNote,
        replaceLectureNote,
        deleteLectureNote,
        setAttendanceStatus,
        setSingleAttendance: (
          courseId,
          lectureId,
          studentId,
          teacherId,
          status
        ) => setAttendanceStatus(lectureId, courseId, studentId, status, teacherId),
        bulkSetAttendance,
        markBulkAttendance,
        createExamWithQuestions,
        recordExamAttempt,
        submitExamAttempt: recordExamAttempt,
        gradeLongAnswer,
        addPreviousQuestion,
        deletePreviousQuestion,
        resetPrototypeData,
      }}
    >
      {children}
    </PrototypeStoreContext.Provider>
  );
};

export const PrototypeProvider = PrototypeStoreProvider;

export const usePrototypeStore = (): PrototypeStoreContextValue => {
  const ctx = useContext(PrototypeStoreContext);
  if (!ctx) {
    throw new Error('usePrototypeStore must be used within a PrototypeStoreProvider');
  }
  return ctx;
};