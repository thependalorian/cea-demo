import React from 'react';
import { cn } from '@/lib/utils';

// Component: BuffrFrame
// Purpose: Brand frame/brackets around content using Spring Green corners
// Location: src/components/ui/buffr-frame.tsx

type BuffrFrameProps = React.HTMLAttributes<HTMLDivElement> & {
  thickness?: number; // px
};

export const BuffrFrame: React.FC<BuffrFrameProps> = ({ className, children, thickness = 3, ...props }) => (
  <div className={cn('relative', className)} {...props}>
    {/* Top-left */}
    <span
      className="absolute left-0 top-0 bg-[hsl(var(--spring-green))]"
      style={{ width: '40px', height: `${thickness}px` }}
    />
    <span
      className="absolute left-0 top-0 bg-[hsl(var(--spring-green))]"
      style={{ width: `${thickness}px`, height: '40px' }}
    />
    {/* Top-right */}
    <span
      className="absolute right-0 top-0 bg-[hsl(var(--spring-green))]"
      style={{ width: '40px', height: `${thickness}px` }}
    />
    <span
      className="absolute right-0 top-0 bg-[hsl(var(--spring-green))]"
      style={{ width: `${thickness}px`, height: '40px' }}
    />
    {/* Bottom-left */}
    <span
      className="absolute left-0 bottom-0 bg-[hsl(var(--spring-green))]"
      style={{ width: '40px', height: `${thickness}px` }}
    />
    <span
      className="absolute left-0 bottom-0 bg-[hsl(var(--spring-green))]"
      style={{ width: `${thickness}px`, height: '40px' }}
    />
    {/* Bottom-right */}
    <span
      className="absolute right-0 bottom-0 bg-[hsl(var(--spring-green))]"
      style={{ width: '40px', height: `${thickness}px` }}
    />
    <span
      className="absolute right-0 bottom-0 bg-[hsl(var(--spring-green))]"
      style={{ width: `${thickness}px`, height: '40px' }}
    />
    <div className="relative">{children}</div>
  </div>
);

export default BuffrFrame;


