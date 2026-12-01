import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  Plus,
  Trash2,
} from 'lucide-react';
import { usePrototypeStore } from '../../context/PrototypeStore';
import { Question, QuestionType } from '../../types/medhatrack';

interface DraftQuestionForm {
  tempId: string;
  type: QuestionType;
  prompt: string;
  marks: number;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOptionLabel: 'A' | 'B' | 'C' | 'D';
  correctBoolean: boolean;
  acceptedShortText: string;
  explanation: string;
}

export const TeacherExamCreatorPage: React.FC = () => {
  const navigate = useNavigate();
  const { db, activeTeacherId, createExamWithQuestions } = usePrototypeStore();

  const assignedCourses = useMemo(() => {
    const ids = new Set(
      db.teacherCourses
        .filter((tc) => tc.teacherId === activeTeacherId)
        .map((tc) => tc.courseId)
    );
    return db.courses.filter((c) => ids.has(c.id));
  }, [db.teacherCourses, db.courses, activeTeacherId]);

  const [courseId, setCourseId] = useState(assignedCourses[0]?.id ?? '');
  const [lectureId, setLectureId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [retakeAllowed, setRetakeAllowed] = useState(true);
  const [retakeDurationMinutes, setRetakeDurationMinutes] = useState(15);
  const [passingScorePercent, setPassingScorePercent] = useState(60);
  const [discloseAnswers, setDiscloseAnswers] = useState(true);
  const [discloseExplanations, setDiscloseExplanations] = useState(true);

  const [questions, setQuestions] = useState<DraftQuestionForm[]>([
    {
      tempId: 'q-init-1',
      type: 'mcq',
      prompt: '',
      marks: 3,
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctOptionLabel: 'A',
      correctBoolean: true,
      acceptedShortText: '',
      explanation: '',
    },
  ]);
  const [error, setError] = useState<string | null>(null);

  const courseLectures = db.lectures.filter((l) => l.courseId === courseId);
  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);

  const addQuestionRow = (type: QuestionType) => {
    setQuestions((prev) => [
      ...prev,
      {
        tempId: `q-${Date.now()}-${prev.length}`,
        type,
        prompt: '',
        marks: type === 'long' ? 6 : type === 'short' ? 4 : 2,
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctOptionLabel: 'A',
        correctBoolean: true,
        acceptedShortText: '',
        explanation: '',
      },
    ]);
  };

  const updateQuestion = (
    tempId: string,
    patch: Partial<DraftQuestionForm>
  ) => {
    setQuestions((prev) =>
      prev.map((q) => (q.tempId === tempId ? { ...q, ...patch } : q))
    );
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!courseId || !title.trim()) {
      setError('Please select an assigned course and enter an exam title.');
      return;
    }
    if (retakeAllowed && retakeDurationMinutes >= durationMinutes) {
      setError(
        'Retake duration must be strictly shorter than the original exam duration.'
      );
      return;
    }
    if (questions.some((q) => !q.prompt.trim())) {
      setError('Every question must include a prompt.');
      return;
    }

    const examId = `ex-${Date.now()}`;
    const builtQuestions: Question[] = questions.map((q, idx) => {
      const qId = `${examId}-q-${idx + 1}`;
      if (q.type === 'mcq') {
        const opts = [
          { id: `${qId}-a`, label: 'A', text: q.optionA.trim() || 'Option A' },
          { id: `${qId}-b`, label: 'B', text: q.optionB.trim() || 'Option B' },
          { id: `${qId}-c`, label: 'C', text: q.optionC.trim() || 'Option C' },
          { id: `${qId}-d`, label: 'D', text: q.optionD.trim() || 'Option D' },
        ];
        const correctOpt =
          opts.find((o) => o.label === q.correctOptionLabel)?.id ?? opts[0].id;
        return {
          id: qId,
          examId,
          order: idx + 1,
          type: 'mcq',
          prompt: q.prompt.trim(),
          marks: Number(q.marks) || 2,
          options: opts,
          correctOptionId: correctOpt,
          explanation: q.explanation.trim() || 'Reviewed in class notes.',
        };
      }
      if (q.type === 'tf') {
        return {
          id: qId,
          examId,
          order: idx + 1,
          type: 'tf',
          prompt: q.prompt.trim(),
          marks: Number(q.marks) || 2,
          correctBoolean: q.correctBoolean,
          explanation: q.explanation.trim() || 'True/False concept verification.',
        };
      }
      if (q.type === 'short') {
        const accepted = q.acceptedShortText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        return {
          id: qId,
          examId,
          order: idx + 1,
          type: 'short',
          prompt: q.prompt.trim(),
          marks: Number(q.marks) || 4,
          acceptedShortAnswers: accepted,
          requiresTeacherReview: accepted.length === 0,
          explanation: q.explanation.trim() || 'Short-answer key.',
        };
      }
      return {
        id: qId,
        examId,
        order: idx + 1,
        type: 'long',
        prompt: q.prompt.trim(),
        marks: Number(q.marks) || 6,
        requiresTeacherReview: true,
        explanation: q.explanation.trim() || 'Graded manually by instructor.',
      };
    });

    createExamWithQuestions(
      {
        id: examId,
        courseId,
        lectureId: lectureId || undefined,
        title: title.trim(),
        description:
          description.trim() || 'Teacher-authored subject assessment.',
        totalMarks,
        durationMinutes,
        retakeAllowed,
        retakeDurationMinutes: retakeAllowed ? retakeDurationMinutes : undefined,
        passingScorePercent,
        availableFrom: new Date().toISOString(),
        availableUntil: '2026-12-20T23:59:00Z',
        discloseAnswersAfterSubmit: discloseAnswers,
        discloseExplanationsAfterSubmit: discloseExplanations,
        createdByTeacherId: activeTeacherId,
      },
      builtQuestions
    );

    navigate('/teacher/subjects');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            Teacher Exam &amp; Quiz Creator
          </h1>
          <p className="text-sm text-muted mt-1">
            Teacher-only authoring for MCQ, True/False, Short Answer, and Long Answer assessments.
          </p>
        </div>

        <Link
          to="/teacher/grading"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-elevated hover:bg-borderSubtle/60 border border-borderSubtle text-xs sm:text-sm font-semibold text-ink fluid-interactive"
        >
          <ClipboardCheck className="w-4 h-4 text-emerald-600" />
          <span>Open Grading Queue</span>
        </Link>
      </div>

      <form onSubmit={handlePublish} className="space-y-6">
        {/* Exam Configuration */}
        <div className="glass-panel p-6 space-y-4">
          <h2 className="text-base font-bold text-ink">Exam Configuration</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Assigned Course *</span>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              >
                {assignedCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title} ({c.section})
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">
                Linked Lecture (Optional)
              </span>
              <select
                value={lectureId}
                onChange={(e) => setLectureId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              >
                <option value="">Course-Wide Assessment</option>
                {courseLectures.map((l) => (
                  <option key={l.id} value={l.id}>
                    Lecture #{l.lectureNumber}: {l.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 md:col-span-2">
              <span className="text-xs font-medium text-muted">Exam Title *</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Midterm Quiz — Network Routing & Security"
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>

            <label className="block space-y-1 md:col-span-2">
              <span className="text-xs font-medium text-muted">Instructions / Description</span>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief instructions for enrolled students..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">
                Original Duration (Minutes)
              </span>
              <input
                type="number"
                min={5}
                max={180}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">
                Optional Passing Score (%)
              </span>
              <input
                type="number"
                min={0}
                max={100}
                value={passingScorePercent}
                onChange={(e) => setPassingScorePercent(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />
            </label>
          </div>

          {/* Retake & Disclosure Controls */}
          <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-borderSubtle text-xs">
            <label className="inline-flex items-center gap-2 font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={retakeAllowed}
                onChange={(e) => setRetakeAllowed(e.target.checked)}
                className="rounded"
              />
              <span>Allow Retake (Separate Improved Score)</span>
            </label>

            {retakeAllowed && (
              <label className="inline-flex items-center gap-2 text-muted">
                <span>Retake Timer (must be &lt; {durationMinutes}m):</span>
                <input
                  type="number"
                  min={2}
                  max={Math.max(2, durationMinutes - 1)}
                  value={retakeDurationMinutes}
                  onChange={(e) =>
                    setRetakeDurationMinutes(Number(e.target.value))
                  }
                  className="w-20 px-2.5 py-1 rounded-lg bg-elevated border border-borderSubtle text-ink font-semibold"
                />
                <span>min</span>
              </label>
            )}

            <label className="inline-flex items-center gap-2 font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={discloseAnswers}
                onChange={(e) => setDiscloseAnswers(e.target.checked)}
              />
              <span>Disclose Answer Key After Submit</span>
            </label>

            <label className="inline-flex items-center gap-2 font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={discloseExplanations}
                onChange={(e) => setDiscloseExplanations(e.target.checked)}
              />
              <span>Show Explanations</span>
            </label>
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-ink">
              Questions ({questions.length}) • Total Marks: {totalMarks}
            </h2>
            <div className="flex flex-wrap gap-2">
              {(['mcq', 'tf', 'short', 'long'] as QuestionType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => addQuestionRow(t)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-elevated hover:bg-blue-600 hover:text-white border border-borderSubtle text-xs font-semibold text-ink uppercase fluid-interactive"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t}</span>
                </button>
              ))}
            </div>
          </div>

          {questions.map((q, idx) => (
            <div key={q.tempId} className="glass-panel p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-blue-600 dark:text-brand-400">
                  Question #{idx + 1} • {q.type}
                </span>
                <div className="flex items-center gap-3">
                  <label className="text-xs text-muted flex items-center gap-1.5">
                    <span>Marks:</span>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={q.marks}
                      onChange={(e) =>
                        updateQuestion(q.tempId, {
                          marks: Number(e.target.value),
                        })
                      }
                      className="w-16 px-2 py-1 rounded-lg bg-elevated border border-borderSubtle text-ink font-bold"
                    />
                  </label>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setQuestions((prev) =>
                          prev.filter((item) => item.tempId !== q.tempId)
                        )
                      }
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/12"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <input
                type="text"
                value={q.prompt}
                onChange={(e) =>
                  updateQuestion(q.tempId, { prompt: e.target.value })
                }
                placeholder="Enter question prompt..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-borderSubtle text-sm text-ink"
              />

              {q.type === 'mcq' && (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {(['A', 'B', 'C', 'D'] as const).map((lbl) => {
                    const fieldKey = `option${lbl}` as
                      | 'optionA'
                      | 'optionB'
                      | 'optionC'
                      | 'optionD';
                    return (
                      <div key={lbl} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${q.tempId}`}
                          checked={q.correctOptionLabel === lbl}
                          onChange={() =>
                            updateQuestion(q.tempId, {
                              correctOptionLabel: lbl,
                            })
                          }
                        />
                        <input
                          type="text"
                          value={q[fieldKey]}
                          onChange={(e) =>
                            updateQuestion(q.tempId, {
                              [fieldKey]: e.target.value,
                            })
                          }
                          placeholder={`Option ${lbl}`}
                          className="flex-1 px-3 py-2 rounded-xl bg-elevated border border-borderSubtle text-xs text-ink"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {q.type === 'tf' && (
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-muted">Correct Answer:</span>
                  {[true, false].map((val) => (
                    <label key={String(val)} className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <input
                        type="radio"
                        name={`tf-${q.tempId}`}
                        checked={q.correctBoolean === val}
                        onChange={() =>
                          updateQuestion(q.tempId, { correctBoolean: val })
                        }
                      />
                      <span>{val ? 'True' : 'False'}</span>
                    </label>
                  ))}
                </div>
              )}

              {q.type === 'short' && (
                <input
                  type="text"
                  value={q.acceptedShortText}
                  onChange={(e) =>
                    updateQuestion(q.tempId, {
                      acceptedShortText: e.target.value,
                    })
                  }
                  placeholder="Comma-separated accepted answers (leave blank for manual teacher grading)"
                  className="w-full px-3.5 py-2 rounded-xl bg-elevated border border-borderSubtle text-xs text-ink"
                />
              )}

              <input
                type="text"
                value={q.explanation}
                onChange={(e) =>
                  updateQuestion(q.tempId, { explanation: e.target.value })
                }
                placeholder="Post-submission explanation for students..."
                className="w-full px-3.5 py-2 rounded-xl bg-elevated border border-borderSubtle text-xs text-ink"
              />
            </div>
          ))}
        </div>

        {error && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-sm fluid-interactive"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Publish Exam to Course</span>
          <CheckCircle2 className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};