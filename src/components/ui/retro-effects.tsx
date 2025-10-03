"use client";
import React from "react";

export const RetroGrid = ({ className }: { className?: string }) => {
  return (
    <div className={`fixed inset-0 pointer-events-none ${className}`}>
      {/* Grid background */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 255, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 255, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />
      
      {/* Animated scan lines */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent animate-pulse" />
      
      {/* Corner decorations */}
      <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-cyan-400"></div>
      <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-cyan-400"></div>
      <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-cyan-400"></div>
      <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-cyan-400"></div>
    </div>
  );
};

export const CRTEffect = ({ className }: { className?: string }) => {
  return (
    <div className={`fixed inset-0 pointer-events-none z-50 ${className}`}>
      {/* CRT Curvature simulation */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent to-black/20" />
      
      {/* Scanlines */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 255, 255, 0.1) 2px, rgba(0, 255, 255, 0.1) 4px)',
          animation: 'scanlines 0.1s linear infinite'
        }}
      />
      
      {/* Noise texture */}
      <div className="absolute inset-0 opacity-10 bg-noise" />
    </div>
  );
};

export const RetroStars = ({ className }: { className?: string }) => {
  return (
    <div className={`fixed inset-0 pointer-events-none ${className}`}>
      {Array.from({ length: 100 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-cyan-400 rounded-full animate-pulse"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${2 + Math.random() * 3}s`
          }}
        />
      ))}
    </div>
  );
};