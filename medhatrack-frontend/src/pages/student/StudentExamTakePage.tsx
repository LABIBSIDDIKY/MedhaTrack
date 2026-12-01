import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flag,
  SkipForward,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import {
  DraftAnswerState,
  evaluateAndBuildAttempt,
  isQuestionAnswered,
} from '../../utils/examGrading';
import { ExamTimer } from '../../components/exam/ExamTimer';
import { QuestionPalette } from '../../components/exam/QuestionPalette';
import { QuestionRenderer } from '../../components/exam/QuestionRenderer';
import { SubmitConfirmationModal } from '../../components/exam/SubmitConfirmationModal';

export const StudentExamTakePage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { db, activeStudentId, submitExamAttempt } = usePrototypeStore();

  const exam = db.exams.find((e) => e.id === examId);
  const questions = useMemo(
    () =>
      db.questions
        .filter((q) => q.examId === examId)
        .sort((a, b) => a.order - b.order),
    [db.questions, examId]
  );

  const hasExistingOriginal = useMemo(
    () =>
      db.attempts.some(
        (a) =>
          a.examId === examId &&
          a.studentId === activeStudentId &&
          a.attemptType === 'original'
      ),
    [db.attempts, examId, activeStudentId]
  );

  const isRetake =
    Boolean(exam?.retakeAllowed) &&
    (searchParams.get('mode') === 'retake' || hasExistingOriginal);

  const initialDurationSeconds = useMemo(() => {
    if (!exam) return 600;
    const mins =
      isRetake && exam.retakeDurationMinutes
        ? exam.retakeDurationMinutes
        : exam.durationMinutes;
    return mins * 60;
  }, [exam, isRetake]);

  const startedAtIsoRef = useRef<string>(new Date().toISOString());
  const submittedGuardRef = useRef(false);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    initialDurationSeconds
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [drafts, setDrafts] = useState<Record<string, DraftAnswerState>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  const finalizeSubmission = useCallback(
    (timedOut: boolean) => {
      if (!exam || submittedGuardRef.current) return;
      submittedGuardRef.current = true;

      const elapsed = initialDurationSeconds - remainingSeconds;
      const attempt = evaluateAndBuildAttempt({
        exam,
        questions,
        studentId: activeStudentId,
        attemptType: isRetake ? 'retake' : 'original',
        startedAtIso: startedAtIsoRef.current,
        elapsedSeconds: elapsed,
        timedOut,
        drafts,
      });

      submitExamAttempt(attempt);
      navigate(`/student/exams/${exam.id}/result`);
    },
    [
      exam,
      initialDurationSeconds,
      remainingSeconds,
      questions,
      activeStudentId,
      isRetake,
      drafts,
      submitExamAttempt,
      navigate,
    ]
  );

  if (!exam || questions.length === 0) {
    return (
      <div className="glass-panel p-8 space-y-4">
        <p className="text-sm text-ink font-semibold">
          Assessment questions are not available for this exam yet.
        </p>
        <Link
          to="/student/exams"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Exams Hub
        </Link>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const currentDraft = drafts[currentQuestion.id];

  const updateCurrentDraft = (patch: Partial<DraftAnswerState>) => {
    setDrafts((prev) => {
      const existing = prev[currentQuestion.id];
      return {
        ...prev,
        [currentQuestion.id]: {
          ...existing,
          ...patch,
          flaggedForReview:
            patch.flaggedForReview ?? existing?.flaggedForReview ?? false,
          wasSkipped: patch.wasSkipped ?? existing?.wasSkipped ?? false,
        },
      };
    });
  };

  const handleSkipQuestion = () => {
    updateCurrentDraft({ wasSkipped: true });
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleToggleFlag = () => {
    updateCurrentDraft({
      flaggedForReview: !(currentDraft?.flaggedForReview ?? false),
    });
  };

  const unansweredIndices = questions
    .map((q, i) => (!isQuestionAnswered(q, drafts[q.id]) ? i : -1))
    .filter((i) => i !== -1);

  const flaggedIndices = questions
    .map((q, i) => (drafts[q.id]?.flaggedForReview ? i : -1))
    .filter((i) => i !== -1);

  const answeredCount = questions.length - unansweredIndices.length;

  return (
    <div className="space-y-6">
      {/* Top Exam Bar */}
      <div className="glass-panel p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-brand-400">
            {isRetake
              ? 'Retake Attempt (Separate Improved Score)'
              : 'First Attempt (Counts Toward Understanding)'}
          </span>
          <h1 className="text-lg sm:text-xl font-extrabold text-ink mt-0.5">
            {exam.title}
          </h1>
        </div>

        <ExamTimer
          remainingSeconds={remainingSeconds}
          setRemainingSeconds={setRemainingSeconds}
          onTimeout={() => finalizeSubmission(true)}
          isRetake={isRetake}
        />
      </div>

      {/* Main Split: Question Area + Palette */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 glass-panel p-6 space-y-6">
          <QuestionRenderer
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            draft={currentDraft}
            onChangeDraft={updateCurrentDraft}
          />

          {/* Flag & Skip Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-borderSubtle">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleFlag}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold fluid-interactive ${
                  currentDraft?.flaggedForReview
                    ? 'bg-rose-500/15 border-rose-400 text-rose-700 dark:text-rose-300'
                    : 'bg-elevated border-borderSubtle text-muted hover:text-ink'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>
                  {currentDraft?.flaggedForReview
                    ? 'Flagged for Review'
                    : 'Review Later'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSkipQuestion}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-elevated hover:bg-borderSubtle/60 border border-borderSubtle text-xs font-semibold text-muted hover:text-ink fluid-interactive"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Skip Question</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-elevated border border-borderSubtle text-xs font-semibold text-ink disabled:opacity-40 fluid-interactive"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold fluid-interactive"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold fluid-interactive"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Submit Exam</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <QuestionPalette
            questions={questions}
            currentIndex={currentIndex}
            drafts={drafts}
            onSelectIndex={setCurrentIndex}
          />

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-sm fluid-interactive"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Review &amp; Submit Exam</span>
          </button>
        </div>
      </div>

      <SubmitConfirmationModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirmSubmit={() => finalizeSubmission(false)}
        totalQuestions={questions.length}
        answeredCount={answeredCount}
        unansweredIndices={unansweredIndices}
        flaggedIndices={flaggedIndices}
        onJumpToQuestion={setCurrentIndex}
      />
    </div>
  );
};