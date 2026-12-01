import React from 'react';
import { AlertTriangle, CheckCircle2, Flag, HelpCircle } from 'lucide-react';
import { Modal } from '../common/Modal';

interface SubmitConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirmSubmit: () => void;
  totalQuestions: number;
  answeredCount: number;
  unansweredIndices: number[];
  flaggedIndices: number[];
  onJumpToQuestion: (index: number) => void;
}

export const SubmitConfirmationModal: React.FC<SubmitConfirmationModalProps> = ({
  open,
  onClose,
  onConfirmSubmit,
  totalQuestions,
  answeredCount,
  unansweredIndices,
  flaggedIndices,
  onJumpToQuestion,
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Confirm Exam Submission"
      subtitle="Review your answered, unanswered, and flagged questions before final submission."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 p-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
            <p className="text-lg font-extrabold text-ink">
              {answeredCount}/{totalQuestions}
            </p>
            <p className="text-[11px] text-muted">Answered</p>
          </div>
          <div className="rounded-xl bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3">
            <HelpCircle className="w-4 h-4 text-amber-600 mx-auto mb-1" />
            <p className="text-lg font-extrabold text-ink">
              {unansweredIndices.length}
            </p>
            <p className="text-[11px] text-muted">Unanswered</p>
          </div>
          <div className="rounded-xl bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 p-3">
            <Flag className="w-4 h-4 text-rose-600 mx-auto mb-1" />
            <p className="text-lg font-extrabold text-ink">
              {flaggedIndices.length}
            </p>
            <p className="text-[11px] text-muted">Flagged</p>
          </div>
        </div>

        {unansweredIndices.length > 0 && (
          <div className="rounded-xl bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3 space-y-2 text-xs">
            <p className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Unanswered Questions (click to jump):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {unansweredIndices.map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToQuestion(idx);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-elevated border border-amber-300 dark:border-amber-500/30 font-bold text-ink hover:border-blue-500 fluid-interactive"
                >
                  Q{idx + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        {flaggedIndices.length > 0 && (
          <div className="rounded-xl bg-rose-50/90 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 p-3 space-y-2 text-xs">
            <p className="font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5" />
              Flagged for Review Later (click to jump):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {flaggedIndices.map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToQuestion(idx);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-elevated border border-rose-300 dark:border-rose-500/30 font-bold text-ink hover:border-blue-500 fluid-interactive"
                >
                  Q{idx + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-elevated hover:bg-borderSubtle/60 border border-borderSubtle text-xs sm:text-sm font-semibold text-ink fluid-interactive"
          >
            Continue Reviewing
          </button>
          <button
            type="button"
            onClick={onConfirmSubmit}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold fluid-interactive"
          >
            Submit Final Answers
          </button>
        </div>
      </div>
    </Modal>
  );
};