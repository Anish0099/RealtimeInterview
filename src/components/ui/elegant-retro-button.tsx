import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const retroButtonVariants = cva(
  // Base styles - actual RetroUI style with thick shadows
  "inline-flex items-center justify-center whitespace-nowrap font-bold transition-all duration-150 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 uppercase tracking-wide relative border-4 border-black",
  {
    variants: {
      variant: {
        primary: [
          "bg-yellow-400 text-black shadow-[4px_4px_0px_0px_#000]",
          "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000]",
          "active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
        ],
        secondary: [
          "bg-blue-400 text-black shadow-[4px_4px_0px_0px_#000]",
          "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000]",
          "active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
        ],
        danger: [
          "bg-red-400 text-black shadow-[4px_4px_0px_0px_#000]",
          "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000]",
          "active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
        ],
        outline: [
          "bg-white text-black shadow-[4px_4px_0px_0px_#000]",
          "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000]",
          "active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
        ],
        success: [
          "bg-green-400 text-black shadow-[4px_4px_0px_0px_#000]",
          "hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000]",
          "active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
        ],
      },
      size: {
        sm: "h-10 px-4 py-2 text-sm",
        md: "h-12 px-6 py-3 text-base",
        lg: "h-14 px-8 py-4 text-lg",
        xl: "h-16 px-10 py-5 text-xl",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface RetroButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof retroButtonVariants> {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const RetroButton = React.forwardRef<HTMLButtonElement, RetroButtonProps>(
  ({ className, variant, size, isLoading, leftIcon, rightIcon, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(retroButtonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        <div className="flex items-center gap-2">
          {isLoading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            leftIcon
          )}
          {children}
          {rightIcon && !isLoading && rightIcon}
        </div>
      </button>
    );
  }
);
RetroButton.displayName = "RetroButton";

export { RetroButton, retroButtonVariants };