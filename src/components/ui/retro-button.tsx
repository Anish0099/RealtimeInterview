"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface RetroButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "success" | "warning";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  glitch?: boolean;
  children: React.ReactNode;
}

export const RetroButton = React.forwardRef<HTMLButtonElement, RetroButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading = false, glitch = false, children, ...props }, ref) => {
    const baseStyles = "relative font-mono font-bold uppercase tracking-wider border-2 transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden";
    
    const variants = {
      primary: "bg-cyan-400 border-cyan-300 text-black hover:bg-cyan-300 hover:shadow-[0_0_20px_rgba(0,255,255,0.5)] active:bg-cyan-500",
      secondary: "bg-purple-500 border-purple-400 text-white hover:bg-purple-400 hover:shadow-[0_0_20px_rgba(147,51,234,0.5)] active:bg-purple-600",
      danger: "bg-red-500 border-red-400 text-white hover:bg-red-400 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] active:bg-red-600",
      success: "bg-green-500 border-green-400 text-white hover:bg-green-400 hover:shadow-[0_0_20px_rgba(34,197,94,0.5)] active:bg-green-600",
      warning: "bg-yellow-500 border-yellow-400 text-black hover:bg-yellow-400 hover:shadow-[0_0_20px_rgba(234,179,8,0.5)] active:bg-yellow-600"
    };

    const sizes = {
      sm: "px-4 py-2 text-sm",
      md: "px-6 py-3 text-base",
      lg: "px-8 py-4 text-lg"
    };

    return (
      <motion.button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        disabled={isLoading || props.disabled}
        onClick={props.onClick}
        type={props.type}
        id={props.id}
        name={props.name}
        value={props.value}
      >
        {/* Retro scan line effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/10 to-transparent opacity-20 animate-pulse" />
        
        {/* Glitch effect */}
        {glitch && (
          <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 via-transparent to-blue-500/20 animate-pulse" />
        )}
        
        {isLoading ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            LOADING...
          </div>
        ) : (
          children
        )}
      </motion.button>
    );
  }
);

RetroButton.displayName = "RetroButton";