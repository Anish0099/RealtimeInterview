import * as React from "react";
import { cn } from "@/lib/utils";
import { useClientOnly } from "@/hooks/useClientOnly";

export interface RetroInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const RetroInput = React.forwardRef<HTMLInputElement, RetroInputProps>(
  ({ className, type, label, leftIcon, rightIcon, ...props }, ref) => {
    const mounted = useClientOnly();
    
    if (!mounted) {
      return (
        <div className="space-y-2">
          {label && (
            <label className="block text-sm font-bold text-black uppercase tracking-wider">
              {label}
            </label>
          )}
          <div className="relative">
            <div className="flex h-12 w-full border-4 border-black bg-white shadow-[4px_4px_0px_0px_#000] px-4 py-3 font-bold text-black" />
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-sm font-bold text-black uppercase tracking-wider">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black">
              {leftIcon}
            </div>
          )}
          <input
            type={type}
            className={cn(
              // Base styles - RetroUI style
              "flex h-12 w-full border-4 border-black bg-white shadow-[4px_4px_0px_0px_#000]",
              "px-4 py-3 font-bold text-black placeholder:text-gray-500",
              "transition-all duration-150",
              // Focus styles
              "focus:outline-none focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#000]",
              // Disabled state
              "disabled:cursor-not-allowed disabled:opacity-50",
              // Icon padding
              leftIcon && "pl-10",
              rightIcon && "pr-10",
              className
            )}
            ref={ref}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black">
              {rightIcon}
            </div>
          )}
        </div>
      </div>
    );
  }
);
RetroInput.displayName = "RetroInput";

export { RetroInput };