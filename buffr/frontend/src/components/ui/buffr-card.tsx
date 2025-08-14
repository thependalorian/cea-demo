import React from 'react';
import { cn } from '@/lib/utils';

interface BuffrCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'financial' | 'loan-calculator' | 'kyc-upload';
  children: React.ReactNode;
}

const BuffrCard = React.forwardRef<HTMLDivElement, BuffrCardProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const baseClasses = "rounded-xl border shadow-sm transition-all duration-200";
    
    const variants = {
      default: "buffr-card",
      financial: "financial-card",
      'loan-calculator': "loan-calculator",
      'kyc-upload': "kyc-upload"
    };
    
    return (
      <div
        className={cn(
          baseClasses,
          variants[variant],
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </div>
    );
  }
);

BuffrCard.displayName = 'BuffrCard';

// Card Header Component
interface BuffrCardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const BuffrCardHeader = React.forwardRef<HTMLDivElement, BuffrCardHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div
      className={cn("flex flex-col space-y-1.5 p-6 pb-0", className)}
      ref={ref}
      {...props}
    >
      {children}
    </div>
  )
);

BuffrCardHeader.displayName = 'BuffrCardHeader';

// Card Title Component
interface BuffrCardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
}

const BuffrCardTitle = React.forwardRef<HTMLHeadingElement, BuffrCardTitleProps>(
  ({ className, children, ...props }, ref) => (
    <h3
      className={cn("text-2xl font-semibold leading-none tracking-tight", className)}
      ref={ref}
      {...props}
    >
      {children}
    </h3>
  )
);

BuffrCardTitle.displayName = 'BuffrCardTitle';

// Card Description Component
interface BuffrCardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
}

const BuffrCardDescription = React.forwardRef<HTMLParagraphElement, BuffrCardDescriptionProps>(
  ({ className, children, ...props }, ref) => (
    <p
      className={cn("text-sm text-muted-foreground", className)}
      ref={ref}
      {...props}
    >
      {children}
    </p>
  )
);

BuffrCardDescription.displayName = 'BuffrCardDescription';

// Card Content Component
interface BuffrCardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const BuffrCardContent = React.forwardRef<HTMLDivElement, BuffrCardContentProps>(
  ({ className, children, ...props }, ref) => (
    <div
      className={cn("p-6 pt-0", className)}
      ref={ref}
      {...props}
    >
      {children}
    </div>
  )
);

BuffrCardContent.displayName = 'BuffrCardContent';

// Card Footer Component
interface BuffrCardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const BuffrCardFooter = React.forwardRef<HTMLDivElement, BuffrCardFooterProps>(
  ({ className, children, ...props }, ref) => (
    <div
      className={cn("flex items-center p-6 pt-0", className)}
      ref={ref}
      {...props}
    >
      {children}
    </div>
  )
);

BuffrCardFooter.displayName = 'BuffrCardFooter';

export { 
  BuffrCard, 
  BuffrCardHeader, 
  BuffrCardTitle, 
  BuffrCardDescription, 
  BuffrCardContent, 
  BuffrCardFooter 
};
