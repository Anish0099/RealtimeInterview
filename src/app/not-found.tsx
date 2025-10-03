"use client";

import { useRouter } from "next/navigation";
import { RetroButton } from "@/components/ui/retro-button";
import { RetroCard, RetroCardContent } from "@/components/ui/retro-card";
import { RetroGrid, CRTEffect, RetroStars } from "@/components/ui/retro-effects";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Retro Background Effects */}
      <RetroGrid />
      <CRTEffect />
      <RetroStars />
      
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <RetroCard className="max-w-md w-full text-center">
          <RetroCardContent className="py-12">
            {/* Error Code */}
            <div className="text-6xl font-mono font-bold text-red-400 mb-4 tracking-wider">
              404
            </div>
            
            {/* Error Message */}
            <div className="text-2xl font-mono font-bold text-cyan-400 mb-4 uppercase tracking-wider">
              FILE NOT FOUND
            </div>
            
            {/* ASCII Art */}
            <div className="font-mono text-cyan-600 text-sm mb-6">
              <pre>{`
 ██████╗ ██████╗ ██████╗  ██████╗ ██████╗ 
██╔════╝ ██╔══██╗██╔══██╗██╔═══██╗██╔══██╗
█████╗   ██████╔╝██████╔╝██║   ██║██████╔╝
██╔══╝   ██╔══██╗██╔══██╗██║   ██║██╔══██╗
███████╗ ██║  ██║██║  ██║╚██████╔╝██║  ██║
╚══════╝ ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝
              `}</pre>
            </div>
            
            {/* Description */}
            <div className="font-mono text-cyan-400 text-sm mb-8 uppercase tracking-wider">
              THE REQUESTED RESOURCE COULD NOT BE LOCATED<br />
              IN THE SYSTEM DATABASE.
            </div>
            
            {/* System Status */}
            <div className="font-mono text-xs text-cyan-600 mb-8 uppercase tracking-wider border border-cyan-600 px-4 py-2">
              SYSTEM STATUS: OPERATIONAL<br />
              ERROR CODE: 404_FILE_NOT_FOUND<br />
              TIMESTAMP: {new Date().toISOString()}
            </div>
            
            {/* Action Buttons */}
            <div className="space-y-4">
              <RetroButton
                onClick={() => router.push("/dashboard")}
                variant="primary"
                size="lg"
                className="w-full"
              >
                [RETURN TO DASHBOARD]
              </RetroButton>
              
              <RetroButton
                onClick={() => router.push("/")}
                variant="secondary"
                size="lg"
                className="w-full"
              >
                [RETURN TO MAIN TERMINAL]
              </RetroButton>
              
              <RetroButton
                onClick={() => router.back()}
                variant="danger"
                size="sm"
                className="w-full"
              >
                [GO BACK]
              </RetroButton>
            </div>
          </RetroCardContent>
        </RetroCard>
      </div>
    </div>
  );
}