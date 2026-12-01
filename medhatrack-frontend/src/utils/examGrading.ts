import {
  AttemptAnswer,
  AttemptType,
  Exam,
  ExamAttempt,
  Question,
} from '../types/medhatrack';

export interface DraftAnswerState {
  selectedOptionId?: string;
  booleanAnswer?: boolean;
  textAnswer?: string;
  flaggedForReview: boolean;
  wasSkipped: boolean;
}

export function isQuestionAnswered(
  question: Question,
  draft?: DraftAnswerState
): boolean {
  if (!draft) return false;
  if (question.type === 'mcq') return Boolean(draft.selectedOptionId);
  if (question.type === 'tf') return typeof draft.booleanAnswer === 'boolean';
  return Boolean(draft.textAnswer && draft.textAnswer.trim().length > 0);
}

export function evaluateAndBuildAttempt(params: {
  exam: Exam;
  questions: Question[];
  studentId: string;
  attemptType: AttemptType;
  startedAtIso: string;
  elapsedSeconds: number;
  timedOut: boolean;
  drafts: Record<string, DraftAnswerState>;
}): ExamAttempt {
  const {
    exam,
    questions,
    studentId,
    attemptType,
    startedAtIso,
    elapsedSeconds,
    timedOut,
    drafts,
  } = params;

  let earnedMarks = 0;
  let availableMarks = 0;
  let hasPendingReview = false;

  const evaluatedAnswers: AttemptAnswer[] = questions.map((q) => {
    availableMarks += q.marks;
    const draft = drafts[q.id];
    const answered = isQuestionAnswered(q, draft);

    if (!answered) {
      return {
        questionId: q.id,
        selectedOptionId: draft?.selectedOptionId,
        booleanAnswer: draft?.booleanAnswer,
        textAnswer: draft?.textAnswer,
        flaggedForReview: draft?.flaggedForReview ?? false,
        wasSkipped: true,
        awardedMarks: 0,
        isCorrect: false,
      };
    }

    if (q.type === 'mcq') {
      const isCorrect = draft!.selectedOptionId === q.correctOptionId;
      const awarded = isCorrect ? q.marks : 0;
      earnedMarks += awarded;
      return {
        questionId: q.id,
        selectedOptionId: draft!.selectedOptionId,
        flaggedForReview: draft?.flaggedForReview ?? false,
        wasSkipped: false,
        awardedMarks: awarded,
        isCorrect,
      };
    }

    if (q.type === 'tf') {
      const isCorrect = draft!.booleanAnswer === q.correctBoolean;
      const awarded = isCorrect ? q.marks : 0;
      earnedMarks += awarded;
      return {
        questionId: q.id,
        booleanAnswer: draft!.booleanAnswer,
        flaggedForReview: draft?.flaggedForReview ?? false,
        wasSkipped: false,
        awardedMarks: awarded,
        isCorrect,
      };
    }

    if (q.type === 'short' && !q.requiresTeacherReview && q.acceptedShortAnswers?.length) {
      const normalizedStudent = draft!.textAnswer!.trim().toLowerCase();
      const matched = q.acceptedShortAnswers.some(
        (acc) => acc.trim().toLowerCase() === normalizedStudent
      );
      const awarded = matched ? q.marks : 0;
      earnedMarks += awarded;
      return {
        questionId: q.id,
        textAnswer: draft!.textAnswer,
        flaggedForReview: draft?.flaggedForReview ?? false,
        wasSkipped: false,
        awardedMarks: awarded,
        isCorrect: matched,
      };
    }

    // Long answer or teacher-reviewed short answer: held for manual grading
    hasPendingReview = true;
    return {
      questionId: q.id,
      textAnswer: draft!.textAnswer,
      flaggedForReview: draft?.flaggedForReview ?? false,
      wasSkipped: false,
      awardedMarks: undefined,
      isCorrect: undefined,
    };
  });

  return {
    id: `att-${Date.now()}`,
    examId: exam.id,
    courseId: exam.courseId,
    studentId,
    attemptType,
    startedAt: startedAtIso,
    serverSubmittedAt: new Date().toISOString(),
    serverElapsedSeconds: Math.max(1, Math.round(elapsedSeconds)),
    timedOut,
    earnedMarks,
    availableMarks: availableMarks > 0 ? availableMarks : exam.totalMarks,
    gradingStatus: hasPendingReview ? 'pending_teacher_review' : 'auto_graded',
    answers: evaluatedAnswers,
  };
}