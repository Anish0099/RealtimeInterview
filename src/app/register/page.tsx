"use client";

import RegisterForm from "@/components/register-form";
import { RetroButton } from "@/components/ui/elegant-retro-button";
import { RetroCard } from "@/components/ui/elegant-retro-card";
import { useRouter } from "next/navigation";
import {
  RetroGrid,
  CRTEffect,
  RetroStars,
  RetroNoise
} from "@/components/ui/elegant-retro-effects";

export default function RegisterPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Effects */}
      <RetroGrid />
      <CRTEffect />
      <RetroStars />
      <RetroNoise />

      {/* Main Content */}
      <div className="relative z-20 flex min-h-screen items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md space-y-6">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-black uppercase tracking-wider">
              RETRO PLATFORM
            </h1>
            <div className="h-1 w-24 sm:w-32 bg-black mx-auto shadow-[2px_2px_0px_0px_#000]" />
          </div>

          {/* Register Form Component */}
          <RegisterForm />

          {/* Additional Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <RetroCard variant="blue" className="p-3 sm:p-4 text-center">
              <h3 className="font-bold text-black uppercase text-xs sm:text-sm mb-2">DEMO MODE</h3>
              <RetroButton 
                variant="secondary" 
                size="sm" 
                className="w-full"
                onClick={() => router.push("/dashboard")}
              >
                TRY DEMO
              </RetroButton>
            </RetroCard>
            
            <RetroCard variant="green" className="p-3 sm:p-4 text-center">
              <h3 className="font-bold text-black uppercase text-xs sm:text-sm mb-2">HELP</h3>
              <RetroButton variant="success" size="sm" className="w-full">
                SUPPORT
              </RetroButton>
            </RetroCard>
          </div>
        </div>
      </div>
    </div>
  );
}