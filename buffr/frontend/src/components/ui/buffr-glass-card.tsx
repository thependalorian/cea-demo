import React from 'react';
import { cn } from '@/lib/utils';

// Component: BuffrGlassCard
// Purpose: Frosted glass card with Buffr styling (rounded corners, subtle border, blur)
// Location: src/components/ui/buffr-glass-card.tsx

type BuffrGlassCardProps = React.HTMLAttributes<HTMLDivElement> & {
  inset?: boolean;
};

const BuffrGlassCard = React.forwardRef<HTMLDivElement, BuffrGlassCardProps>(
  ({ className, inset = false, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl border border-base-300/50 bg-base-100/70 shadow-lg shadow-base-300/20',
        'backdrop-blur-md supports-[backdrop-filter]:bg-base-100/60',
        inset ? 'p-4' : 'p-6',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);

BuffrGlassCard.displayName = 'BuffrGlassCard';

type BuffrGlassCardHeaderProps = React.HTMLAttributes<HTMLDivElement>;

const BuffrGlassCardHeader = React.forwardRef<HTMLDivElement, BuffrGlassCardHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn('mb-2', className)} {...props}>
      {children}
    </div>
  )
);

BuffrGlassCardHeader.displayName = 'BuffrGlassCardHeader';

type BuffrGlassCardTitleProps = React.HTMLAttributes<HTMLHeadingElement>;

const BuffrGlassCardTitle = React.forwardRef<HTMLHeadingElement, BuffrGlassCardTitleProps>(
  ({ className, children, ...props }, ref) => (
    <h3 ref={ref} className={cn('text-lg font-semibold tracking-tight', className)} {...props}>
      {children}
    </h3>
  )
);

BuffrGlassCardTitle.displayName = 'BuffrGlassCardTitle';

type BuffrGlassCardDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

const BuffrGlassCardDescription = React.forwardRef<HTMLParagraphElement, BuffrGlassCardDescriptionProps>(
  ({ className, children, ...props }, ref) => (
    <p ref={ref} className={cn('text-sm text-base-content/60', className)} {...props}>
      {children}
    </p>
  )
);

BuffrGlassCardDescription.displayName = 'BuffrGlassCardDescription';

type BuffrGlassCardContentProps = React.HTMLAttributes<HTMLDivElement>;

const BuffrGlassCardContent = React.forwardRef<HTMLDivElement, BuffrGlassCardContentProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn('mt-2', className)} {...props}>
      {children}
    </div>
  )
);

BuffrGlassCardContent.displayName = 'BuffrGlassCardContent';

export { BuffrGlassCard, BuffrGlassCardHeader, BuffrGlassCardTitle, BuffrGlassCardDescription, BuffrGlassCardContent };


