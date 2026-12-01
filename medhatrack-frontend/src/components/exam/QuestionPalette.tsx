import React from 'react';
import { Flag } from 'lucide-react';
import { Question } from '../../types/medhatrack';
import { DraftAnswerState, isQuestionAnswered } from '../../utils/examGrading';

interface QuestionPaletteProps {
  questions: Question[];
  currentIndex: number;
  drafts: Record<string, DraftAnswerState>;
  onSelectIndex: (index: number) => void;
}

export const QuestionPalette: React.FC<QuestionPaletteProps> = ({
  questions,
  currentIndex,
  drafts,
  onSelectIndex,
}) => {
  return (
    <div className="glass-panel p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">Question Navigation</h3>
        <span className="text-xs font-medium text-muted">
          {currentIndex + 1} of {questions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 rounded-full bg-elevated overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-transform duration-card origin-left"
          style={{
            transform: `scaleX(${
              questions.length > 0 ? (currentIndex + 1) / questions.length : 0
            })`,
          }}
        />
      </div>

      {/* 4-State Grid: Current, Answered, Skipped, Flagged/Review Later */}
      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, idx) => {
          const draft = drafts[q.id];
          const answered = isQuestionAnswered(q, draft);
          const flagged = Boolean(draft?.flaggedForReview);
          const skipped = Boolean(draft?.wasSkipped && !answered);
          const isCurrent = idx === currentIndex;

          let btnStyle =
            'bg-elevated/90 border-borderSubtle text-muted hover:text-ink';
          if (answered) {
            btnStyle =
              'bg-emerald-500/15 border-emerald-400/70 text-emerald-700 dark:text-emerald-300';
          } else if (skipped) {
            btnStyle =
              'bg-amber-500/15 border-amber-400/70 text-amber-700 dark:text-amber-300';
          }
          if (isCurrent) {
            btnStyle =
              'bg-blue-600 border-blue-600 text-white shadow-glow';
          }

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              aria-label={`Question ${idx + 1}${flagged ? ' (Flagged for review)' : ''}`}
              className={`relative h-10 rounded-xl border text-xs font-bold flex items-center justify-center fluid-interactive ${btnStyle}`}
            >
              <span>{idx + 1}</span>
              {flagged && (
                <Flag className="w-2.5 h-2.5 text-rose-500 fill-rose-500 absolute top-1 right-1" />
              )}
            </button>
          );
        })}
      </div>

      {/* 4-State Legend */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-borderSubtle text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
          Current
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          Answered
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          Skipped
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Flag className="w-3 h-3 text-rose-500 fill-rose-500" />
          Review Later
        </span>
      </div>
    </div>
  );
};