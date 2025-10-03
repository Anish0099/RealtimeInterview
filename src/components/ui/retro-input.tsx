"use client";
import React, { useState } from "react";
import { cn } from "@/lib/utils";

interface RetroInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  terminal?: boolean;
}

export const RetroInput = React.forwardRef<HTMLInputElement, RetroInputProps>(
  ({ className, label, terminal = false, ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-mono font-bold uppercase tracking-wider text-cyan-400 mb-2">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            className={cn(
              "w-full px-4 py-3 font-mono bg-black border-2 transition-all duration-200 focus:outline-none",
              terminal 
                ? "border-green-400 text-green-400 placeholder:text-green-600 focus:shadow-[0_0_15px_rgba(0,255,0,0.5)] focus:border-green-300"
                : "border-cyan-400 text-cyan-400 placeholder:text-cyan-600 focus:shadow-[0_0_15px_rgba(0,255,255,0.5)] focus:border-cyan-300",
              className
            )}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            {...props}
          />
          {/* Animated border glow */}
          {focused && (
            <div className={cn(
              "absolute inset-0 border-2 animate-pulse pointer-events-none",
              terminal ? "border-green-300 shadow-[0_0_20px_rgba(0,255,0,0.3)]" : "border-cyan-300 shadow-[0_0_20px_rgba(0,255,255,0.3)]"
            )} />
          )}
        </div>
      </div>
    );
  }
);

RetroInput.displayName = "RetroInput";

export const RetroTextarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; terminal?: boolean }>(
  ({ className, label, terminal = false, ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-mono font-bold uppercase tracking-wider text-cyan-400 mb-2">
            {label}
          </label>
        )}
        <div className="relative">
          <textarea
            ref={ref}
            className={cn(
              "w-full px-4 py-3 font-mono bg-black border-2 transition-all duration-200 focus:outline-none resize-none",
              terminal 
                ? "border-green-400 text-green-400 placeholder:text-green-600 focus:shadow-[0_0_15px_rgba(0,255,0,0.5)] focus:border-green-300"
                : "border-cyan-400 text-cyan-400 placeholder:text-cyan-600 focus:shadow-[0_0_15px_rgba(0,255,255,0.5)] focus:border-cyan-300",
              className
            )}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            {...props}
          />
          {/* Animated border glow */}
          {focused && (
            <div className={cn(
              "absolute inset-0 border-2 animate-pulse pointer-events-none",
              terminal ? "border-green-300 shadow-[0_0_20px_rgba(0,255,0,0.3)]" : "border-cyan-300 shadow-[0_0_20px_rgba(0,255,255,0.3)]"
            )} />
          )}
        </div>
      </div>
    );
  }
);

RetroTextarea.displayName = "RetroTextarea";