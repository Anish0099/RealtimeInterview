import * as React from "react";
import { cn } from "@/lib/utils";

export interface RetroTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

const RetroTextarea = React.forwardRef<HTMLTextAreaElement, RetroTextareaProps>(
  ({ className, label, ...props }, ref) => {
    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-sm font-bold text-black uppercase tracking-wider">
            {label}
          </label>
        )}
        <textarea
          className={cn(
            // Base styles - RetroUI style
            "flex min-h-[80px] w-full border-4 border-black bg-white shadow-[4px_4px_0px_0px_#000]",
            "px-4 py-3 font-bold text-black placeholder:text-gray-500",
            "transition-all duration-150",
            // Focus styles
            "focus:outline-none focus:translate-x-[2px] focus:translate-y-[2px] focus:shadow-[2px_2px_0px_0px_#000]",
            // Disabled state
            "disabled:cursor-not-allowed disabled:opacity-50",
            // Resize
            "resize-none",
            className
          )}
          ref={ref}
          {...props}
        />
      </div>
    );
  }
);
RetroTextarea.displayName = "RetroTextarea";

export { RetroTextarea };