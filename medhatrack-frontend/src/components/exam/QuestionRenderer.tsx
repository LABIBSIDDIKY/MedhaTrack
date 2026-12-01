import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Question } from '../../types/medhatrack';
import { DraftAnswerState } from '../../utils/examGrading';

interface QuestionRendererProps {
  question: Question;
  questionNumber: number;
  draft?: DraftAnswerState;
  onChangeDraft: (patch: Partial<DraftAnswerState>) => void;
}

const TYPE_BADGE: Record<Question['type'], string> = {
  mcq: 'Multiple Choice (MCQ)',
  tf: 'True / False',
  short: 'Short Answer',
  long: 'Long Answer (Teacher Graded)',
};

export const QuestionRenderer: React.FC<QuestionRendererProps> = ({
  question,
  questionNumber,
  draft,
  onChangeDraft,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-500/12 text-blue-700 dark:text-brand-300 border border-blue-200 dark:border-brand-500/25">
            Q{questionNumber}
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-elevated border border-borderSubtle text-muted">
            {TYPE_BADGE[question.type]}
          </span>
        </div>
        <span className="text-xs font-bold text-ink bg-elevated border border-borderSubtle px-3 py-1 rounded-full">
          {question.marks} Mark{question.marks === 1 ? '' : 's'}
        </span>
      </div>

      <h2 className="text-base sm:text-lg font-bold text-ink leading-relaxed">
        {question.prompt}
      </h2>

      {/* MCQ Options */}
      {question.type === 'mcq' && question.options && (
        <div className="space-y-2.5">
          {question.options.map((opt) => {
            const selected = draft?.selectedOptionId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeDraft({ selectedOptionId: opt.id, wasSkipped: false })
                }
                className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center justify-between gap-3 fluid-interactive ${
                  selected
                    ? 'bg-emerald-500/12 border-emerald-500 text-ink font-semibold'
                    : 'bg-white/75 dark:bg-elevated/80 border-borderSubtle hover:border-blue-400 text-ink'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-emerald-600 text-white'
                        : 'bg-elevated border border-borderSubtle text-muted'
                    }`}
                  >
                    {opt.label}
                  </span>
                  <span className="text-sm">{opt.text}</span>
                </div>
                {selected && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* True / False Options */}
      {question.type === 'tf' && (
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { label: 'True', val: true },
            { label: 'False', val: false },
          ].map((choice) => {
            const selected = draft?.booleanAnswer === choice.val;
            return (
              <button
                key={choice.label}
                type="button"
                onClick={() =>
                  onChangeDraft({ booleanAnswer: choice.val, wasSkipped: false })
                }
                className={`px-4 py-4 rounded-xl border text-sm font-bold flex items-center justify-between fluid-interactive ${
                  selected
                    ? 'bg-emerald-500/12 border-emerald-500 text-emerald-800 dark:text-emerald-300'
                    : 'bg-white/75 dark:bg-elevated/80 border-borderSubtle hover:border-blue-400 text-ink'
                }`}
              >
                <span>{choice.label}</span>
                {selected && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Short Answer Input */}
      {question.type === 'short' && (
        <div className="space-y-2">
          <input
            type="text"
            value={draft?.textAnswer ?? ''}
            onChange={(e) =>
              onChangeDraft({ textAnswer: e.target.value, wasSkipped: false })
            }
            placeholder="Type your concise answer..."
            className="w-full px-4 py-3 rounded-xl bg-white/90 dark:bg-elevated border border-borderSubtle text-sm text-ink placeholder:text-muted focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 fluid-interactive"
          />
          <p className="text-[11px] text-muted">
            Auto-checked against teacher accepted-answer rules upon submission.
          </p>
        </div>
      )}

      {/* Long Answer Input */}
      {question.type === 'long' && (
        <div className="space-y-2">
          <textarea
            rows={6}
            value={draft?.textAnswer ?? ''}
            onChange={(e) =>
              onChangeDraft({ textAnswer: e.target.value, wasSkipped: false })
            }
            placeholder="Write a structured explanation..."
            className="w-full px-4 py-3 rounded-xl bg-white/90 dark:bg-elevated border border-borderSubtle text-sm text-ink placeholder:text-muted focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 resize-y fluid-interactive"
          />
          <p className="text-[11px] text-muted">
            Long-answer responses are reviewed and graded directly by your teacher (never graded exclusively by AI).
          </p>
        </div>
      )}
    </div>
  );
};