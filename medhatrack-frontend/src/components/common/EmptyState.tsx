import React from 'react';
import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => (
  <div className="glass-panel p-8 sm:p-10 text-center flex flex-col items-center justify-center space-y-3">
    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-brand-400 flex items-center justify-center">
      {icon ?? <FolderOpen className="w-6 h-6" />}
    </div>
    <h3 className="text-base font-bold text-ink">{title}</h3>
    <p className="text-xs sm:text-sm text-muted max-w-md leading-relaxed">
      {description}
    </p>
    {action && <div className="pt-2">{action}</div>}
  </div>
);