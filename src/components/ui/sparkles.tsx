"use client";
import { useMotionValue, motion, useMotionTemplate } from "framer-motion";
import React from "react";
import { cn } from "@/lib/utils";

export const SparklesCore = (props: {
  id?: string;
  background?: string;
  minSize?: number;
  maxSize?: number;
  speed?: number;
  particleColor?: string;
  particleDensity?: number;
  className?: string;
}) => {
  const {
    id,
    background = "transparent",
    minSize = 0.4,
    maxSize = 1,
    speed = 4,
    particleColor = "#FFF",
    particleDensity = 120,
    className,
  } = props;

  return (
    <div className={cn("", className)}>
      <canvas
        style={{
          background,
        }}
        className="w-full h-full"
      />
    </div>
  );
};

export default SparklesCore;