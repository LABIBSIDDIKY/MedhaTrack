import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search by name...',
  ariaLabel = 'Search by name',
  className = '',
}) => (
  <div className={`relative ${className}`}>
    <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-elevated/90 border border-borderSubtle text-sm text-ink placeholder:text-muted focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 fluid-interactive"
    />
    {value && (
      <button
        type="button"
        aria-label="Clear search"
        onClick={() => onChange('')}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted hover:text-ink hover:bg-borderSubtle/50 fluid-interactive"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
);