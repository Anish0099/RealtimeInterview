"use client";

import { useEffect } from "react";
import { RetroButton } from "@/components/ui/retro-button";
import { RetroCard, RetroCardContent } from "@/components/ui/retro-card";
import { RetroGrid, CRTEffect, RetroStars } from "@/components/ui/retro-effects";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Retro Background Effects */}
      <RetroGrid />
      <CRTEffect />
      <RetroStars />
      
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <RetroCard className="max-w-md w-full text-center" glitch={true}>
          <RetroCardContent className="py-12">
            {/* Error Code */}
            <div className="text-6xl font-mono font-bold text-red-400 mb-4 tracking-wider animate-pulse">
              ERROR
            </div>
            
            {/* Error Message */}
            <div className="text-2xl font-mono font-bold text-cyan-400 mb-4 uppercase tracking-wider">
              SYSTEM MALFUNCTION
            </div>
            
            {/* ASCII Art */}
            <div className="font-mono text-red-400 text-sm mb-6">
              <pre>{`
 ██████╗ ██████╗ ██╗████████╗██╗ ██████╗ █████╗ ██╗
██╔════╝██╔══██╗██║╚══██╔══╝██║██╔════╝██╔══██╗██║
██║     ██████╔╝██║   ██║   ██║██║     ███████║██║
██║     ██╔══██╗██║   ██║   ██║██║     ██╔══██║██║
╚██████╗██║  ██║██║   ██║   ██║╚██████╗██║  ██║███████╗
 ╚═════╝╚═╝  ╚═╝╚═╝   ╚═╝   ╚═╝ ╚═════╝╚═╝  ╚═╝╚══════╝
              `}</pre>
            </div>
            
            {/* Error Details */}
            <div className="font-mono text-cyan-400 text-sm mb-6 uppercase tracking-wider">
              A CRITICAL SYSTEM ERROR HAS OCCURRED<br />
              ATTEMPTING AUTOMATIC RECOVERY...
            </div>
            
            {/* System Status */}
            <div className="font-mono text-xs text-red-400 mb-8 uppercase tracking-wider border border-red-400 px-4 py-2">
              SYSTEM STATUS: ERROR<br />
              ERROR TYPE: RUNTIME_EXCEPTION<br />
              DIGEST: {error.digest || 'UNKNOWN'}<br />
              TIMESTAMP: {new Date().toISOString()}
            </div>
            
            {/* Error Message Details */}
            {error.message && (
              <div className="font-mono text-xs text-yellow-400 mb-6 bg-black border border-yellow-400 p-3 text-left">
                ERROR DETAILS:<br />
                {error.message.toUpperCase()}
              </div>
            )}
            
            {/* Action Buttons */}
            <div className="space-y-4">
              <RetroButton
                onClick={reset}
                variant="primary"
                size="lg"
                className="w-full"
                glitch={true}
              >
                [RETRY OPERATION]
              </RetroButton>
              
              <RetroButton
                onClick={() => window.location.href = "/dashboard"}
                variant="secondary"
                size="lg"
                className="w-full"
              >
                [RETURN TO DASHBOARD]
              </RetroButton>
              
              <RetroButton
                onClick={() => window.location.href = "/"}
                variant="danger"
                size="sm"
                className="w-full"
              >
                [EMERGENCY RESTART]
              </RetroButton>
            </div>
          </RetroCardContent>
        </RetroCard>
      </div>
    </div>
  );
}