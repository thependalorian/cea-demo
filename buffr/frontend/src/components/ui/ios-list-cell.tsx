import React from 'react';
import { cn } from '@/lib/utils';

// Component: IOSListCell
// Purpose: iOS settings-style list cell with optional detail and trailing content
// Location: src/components/ui/ios-list-cell.tsx

type IOSListCellProps = React.HTMLAttributes<HTMLDivElement> & {
  title: string;
  detail?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  clickable?: boolean;
};

export const IOSListCell: React.FC<IOSListCellProps> = ({
  title,
  detail,
  leading,
  trailing,
  clickable = false,
  className,
  ...props
}) => (
  <div
    className={cn(
      'flex items-center gap-3 px-4 py-3 bg-base-100 text-base-content',
      'border-b border-base-300/60 last:border-b-0',
      clickable && 'cursor-pointer active:bg-base-200',
      className
    )}
    {...props}
  >
    {leading && <div className="[&>svg]:h-5 [&>svg]:w-5 text-base-content/70">{leading}</div>}
    <div className="flex-1">
      <div className="text-sm font-medium">{title}</div>
      {detail && <div className="text-xs text-base-content/60">{detail}</div>}
    </div>
    {trailing && <div className="ml-2">{trailing}</div>}
  </div>
);

export default IOSListCell;


