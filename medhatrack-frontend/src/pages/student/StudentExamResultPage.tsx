import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { getExamScoreSummary } from '../../utils/metrics';
import { ScoreComparisonTile } from '../../components/common/MetricPrimitives';

export const StudentExamResultPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const { db, activeStudentId } = usePrototypeStore();

  const exam = db.exams.find((e) => e.id === examId);
  const questions = useMemo(
    () =>
      db.questions
        .filter((q) => q.examId === examId)
        .sort((a, b) => a.order - b.order),
    [db.questions, examId]
  );

  const summary = useMemo(
    () =>
      examId
        ? getExamScoreSummary(db.attempts, examId, activeStudentId)
        : null,
    [db.attempts, examId, activeStudentId]
  );

  const latestAttempt = useMemo(() => {
    const matching = db.attempts.filter(
      (a) => a.examId === examId && a.studentId === activeStudentId
    );
    return matching[matching.length - 1] ?? null;
  }, [db.attempts, examId, activeStudentId]);

  if (!exam || !latestAttempt || !summary) {
    return (
      <div className="glass-panel p-8 space-y-4">
        <p className="text-sm font-semibold text-ink">
          No submitted attempt found for this exam yet.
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

  const pct =
    latestAttempt.availableMarks > 0
      ? Math.round(
          (latestAttempt.earnedMarks / latestAttempt.availableMarks) * 1000
        ) / 10
      : 0;

  const correctCount = latestAttempt.answers.filter(
    (a) => a.isCorrect === true
  ).length;
  const incorrectCount = latestAttempt.answers.filter(
    (a) => a.isCorrect === false && !a.wasSkipped
  ).length;
  const unansweredCount = latestAttempt.answers.filter((a) => a.wasSkipped).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/student/exams"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Exams Hub
          </Link>
          <h1 className="text-2xl font-extrabold text-ink">{exam.title}</h1>
        </div>

        {exam.retakeAllowed && (
          <Link
            to={`/student/exams/${exam.id}/take?mode=retake`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold fluid-interactive"
          >
            <RotateCcw className="w-4 h-4" />
            <span>
              Take Retake ({exam.retakeDurationMinutes ?? exam.durationMinutes} min)
            </span>
          </Link>
        )}
      </div>

      {/* Pending Teacher Review Banner (if Long Answer was included) */}
      {latestAttempt.gradingStatus === 'pending_teacher_review' && (
        <div className="rounded-xl bg-amber-50/90 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Pending Teacher Grading:</strong> Objective questions have been auto-graded, while long-answer responses await manual teacher review before updating primary understanding and leaderboard rank.
          </div>
        </div>
      )}

      {/* Score Summary Card */}
      <div className="glass-panel p-6 grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            Latest Submission (
            {latestAttempt.attemptType === 'retake' ? 'Retake' : 'Original Attempt'})
          </p>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-ink">
              {latestAttempt.earnedMarks} / {latestAttempt.availableMarks}
            </span>
            <span className="text-lg font-bold text-blue-600 dark:text-brand-400">
              ({pct}%)
            </span>
          </div>

          {latestAttempt.answers.length > 0 && (
            <div className="flex flex-wrap gap-3 text-xs font-semibold pt-1">
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" /> {correctCount} Correct
              </span>
              <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
                <XCircle className="w-3.5 h-3.5" /> {incorrectCount} Incorrect
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                <HelpCircle className="w-3.5 h-3.5" /> {unansweredCount} Unanswered
              </span>
            </div>
          )}
        </div>

        <div className="lg:col-span-6">
          <ScoreComparisonTile
            originalPercent={summary.originalPercent}
            improvedPercent={summary.improvedPercent}
          />
        </div>
      </div>

      {/* Question-by-Question Review & Explanations */}
      {questions.length > 0 && latestAttempt.answers.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-ink">
            Question Breakdown &amp; Explanations
          </h2>

          {questions.map((q, idx) => {
            const ans = latestAttempt.answers.find((a) => a.questionId === q.id);
            const isPending = ans?.awardedMarks === undefined;

            return (
              <div key={q.id} className="glass-panel p-5 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-ink">
                    Q{idx + 1}. {q.prompt}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      isPending
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : ans?.isCorrect
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {isPending
                      ? 'Pending Teacher Review'
                      : `${ans?.awardedMarks ?? 0} / ${q.marks} Marks`}
                  </span>
                </div>

                {exam.discloseAnswersAfterSubmit && q.type === 'mcq' && (
                  <p className="text-xs text-muted">
                    Correct Option:{' '}
                    <strong className="text-emerald-700 dark:text-emerald-300">
                      {q.options?.find((o) => o.id === q.correctOptionId)?.text}
                    </strong>
                  </p>
                )}

                {exam.discloseExplanationsAfterSubmit && (
                  <div className="rounded-xl bg-elevated/80 border border-borderSubtle p-3 text-xs text-muted">
                    <strong className="text-ink">Explanation: </strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};