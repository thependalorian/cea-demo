import React from 'react';
import { cn } from '@/lib/utils';

// Component: IOSSegmented
// Purpose: iOS-like segmented control using Tailwind/Daisy tokens
// Location: src/components/ui/ios-segmented.tsx

type Option = { label: string; value: string };

type IOSSegmentedProps = {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export const IOSSegmented: React.FC<IOSSegmentedProps> = ({ options, value, onChange, className }) => (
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


