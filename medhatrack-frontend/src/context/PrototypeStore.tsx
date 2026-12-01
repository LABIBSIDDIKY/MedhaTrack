import React, { createContext, useContext, useState } from 'react';
import { DEMO_ACTIVE_IDS, INITIAL_MOCK_DB } from '../data/mockDatabase';
import {
  AttendanceStatus,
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
import { resolveEnrollmentType } from '../utils/grouping';

interface PrototypeStoreValue {
  db: MockDatabase;
  activeStudentId: string;
  activeTeacherId: string;
  activeAdminId: string;
  updateOwnProfileInfo: (profileId: string, updates: EditableProfileFields) => void;
  toggleLectureCompleted: (lectureId: string, teacherId: string) => void;
  addLecture: (lecture: Omit<Lecture, 'id'>) => void;
  addLectureNote: (note: Omit<LectureNote, 'id'>) => void;
  replaceLectureNote: (noteId: string, updated: Partial<LectureNote>) => void;
  deleteLectureNote: (noteId: string) => void;
  markBulkAttendance: (
    courseId: string,
    lectureId: string,
    teacherId: string,
    status: AttendanceStatus
  ) => void;
  setSingleAttendance: (
    courseId: string,
    lectureId: string,
    studentId: string,
    teacherId: string,
    status: AttendanceStatus
  ) => void;
  createExamWithQuestions: (exam: Exam, questions: Question[]) => void;
  submitExamAttempt: (attempt: ExamAttempt) => void;
  gradeLongAnswer: (
    attemptId: string,
    questionId: string,
    awardedMarks: number,
    feedback: string
  ) => void;
  addPreviousQuestion: (paper: Omit<PreviousQuestionPaper, 'id'>) => void;
  deletePreviousQuestion: (paperId: string) => void;
  adminUpdateUserRole: (profileId: string, role: UserRole) => void;
  adminRegisterProfile: (profile: Omit<Profile, 'id'>) => void;
  adminEnrollStudentInCourse: (studentId: string, courseId: string) => void;
  updateInstitutionSettings: (patch: Partial<InstitutionSettings>) => void;
  resetPrototypeData: () => void;
}

const PrototypeContext = createContext<PrototypeStoreValue | null>(null);

export const PrototypeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [db, setDb] = useState<MockDatabase>(INITIAL_MOCK_DB);

  /** Strictly locks fullName, institutionalId, and role while allowing contact/bio/avatar updates */
  const updateOwnProfileInfo = (
    profileId: string,
    updates: EditableProfileFields
  ) => {
    const safeUpdates: EditableProfileFields = {};
    if ('email' in updates && updates.email !== undefined) safeUpdates.email = updates.email;
    if ('phone' in updates) safeUpdates.phone = updates.phone;
    if ('bio' in updates) safeUpdates.bio = updates.bio;
    if ('location' in updates) safeUpdates.location = updates.location;
    if ('officeOrStudyNote' in updates) {
      safeUpdates.officeOrStudyNote = updates.officeOrStudyNote;
    }
    if ('avatarUrl' in updates) safeUpdates.avatarUrl = updates.avatarUrl;

    setDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === profileId ? { ...p, ...safeUpdates } : p
      ),
    }));
  };

  const toggleLectureCompleted = (lectureId: string, teacherId: string) => {
    setDb((prev) => ({
      ...prev,
      lectures: prev.lectures.map((lec) =>
        lec.id === lectureId
          ? {
              ...lec,
              isCompletedByTeacher: !lec.isCompletedByTeacher,
              completedAt: !lec.isCompletedByTeacher
                ? new Date().toISOString()
                : undefined,
              completedByTeacherId: !lec.isCompletedByTeacher
                ? teacherId
                : undefined,
            }
          : lec
      ),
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

  const replaceLectureNote = (noteId: string, updated: Partial<LectureNote>) => {
    setDb((prev) => ({
      ...prev,
      lectureNotes: prev.lectureNotes.map((n) =>
        n.id === noteId ? { ...n, ...updated, uploadedAt: new Date().toISOString() } : n
      ),
    }));
  };

  const deleteLectureNote = (noteId: string) => {
    setDb((prev) => ({
      ...prev,
      lectureNotes: prev.lectureNotes.filter((n) => n.id !== noteId),
    }));
  };

  const markBulkAttendance = (
    courseId: string,
    lectureId: string,
    teacherId: string,
    status: AttendanceStatus
  ) => {
    setDb((prev) => {
      const enrolled = prev.studentCourses
        .filter((sc) => sc.courseId === courseId)
        .map((sc) => sc.studentId);
      const now = new Date().toISOString();
      const remaining = prev.attendance.filter(
        (a) => !(a.courseId === courseId && a.lectureId === lectureId)
      );
      const next = enrolled.map((studentId) => ({
        id: `att-${lectureId}-${studentId}`,
        courseId,
        lectureId,
        studentId,
        status,
        markedByTeacherId: teacherId,
        markedAt: now,
      }));
      return { ...prev, attendance: [...remaining, ...next] };
    });
  };

  const setSingleAttendance = (
    courseId: string,
    lectureId: string,
    studentId: string,
    teacherId: string,
    status: AttendanceStatus
  ) => {
    setDb((prev) => {
      const now = new Date().toISOString();
      const exists = prev.attendance.some(
        (a) => a.lectureId === lectureId && a.studentId === studentId
      );
      if (exists) {
        return {
          ...prev,
          attendance: prev.attendance.map((a) =>
            a.lectureId === lectureId && a.studentId === studentId
              ? { ...a, status, markedByTeacherId: teacherId, markedAt: now }
              : a
          ),
        };
      }
      return {
        ...prev,
        attendance: [
          ...prev.attendance,
          {
            id: `att-${lectureId}-${studentId}`,
            courseId,
            lectureId,
            studentId,
            status,
            markedByTeacherId: teacherId,
            markedAt: now,
          },
        ],
      };
    });
  };

  const createExamWithQuestions = (exam: Exam, questions: Question[]) => {
    setDb((prev) => ({
      ...prev,
      exams: [exam, ...prev.exams],
      questions: [...prev.questions, ...questions],
    }));
  };

  const submitExamAttempt = (attempt: ExamAttempt) => {
    setDb((prev) => ({
      ...prev,
      attempts: [...prev.attempts, attempt],
    }));
  };

  const gradeLongAnswer = (
    attemptId: string,
    questionId: string,
    awardedMarks: number,
    feedback: string
  ) => {
    setDb((prev) => ({
      ...prev,
      attempts: prev.attempts.map((att) => {
        if (att.id !== attemptId) return att;
        const updatedAnswers = att.answers.map((ans) =>
          ans.questionId === questionId
            ? { ...ans, awardedMarks, teacherFeedback: feedback, isCorrect: awardedMarks > 0 }
            : ans
        );
        const recalculatedEarned = updatedAnswers.reduce(
          (sum, ans) => sum + (ans.awardedMarks ?? 0),
          0
        );
        return {
          ...att,
          answers: updatedAnswers,
          earnedMarks: recalculatedEarned,
          gradingStatus: 'teacher_graded',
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

  const adminUpdateUserRole = (profileId: string, role: UserRole) => {
    setDb((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === profileId ? { ...p, role } : p
      ),
    }));
  };

  const adminRegisterProfile = (profile: Omit<Profile, 'id'>) => {
    setDb((prev) => ({
      ...prev,
      profiles: [...prev.profiles, { ...profile, id: `usr-${Date.now()}` }],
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
      if (!student || !course) return prev;

      return {
        ...prev,
        studentCourses: [
          ...prev.studentCourses,
          {
            id: `sc-${Date.now()}`,
            studentId,
            courseId,
            enrolledAt: new Date().toISOString(),
            enrolledTerm: course.offeringTerm,
            enrollmentType: resolveEnrollmentType(student, course),
          },
        ],
      };
    });
  };

  const updateInstitutionSettings = (patch: Partial<InstitutionSettings>) => {
    setDb((prev) => ({
      ...prev,
      institutionSettings: { ...prev.institutionSettings, ...patch },
    }));
  };

  const resetPrototypeData = () => setDb(INITIAL_MOCK_DB);

  return (
    <PrototypeContext.Provider
      value={{
        db,
        activeStudentId: DEMO_ACTIVE_IDS.studentId,
        activeTeacherId: DEMO_ACTIVE_IDS.teacherId,
        activeAdminId: DEMO_ACTIVE_IDS.adminId,
        updateOwnProfileInfo,
        toggleLectureCompleted,
        addLecture,
        addLectureNote,
        replaceLectureNote,
        deleteLectureNote,
        markBulkAttendance,
        setSingleAttendance,
        createExamWithQuestions,
        submitExamAttempt,
        gradeLongAnswer,
        addPreviousQuestion,
        deletePreviousQuestion,
        adminUpdateUserRole,
        adminRegisterProfile,
        adminEnrollStudentInCourse,
        updateInstitutionSettings,
        resetPrototypeData,
      }}
    >
      {children}
    </PrototypeContext.Provider>
  );
};

export function usePrototypeStore() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) throw new Error('usePrototypeStore must be used inside PrototypeProvider');
  return ctx;
}