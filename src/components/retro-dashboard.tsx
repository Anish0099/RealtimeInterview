"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { RetroButton } from "@/components/ui/elegant-retro-button";
import { RetroCard, RetroCardContent, RetroCardHeader, RetroCardTitle, RetroTerminal } from "@/components/ui/elegant-retro-card";
import { RetroInput } from "@/components/ui/elegant-retro-input";
import { RetroGrid, CRTEffect, RetroStars, RetroNoise } from "@/components/ui/elegant-retro-effects";
import { toast } from "sonner";
import { Session } from "@/types";

export default function RetroDashboard() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinRoomCode, setJoinRoomCode] = useState("");
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [joiningRoom, setJoiningRoom] = useState(false);
  const [systemStatus, setSystemStatus] = useState("");
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  // Terminal status animation
  useEffect(() => {
    const statusMessages = [
      "SYSTEM ONLINE",
      "CONNECTIONS STABLE", 
      "SECURITY ACTIVE",
      "READY FOR OPERATIONS"
    ];
    let index = 0;
    const interval = setInterval(() => {
      setSystemStatus(statusMessages[index]);
      index = (index + 1) % statusMessages.length;
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchSessions();
  }, []);

  async function fetchSessions() {
    try {
      const response = await fetch('/api/sessions');
      if (response.ok) {
        const data = await response.json();
        setSessions(data);
      } else {
        toast.error("FAILED TO FETCH SESSION DATA");
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
      toast.error("CONNECTION ERROR: SESSION FETCH FAILED");
    } finally {
      setLoading(false);
    }
  }

  async function createSession() {
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Interview Session' }),
      });
      
      if (response.ok) {
        const newSession = await response.json();
        setSessions([newSession, ...sessions]);
        toast.success(`ROOM CREATED! CODE: ${newSession.roomCode}`);
      } else {
        const error = await response.json();
        toast.error(error.message || "SESSION CREATION FAILED");
      }
    } catch (error) {
      console.error("Error creating session:", error);
      toast.error("SYSTEM ERROR: CREATION FAILED");
    }
  }

  async function joinRoom() {
    if (!joinRoomCode.trim()) {
      toast.error("PLEASE ENTER ROOM CODE");
      return;
    }

    setJoiningRoom(true);
    try {
      const response = await fetch('/api/sessions/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomCode: joinRoomCode }),
      });

      if (response.ok) {
        window.location.href = `/room/${joinRoomCode}`;
      } else {
        const error = await response.json();
        toast.error(error.message || "ACCESS DENIED");
      }
    } catch (error) {
      console.error("Error joining room:", error);
      toast.error("CONNECTION FAILED");
    } finally {
      setJoiningRoom(false);
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Retro Background Effects */}
      <RetroGrid />
      <CRTEffect />
      <RetroStars />
      <RetroNoise />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* System Status Terminal */}
        <RetroTerminal className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-green-400">INTERVIEW-PRO SYSTEM v2.0</span>
              <br />
              <span className="text-green-400">STATUS: {systemStatus}</span>
              <span className="animate-pulse">█</span>
            </div>
            <div className="text-right text-xs">
              <div className="text-green-400">USER: {session?.user?.name?.toUpperCase()}</div>
              <div className="text-green-400">LEVEL: {userRole === 'interviewer' ? 'ADMIN' : 'USER'}</div>
            </div>
          </div>
        </RetroTerminal>

        {/* Main Dashboard Header */}
        <div className="mb-6 md:mb-8 text-center px-4">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-black mb-4 tracking-wider uppercase">
            ████ CONTROL PANEL ████
          </h1>
          <div className="text-black font-bold text-xs sm:text-sm uppercase tracking-wider">
            AUTHENTICATED USER: {session?.user?.name?.toUpperCase()}
          </div>
          <div className={`font-bold text-xs uppercase tracking-wider mt-2 px-3 md:px-4 py-1 border-4 border-black inline-block shadow-[2px_2px_0px_0px_#000] ${
            userRole === 'interviewer' 
              ? 'text-black bg-green-400' 
              : 'text-black bg-yellow-400'
          }`}>
            ACCESS LEVEL: {userRole === 'interviewer' ? 'ADMINISTRATOR' : 'CANDIDATE'}
          </div>
        </div>

        {/* Action Grid */}
        <div className="px-4 mb-8 md:mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-4xl mx-auto">
            {/* Create Room Terminal */}
            {userRole === 'interviewer' && (
              <RetroCard variant="green">
                <RetroCardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    <div className="text-2xl sm:text-3xl">🚀</div>
                    <div className="text-center sm:text-left">
                      <RetroCardTitle className="text-base sm:text-lg">INITIALIZE NEW ROOM</RetroCardTitle>
                      <p className="text-black font-bold text-xs uppercase tracking-wider mt-1">
                        &gt;&gt; CREATE INTERVIEW SESSION
                      </p>
                    </div>
                  </div>
                </RetroCardHeader>
                <RetroCardContent>
                  <div className="font-bold text-xs sm:text-sm text-black mb-4 sm:mb-6 text-center sm:text-left">
                    GENERATE SECURE ROOM CODE AND INITIATE<br className="hidden sm:block" />
                    <span className="sm:hidden"> </span>INTERVIEW PROTOCOL FOR CANDIDATE ACCESS.
                  </div>
                  <RetroButton
                    onClick={createSession}
                    variant="success"
                    size="lg"
                    className="w-full"
                  >
                    [EXECUTE] CREATE ROOM
                  </RetroButton>
                </RetroCardContent>
              </RetroCard>
            )}

            {/* Join Room Terminal */}
            <RetroCard variant="blue" className={userRole !== 'interviewer' ? 'md:col-span-2' : ''}>
              <RetroCardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <div className="text-2xl sm:text-3xl">🎯</div>
                  <div className="text-center sm:text-left">
                    <RetroCardTitle className="text-base sm:text-lg">ACCESS ROOM PROTOCOL</RetroCardTitle>
                    <p className="text-black font-bold text-xs uppercase tracking-wider mt-1">
                      &gt;&gt; ENTER AUTHORIZATION CODE
                    </p>
                  </div>
                </div>
              </RetroCardHeader>
              <RetroCardContent>
                {!showJoinDialog ? (
                  <>
                    <div className="font-bold text-xs sm:text-sm text-black mb-4 sm:mb-6 text-center sm:text-left">
                      ENTER 6-DIGIT ACCESS CODE TO JOIN<br className="hidden sm:block" />
                      <span className="sm:hidden"> </span>ACTIVE INTERVIEW SESSION.
                    </div>
                    <RetroButton
                      onClick={() => setShowJoinDialog(true)}
                      variant="secondary"
                      size="lg"
                      className="w-full"
                    >
                      [EXECUTE] ACCESS ROOM
                    </RetroButton>
                  </>
                ) : (
                  <div className="space-y-4 sm:space-y-6">
                    <RetroInput
                      label="ROOM ACCESS CODE"
                      placeholder="XXXXXX"
                      value={joinRoomCode}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setJoinRoomCode(e.target.value.toUpperCase())}
                      maxLength={6}
                      className="text-center text-base sm:text-lg tracking-widest font-bold"
                    />
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                      <RetroButton
                        onClick={joinRoom}
                        isLoading={joiningRoom}
                        disabled={joinRoomCode.length !== 6}
                        variant="primary"
                        className="flex-1 order-2 sm:order-1"
                      >
                        [JOIN]
                      </RetroButton>
                      <RetroButton
                        onClick={() => {
                          setShowJoinDialog(false);
                          setJoinRoomCode("");
                        }}
                        variant="danger"
                        className="flex-1 order-1 sm:order-2"
                      >
                        [ABORT]
                      </RetroButton>
                    </div>
                  </div>
                )}
              </RetroCardContent>
            </RetroCard>
          </div>
        </div>

        {/* Session Archive */}
        <div className="px-4">
          <h2 className="text-xl md:text-2xl font-bold text-black mb-4 md:mb-6 uppercase tracking-wider text-center">
            ████ SESSION ARCHIVE ████
          </h2>
          
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 border-4 border-black h-48 shadow-[4px_4px_0px_0px_#000]"></div>
                </div>
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="max-w-2xl mx-auto">
              <RetroCard variant="yellow">
                <RetroCardContent className="text-center py-8 md:py-12">
                  <div className="text-4xl md:text-6xl mb-4">📝</div>
                  <div className="font-bold text-black text-base md:text-lg uppercase tracking-wider mb-2">
                    NO SESSION DATA FOUND
                  </div>
                  <div className="font-bold text-black text-xs md:text-sm uppercase tracking-wider px-4">
                    {userRole === 'interviewer' 
                      ? ">> INITIALIZE FIRST ROOM TO BEGIN"
                      : ">> AWAITING ROOM CODE FROM ADMIN"
                    }
                  </div>
                </RetroCardContent>
              </RetroCard>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {sessions.map((sessionItem) => (
                <RetroCard key={sessionItem._id} variant="default">
                  <RetroCardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <RetroCardTitle className="text-sm md:text-base text-center sm:text-left">
                        {sessionItem.title?.toUpperCase() || 'INTERVIEW SESSION'}
                      </RetroCardTitle>
                      <div className={`font-bold text-xs uppercase tracking-wider px-2 py-1 border-4 border-black shadow-[2px_2px_0px_0px_#000] text-center ${
                        sessionItem.status === 'live' ? 'text-black bg-green-400' :
                        sessionItem.status === 'upcoming' ? 'text-black bg-yellow-400' : 
                        'text-black bg-red-400'
                      }`}>
                        {sessionItem.status?.toUpperCase()}
                      </div>
                    </div>
                  </RetroCardHeader>
                  <RetroCardContent>
                    <div className="space-y-3 md:space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 font-bold text-sm">
                        <span className="text-black">CODE:</span>
                        <code className="text-black bg-yellow-200 border-4 border-black px-2 py-1 shadow-[2px_2px_0px_0px_#000] text-center sm:text-left">
                          {sessionItem.roomCode}
                        </code>
                      </div>
                      <div className="font-bold text-xs text-black space-y-1 text-center sm:text-left">
                        <div>CREATED: {new Date(sessionItem.createdAt).toLocaleDateString().toUpperCase()}</div>
                        <div>USERS: {sessionItem.participants?.length || 0}</div>
                      </div>
                      
                      {(sessionItem.status === 'live' || sessionItem.status === 'upcoming') && (
                        <RetroButton
                          onClick={() => window.location.href = `/room/${sessionItem.roomCode}`}
                          variant="secondary"
                          size="sm"
                          className="w-full"
                        >
                          {sessionItem.status === 'live' ? '[ENTER] LIVE SESSION' : '[ACCESS] ROOM'}
                        </RetroButton>
                      )}
                    </div>
                  </RetroCardContent>
                </RetroCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}