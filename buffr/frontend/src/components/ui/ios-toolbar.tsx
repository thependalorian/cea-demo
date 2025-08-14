import React from 'react';
import { cn } from '@/lib/utils';

// Component: IOSToolbar
// Purpose: Top glass toolbar with large title slot and actions area
// Location: src/components/ui/ios-toolbar.tsx

type IOSToolbarProps = React.HTMLAttributes<HTMLDivElement> & {
  title?: string;
  actions?: React.ReactNode;
};

export const IOSToolbar: React.FC<IOSToolbarProps> = ({ title, actions, className, children }) => (
  <div
    className={cn(
      'sticky top-0 z-40 w-full',
      'border-b border-base-300/50 bg-base-100/70 backdrop-blur-md supports-[backdrop-filter]:bg-base-100/60',
      className
    )}
  >
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          {title ? (
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-base-content">{title}</h1>
          ) : (
            children
          )}
        </div>
        <div className="flex items-center gap-2">{actions}</div>
      </div>
    </div>
  </div>
);


