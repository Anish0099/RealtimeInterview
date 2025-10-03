"use client";
import React from "react";
import { cn } from "@/lib/utils";

interface RetroCardProps {
  className?: string;
  children: React.ReactNode;
  glitch?: boolean;
  crt?: boolean;
}

export const RetroCard = ({ className, children, glitch = false, crt = true }: RetroCardProps) => {
  return (
    <div
      className={cn(
        "relative bg-black border-2 border-cyan-400 shadow-[0_0_20px_rgba(0,255,255,0.3)] overflow-hidden",
        crt && "before:absolute before:inset-0 before:bg-gradient-to-b before:from-transparent before:via-cyan-400/5 before:to-transparent before:animate-pulse before:pointer-events-none",
        className
      )}
    >
      {/* CRT Scanlines */}
      {crt && (
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="h-full w-full bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent bg-[length:100%_4px] animate-pulse" />
        </div>
      )}
      
      {/* Glitch effect */}
      {glitch && (
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-transparent to-blue-500/10 animate-pulse" />
      )}
      
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export const RetroCardHeader = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  return (
    <div className={cn("border-b-2 border-cyan-400 bg-cyan-400/10 px-6 py-4", className)}>
      {children}
    </div>
  );
};

export const RetroCardContent = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  return (
    <div className={cn("px-6 py-4", className)}>
      {children}
    </div>
  );
};

export const RetroCardTitle = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  return (
    <h3 className={cn("text-xl font-mono font-bold uppercase tracking-wider text-cyan-400", className)}>
      {children}
    </h3>
  );
};

export const RetroTerminal = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  return (
    <div className={cn("bg-black border-2 border-green-400 font-mono text-green-400 p-4 shadow-[0_0_20px_rgba(0,255,0,0.3)]", className)}>
      <div className="flex items-center gap-2 mb-2 border-b border-green-400 pb-2">
        <div className="w-3 h-3 rounded-full bg-red-500"></div>
        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
        <div className="w-3 h-3 rounded-full bg-green-500"></div>
        <span className="text-sm ml-2">TERMINAL v1.0</span>
      </div>
      <div className="relative">
        {/* Cursor blink effect */}
        <div className="absolute top-0 right-0 w-2 h-5 bg-green-400 animate-pulse"></div>
        {children}
      </div>
    </div>
  );
};