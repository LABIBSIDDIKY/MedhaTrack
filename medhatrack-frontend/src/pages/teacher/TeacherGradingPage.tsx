import React, { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Clock } from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';

export const TeacherGradingPage: React.FC = () => {
  const { db, activeTeacherId, gradeLongAnswer } = usePrototypeStore();

  const assignedCourseIds = useMemo(
    () =>
      new Set(
        db.teacherCourses
          .filter((tc) => tc.teacherId === activeTeacherId)
          .map((tc) => tc.courseId)
      ),
    [db.teacherCourses, activeTeacherId]
  );

  const reviewableAttempts = useMemo(
    () =>
      db.attempts
        .filter(
          (a) =>
            assignedCourseIds.has(a.courseId) &&
            a.answers.some((ans) => ans.awardedMarks === undefined)
        )
        .concat(
          db.attempts.filter(
            (a) =>
              assignedCourseIds.has(a.courseId) &&
              a.gradingStatus === 'teacher_graded' &&
              a.answers.length > 0
          )
        ),
    [db.attempts, assignedCourseIds]
  );

  const [marksMap, setMarksMap] = useState<Record<string, number>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">
          Submission &amp; Long-Answer Grading
        </h1>
        <p className="text-sm text-muted mt-1">
          Objective questions auto-grade immediately; long-answer responses require direct teacher evaluation before entering primary understanding and leaderboards.
        </p>
      </div>

      {reviewableAttempts.length === 0 ? (
        <div className="glass-panel p-10 text-center space-y-2">
          <ClipboardCheck className="w-8 h-8 text-emerald-600 mx-auto" />
          <p className="text-base font-bold text-ink">
            All subjective submissions are graded!
          </p>
          <p className="text-xs text-muted">
            Take the live Computer Networking exam as a Student (which includes a Long Answer question) to generate a new submission here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {reviewableAttempts.map((att) => {
            const student = db.profiles.find((p) => p.id === att.studentId);
            const exam = db.exams.find((e) => e.id === att.examId);
            const course = db.courses.find((c) => c.id === att.courseId);

            return (
              <div key={att.id} className="glass-panel p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-borderSubtle">
                  <div>
                    <span className="text-xs font-bold text-blue-600 dark:text-brand-400">
                      {course?.code} • {exam?.title}
                    </span>
                    <h2 className="text-base font-bold text-ink mt-0.5">
                      Student: {student?.fullName} ({att.attemptType})
                    </h2>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
                      att.gradingStatus === 'pending_teacher_review'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {att.gradingStatus === 'pending_teacher_review' ? (
                      <>
                        <Clock className="w-3.5 h-3.5" /> Pending Teacher Review
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Graded (
                        {att.earnedMarks}/{att.availableMarks})
                      </>
                    )}
                  </span>
                </div>

                {att.answers.map((ans) => {
                  const question = db.questions.find(
                    (q) => q.id === ans.questionId
                  );
                  if (!question || question.type !== 'long') return null;

                  const key = `${att.id}-${question.id}`;
                  const currentMarks =
                    marksMap[key] ?? ans.awardedMarks ?? Math.ceil(question.marks * 0.8);
                  const currentFeedback =
                    feedbackMap[key] ?? ans.teacherFeedback ?? '';

                  return (
                    <div
                      key={question.id}
                      className="rounded-xl bg-elevated/80 border border-borderSubtle p-4 space-y-3"
                    >
                      <p className="text-sm font-bold text-ink">
                        Prompt ({question.marks} Marks): {question.prompt}
                      </p>
                      <div className="rounded-xl bg-white/90 dark:bg-surface p-3 border border-borderSubtle text-xs text-ink whitespace-pre-wrap">
                        {ans.textAnswer || '(No response submitted)'}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <label className="text-xs font-semibold text-muted flex items-center gap-2">
                          <span>Awarded Marks (0–{question.marks}):</span>
                          <input
                            type="number"
                            min={0}
                            max={question.marks}
                            value={currentMarks}
                            onChange={(e) =>
                              setMarksMap((p) => ({
                                ...p,
                                [key]: Number(e.target.value),
                              }))
                            }
                            className="w-20 px-2.5 py-1.5 rounded-lg bg-white dark:bg-surface border border-borderSubtle text-ink font-bold"
                          />
                        </label>

                        <input
                          type="text"
                          value={currentFeedback}
                          onChange={(e) =>
                            setFeedbackMap((p) => ({
                              ...p,
                              [key]: e.target.value,
                            }))
                          }
                          placeholder="Optional teacher rubric feedback..."
                          className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-white dark:bg-surface border border-borderSubtle text-xs text-ink"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            gradeLongAnswer(
                              att.id,
                              question.id,
                              Math.min(question.marks, Math.max(0, currentMarks)),
                              currentFeedback
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold fluid-interactive"
                        >
                          Save Grade
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};