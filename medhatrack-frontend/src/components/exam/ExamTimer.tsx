import React, { useEffect, useRef } from 'react';
import { Clock, RotateCcw } from 'lucide-react';

interface ExamTimerProps {
  remainingSeconds: number;
  setRemainingSeconds: React.Dispatch<React.SetStateAction<number>>;
  onTimeout: () => void;
  isRetake?: boolean;
}

export function formatSecondsClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ExamTimer: React.FC<ExamTimerProps> = ({
  remainingSeconds,
  setRemainingSeconds,
  onTimeout,
  isRetake = false,
}) => {
  const timeoutTriggeredRef = useRef(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!timeoutTriggeredRef.current) {
            timeoutTriggeredRef.current = true;
            onTimeout();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [setRemainingSeconds, onTimeout]);

  const isLow = remainingSeconds <= 120;

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold ${
        isLow
          ? 'bg-rose-500/12 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300'
          : 'bg-white/80 dark:bg-elevated border-borderSubtle text-ink'
      }`}
    >
      <Clock className={`w-4 h-4 ${isLow ? 'text-rose-600' : 'text-blue-600 dark:text-brand-400'}`} />
      <span>Time Left:</span>
      <span className="font-mono font-bold tracking-wider">
        {formatSecondsClock(remainingSeconds)}
      </span>
      {isRetake && (
        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-500/30">
          <RotateCcw className="w-3 h-3" /> Shorter Retake Timer
        </span>
      )}
    </div>
  );
};