"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { RetroButton } from "@/components/ui/elegant-retro-button";
import { RetroCard, RetroCardContent, RetroCardHeader, RetroCardTitle } from "@/components/ui/elegant-retro-card";
import { RetroInput } from "@/components/ui/elegant-retro-input";
import { RetroGrid, CRTEffect, RetroStars, RetroNoise } from "@/components/ui/elegant-retro-effects";
import { useClientOnly } from "@/hooks/useClientOnly";

export default function Home() {
  const mounted = useClientOnly();
  const { status } = useSession();
  const [userName, setUserName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const router = useRouter();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (mounted && status === "loading") return; // Still loading
    
    if (mounted && status === "unauthenticated") {
      router.push("/login");
      return;
    }
  }, [mounted, status, router]);

  // Show loading state while checking authentication
  if (!mounted || status === "loading") {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <RetroGrid />
        <CRTEffect />
        <div className="relative z-20 flex items-center justify-center min-h-screen">
          <RetroCard variant="yellow" className="p-8">
            <div className="text-center">
              <div className="text-4xl mb-4">⚙️</div>
              <div className="font-bold text-black text-xl uppercase mb-2">LOADING</div>
              <div className="font-bold text-black text-sm animate-pulse">PLEASE WAIT...</div>
            </div>
          </RetroCard>
        </div>
      </div>
    );
  }

  // Show nothing while redirecting unauthenticated users
  if (status === "unauthenticated") {
    return null;
  }

  const handleJoinRoom = () => {
    if (userName.trim() && roomCode.trim()) {
      router.push(`/interview-room?name=${encodeURIComponent(userName)}&room=${encodeURIComponent(roomCode)}`);
    }
  };

  const handleCreateRoom = () => {
    if (userName.trim()) {
      const newRoomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      router.push(`/interview-room?name=${encodeURIComponent(userName)}&room=${newRoomCode}&host=true`);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Effects */}
      <RetroGrid />
      <CRTEffect />
      <RetroStars />
      <RetroNoise />
      
      {/* Main Content */}
      <div className="relative z-20 p-6">
        {/* Header */}
        <motion.div 
          className="text-center mb-8 md:mb-12 px-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-black uppercase tracking-wider mb-4">
            INTERVIEW PRO
          </h1>
          <p className="text-lg md:text-xl text-black font-bold uppercase tracking-wide">
            NEXT-GEN INTERVIEW PLATFORM
          </p>
          <div className="h-2 w-32 md:w-48 bg-black mx-auto mt-4 md:mt-6 shadow-[4px_4px_0px_0px_#000]" />
        </motion.div>

        {/* Main Grid */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            {/* Quick Start Card */}
            <motion.div
              className="order-1 lg:order-1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <RetroCard variant="yellow" className="h-full">
                <RetroCardHeader>
                  <RetroCardTitle className="text-center lg:text-left">QUICK START</RetroCardTitle>
                </RetroCardHeader>
                <RetroCardContent className="space-y-4">
                  <RetroInput
                    placeholder="YOUR NAME"
                    value={userName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setUserName(e.target.value)
                    }
                  />
                  <RetroInput
                    placeholder="ROOM CODE"
                    value={roomCode}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setRoomCode(e.target.value)
                    }
                  />
                  <div className="space-y-3">
                    <RetroButton
                      variant="primary"
                      size="lg"
                      className="w-full"
                      onClick={handleJoinRoom}
                      disabled={!userName.trim() || !roomCode.trim()}
                    >
                      JOIN ROOM
                    </RetroButton>
                    <RetroButton
                      variant="secondary"
                      size="md"
                      className="w-full"
                      onClick={handleCreateRoom}
                      disabled={!userName.trim()}
                    >
                      CREATE NEW ROOM
                    </RetroButton>
                  </div>
                </RetroCardContent>
              </RetroCard>
            </motion.div>

            {/* Features Card */}
            <motion.div
              className="order-3 lg:order-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <RetroCard variant="blue" className="h-full">
                <RetroCardHeader>
                  <RetroCardTitle className="text-center lg:text-left">FEATURES</RetroCardTitle>
                </RetroCardHeader>
                <RetroCardContent>
                  <ul className="space-y-3 md:space-y-4 text-black font-bold">
                    <li className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-black shadow-[2px_2px_0px_0px_#000] flex-shrink-0" />
                      <span className="text-sm md:text-base">REAL-TIME VIDEO CALLS</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-black shadow-[2px_2px_0px_0px_#000] flex-shrink-0" />
                      <span className="text-sm md:text-base">COLLABORATIVE CODE EDITOR</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-black shadow-[2px_2px_0px_0px_#000] flex-shrink-0" />
                      <span className="text-sm md:text-base">WHITEBOARD SHARING</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-black shadow-[2px_2px_0px_0px_#000] flex-shrink-0" />
                      <span className="text-sm md:text-base">INTERVIEW NOTES</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-black shadow-[2px_2px_0px_0px_#000] flex-shrink-0" />
                      <span className="text-sm md:text-base">SCREEN RECORDING</span>
                    </li>
                  </ul>
                </RetroCardContent>
              </RetroCard>
            </motion.div>

            {/* Quick Access Card */}
            <motion.div
              className="order-2 lg:order-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <RetroCard variant="green" className="h-full">
                <RetroCardHeader>
                  <RetroCardTitle className="text-center lg:text-left">QUICK ACCESS</RetroCardTitle>
                </RetroCardHeader>
                <RetroCardContent className="space-y-4">
                  <RetroButton
                    variant="success"
                    size="lg"
                    className="w-full"
                    onClick={() => router.push('/dashboard')}
                  >
                    DASHBOARD
                  </RetroButton>
                  <RetroButton
                    variant="outline"
                    size="md"
                    className="w-full"
                    onClick={() => router.push('/login')}
                  >
                    LOGIN
                  </RetroButton>
                  <RetroButton
                    variant="danger"
                    size="md"
                    className="w-full"
                    onClick={() => router.push('/demo')}
                  >
                    DEMO MODE
                  </RetroButton>
                  <div className="text-center pt-4">
                    <p className="text-xs md:text-sm font-bold text-black uppercase tracking-wider">
                      PROFESSIONAL INTERVIEWS
                    </p>
                    <p className="text-xs text-black mt-2">
                      SECURE • RELIABLE • MODERN
                    </p>
                  </div>
                </RetroCardContent>
              </RetroCard>
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <motion.div
          className="text-center mt-12 md:mt-16 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div className="space-y-4">
            <h2 className="text-xl md:text-2xl font-bold text-black uppercase tracking-wider">
              POWERED BY RETRO TECHNOLOGY
            </h2>
            <div className="flex justify-center gap-4 md:gap-8">
              <div className="w-12 md:w-16 h-1 bg-yellow-400 shadow-[2px_2px_0px_0px_#000]" />
              <div className="w-12 md:w-16 h-1 bg-blue-400 shadow-[2px_2px_0px_0px_#000]" />
              <div className="w-12 md:w-16 h-1 bg-green-400 shadow-[2px_2px_0px_0px_#000]" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
