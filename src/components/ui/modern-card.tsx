"use client";
import React from "react";
import { cn } from "@/lib/utils";

interface ModernCardProps {
  className?: string;
  children: React.ReactNode;
  hover?: boolean;
}

export const ModernCard = ({ className, children, hover = true }: ModernCardProps) => {
  return (
    <div
      className={cn(
        "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm",
        hover && "hover:shadow-md transition-shadow duration-200",
        className
      )}
    >
      {children}
    </div>
  );
};

export const ModernCardHeader = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  return (
    <div className={cn("px-6 py-4 border-b border-gray-200 dark:border-gray-800", className)}>
      {children}
    </div>
  );
};

export const ModernCardContent = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  return (
    <div className={cn("px-6 py-4", className)}>
      {children}
    </div>
  );
};

export const ModernCardTitle = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  return (
    <h3 className={cn("text-lg font-semibold text-gray-900 dark:text-gray-100", className)}>
      {children}
    </h3>
  );
};