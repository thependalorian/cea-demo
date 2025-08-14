import React from 'react';
import { cn } from '@/lib/utils';

// Component: BuffrSegmented
// Purpose: Segmented control styled for Buffr/iOS
// Location: src/components/ui/buffr-segmented.tsx

type Option = { label: string; value: string };

type BuffrSegmentedProps = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export const BuffrSegmented: React.FC<BuffrSegmentedProps> = ({ options, value, onChange, className }) => (
  <div className={cn('inline-flex items-center rounded-xl p-1 bg-base-200', className)} role="tablist">
    {options.map((opt) => {
      const active = opt.value === value;
      return (
        <button
          key={opt.value}
          role="tab"
          aria-selected={active}
          onClick={() => onChange(opt.value)}
          className={cn(
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
            active ? 'bg-base-100 shadow text-base-content' : 'text-base-content/70 hover:text-base-content'
          )}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
);


