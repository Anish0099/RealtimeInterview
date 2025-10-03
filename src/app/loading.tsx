import { RetroGrid, CRTEffect, RetroStars } from "@/components/ui/retro-effects";

export default function Loading() {
  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Retro Background Effects */}
      <RetroGrid />
      <CRTEffect />
      <RetroStars />
      
      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className="text-center">
          {/* Loading Animation */}
          <div className="text-cyan-400 font-mono text-4xl mb-8 tracking-wider uppercase">
            <div className="animate-pulse">
              ████████████████
            </div>
          </div>
          
          {/* System Status */}
          <div className="font-mono text-cyan-400 text-xl mb-4 uppercase tracking-wider">
            LOADING SYSTEM...
          </div>
          
          {/* Progress Bar */}
          <div className="w-64 mx-auto mb-6">
            <div className="bg-black border-2 border-cyan-400 p-1">
              <div className="h-4 bg-cyan-400 animate-pulse"></div>
            </div>
          </div>
          
          {/* Loading Messages */}
          <div className="font-mono text-sm text-cyan-600 uppercase tracking-wider space-y-1">
            <div className="animate-pulse">INITIALIZING COMPONENTS...</div>
            <div className="animate-pulse" style={{ animationDelay: '0.5s' }}>ESTABLISHING CONNECTIONS...</div>
            <div className="animate-pulse" style={{ animationDelay: '1s' }}>LOADING USER INTERFACE...</div>
          </div>
          
          {/* Terminal Cursor */}
          <div className="mt-6 font-mono text-cyan-400">
            <span className="animate-ping">█</span>
          </div>
        </div>
      </div>
    </div>
  );
}