import * as React from "react";

// Light theme retro background effects
const RetroGrid = () => {
  return (
    <div className="fixed inset-0 z-0">
      {/* Light gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-50 via-blue-50 to-pink-50" />
      
      {/* Retro grid pattern */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 0, 0, 0.2) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 0, 0, 0.2) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      />
      
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/5" />
    </div>
  );
};

const CRTEffect = () => {
  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Very subtle scanlines for retro feel */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          background: `
            linear-gradient(
              transparent 50%, 
              rgba(0, 0, 0, 0.1) 50%
            )
          `,
          backgroundSize: '100% 4px'
        }}
      />
    </div>
  );
};

const RetroFloatingShapes = () => {
  return (
    <div className="fixed inset-0 z-5 pointer-events-none overflow-hidden">
      {/* Floating geometric shapes */}
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-yellow-200/20 rotate-45 animate-pulse" />
      <div className="absolute top-3/4 right-1/4 w-24 h-24 bg-blue-200/20 rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-1/4 left-1/3 w-20 h-20 bg-pink-200/20 rotate-12 animate-pulse" style={{ animationDelay: '4s' }} />
    </div>
  );
};

// Simple noise texture for added retro feel
const RetroNoise = () => {
  return (
    <div 
      className="fixed inset-0 z-15 pointer-events-none opacity-3"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
      }}
    />
  );
};

export { 
  RetroGrid, 
  CRTEffect, 
  RetroFloatingShapes as RetroStars,
  RetroNoise
};