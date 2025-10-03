"use client";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import React, { useState } from "react";

export const HoverBorderGradient = ({
  children,
  containerClassName,
  className,
  as: Tag = "button",
  duration = 1,
  clockwise = true,
  ...props
}: React.PropsWithChildren<
  {
    as?: React.ElementType;
    containerClassName?: string;
    className?: string;
    duration?: number;
    clockwise?: boolean;
  } & React.HTMLAttributes<HTMLElement> & Record<string, any>
>) => {
  return (
    <Tag
      className={cn(
        "relative flex items-center justify-center rounded-full border border-slate-800 bg-slate-900/20 p-[1px] text-sm font-medium text-white backdrop-blur-3xl",
        containerClassName
      )}
      {...props}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-slate-900/80 px-4 py-2 text-sm antialiased",
          className
        )}
      >
        {children}
      </div>
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(from 0deg, transparent, rgba(59, 130, 246, 0.7), transparent)`,
        }}
        animate={{
          rotate: clockwise ? 360 : -360,
        }}
        transition={{
          duration: duration,
          ease: "linear",
          repeat: Infinity,
        }}
      />
    </Tag>
  );
};