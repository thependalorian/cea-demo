import React from 'react';
import { cn } from '@/lib/utils';

// Component: IOSCard
// Purpose: Frosted glass card with iOS-inspired styling (rounded corners, subtle border, blur)
// Location: src/components/ui/ios-card.tsx

type IOSCardProps = React.HTMLAttributes<HTMLDivElement> & {
  inset?: boolean;
};

const IOSCard = React.forwardRef<HTMLDivElement, IOSCardProps>(
  ({ className, inset = false, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl border border-base-300/70 bg-base-100 shadow-sm',
        'supports-[backdrop-filter]:backdrop-blur-sm',
        inset ? 'p-4' : 'p-6',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);

IOSCard.displayName = 'IOSCard';

type IOSCardHeaderProps = React.HTMLAttributes<HTMLDivElement>;

const IOSCardHeader = React.forwardRef<HTMLDivElement, IOSCardHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn('mb-2', className)} {...props}>
      {children}
    </div>
  )
);

IOSCardHeader.displayName = 'IOSCardHeader';

type IOSCardTitleProps = React.HTMLAttributes<HTMLHeadingElement>;

const IOSCardTitle = React.forwardRef<HTMLHeadingElement, IOSCardTitleProps>(
  ({ className, children, ...props }, ref) => (
    <h3 ref={ref} className={cn('text-lg font-semibold tracking-tight', className)} {...props}>
      {children}
    </h3>
  )
);

IOSCardTitle.displayName = 'IOSCardTitle';

type IOSCardDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

const IOSCardDescription = React.forwardRef<HTMLParagraphElement, IOSCardDescriptionProps>(
  ({ className, children, ...props }, ref) => (
    <p ref={ref} className={cn('text-sm text-base-content/60', className)} {...props}>
      {children}
    </p>
  )
);

IOSCardDescription.displayName = 'IOSCardDescription';

type IOSCardContentProps = React.HTMLAttributes<HTMLDivElement>;

const IOSCardContent = React.forwardRef<HTMLDivElement, IOSCardContentProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn('mt-2', className)} {...props}>
      {children}
    </div>
  )
);

IOSCardContent.displayName = 'IOSCardContent';

export { IOSCard, IOSCardHeader, IOSCardTitle, IOSCardDescription, IOSCardContent };


