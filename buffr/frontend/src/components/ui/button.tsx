
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold ring-offset-background transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow-sm",
  {
    variants: {
      variant: {
        default: "bg-primary/90 text-primary-foreground hover:bg-primary focus-ring", // Primary Button
        destructive: "bg-buffr-destructive/90 text-buffr-destructive-foreground hover:bg-buffr-destructive focus-ring", // Destructive
        outline: "border border-border/60 bg-card/50 backdrop-blur-sm text-foreground hover:bg-card/70 focus-ring", // Outline
        secondary: "bg-transparent text-primary border border-primary hover:bg-primary/10 focus-ring", // Secondary
        ghost: "hover:bg-base-200/60 text-foreground focus-ring", // Ghost
        link: "text-primary underline-offset-4 hover:underline", // Link
      },
      size: {
        sm: "h-10 px-4 py-2 text-sm", // ~40px (iOS minimum touch target is 44px; sm slightly smaller for dense UIs)
        default: "h-11 px-6 py-3 text-base", // 44px iOS standard height
        lg: "h-12 px-8 py-4 text-lg", // 48px
        xl: "h-14 px-10 py-5 text-xl", // 56px
        icon: "h-10 w-10", // Keep icon size
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default", // iOS standard height
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
