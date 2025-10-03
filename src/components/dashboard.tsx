"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { ModernButton } from "@/components/ui/modern-button";
import { ModernCard, ModernCardContent, ModernCardHeader, ModernCardTitle } from "@/components/ui/modern-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Session } from "@/types";

export default function Dashboard() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinRoomCode, setJoinRoomCode] = useState("");
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [joiningRoom, setJoiningRoom] = useState(false);
  const { data: session } = useSession();
  const userRole = session?.user?.role;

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
        toast.error("Failed to fetch sessions");
      }
    } catch (error) {
      console.error("Error fetching sessions:", error);
      toast.error("Failed to fetch sessions");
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
        toast.success(`Interview room created! Code: ${newSession.roomCode}`);
      } else {
        const error = await response.json();
        toast.error(error.message || "Failed to create session");
      }
    } catch (error) {
      console.error("Error creating session:", error);
      toast.error("Failed to create session");
    }
  }

  async function joinRoom() {
    if (!joinRoomCode.trim()) {
      toast.error("Please enter a room code");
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
        toast.error(error.message || "Failed to join room");
      }
    } catch (error) {
      console.error("Error joining room:", error);
      toast.error("Failed to join room");
    } finally {
      setJoiningRoom(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Dashboard
          </h1>
          <div className="flex items-center gap-4">
            <p className="text-gray-600 dark:text-gray-400">
              Welcome back, {session?.user?.name}
            </p>
            <Badge variant={userRole === 'interviewer' ? 'default' : 'secondary'}>
              {userRole === 'interviewer' ? 'Interviewer' : 'Candidate'}
            </Badge>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Create Room Card */}
          {userRole === 'interviewer' && (
            <ModernCard>
              <ModernCardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">🚀</span>
                  </div>
                  <div>
                    <ModernCardTitle>Create Interview Room</ModernCardTitle>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Start a new interview session
                    </p>
                  </div>
                </div>
              </ModernCardHeader>
              <ModernCardContent>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Generate a unique room code and invite candidates to join your interview session.
                </p>
                <ModernButton
                  onClick={createSession}
                  variant="primary"
                  className="w-full"
                >
                  Create Room
                </ModernButton>
              </ModernCardContent>
            </ModernCard>
          )}

          {/* Join Room Card */}
          <ModernCard>
            <ModernCardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">🎯</span>
                </div>
                <div>
                  <ModernCardTitle>Join Interview Room</ModernCardTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Enter a room code to join
                  </p>
                </div>
              </div>
            </ModernCardHeader>
            <ModernCardContent>
              {!showJoinDialog ? (
                <>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Have a room code? Join an ongoing interview session.
                  </p>
                  <ModernButton
                    onClick={() => setShowJoinDialog(true)}
                    variant="secondary"
                    className="w-full"
                  >
                    Join Room
                  </ModernButton>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="roomCode">Room Code</Label>
                    <Input
                      id="roomCode"
                      placeholder="Enter 6-digit code"
                      value={joinRoomCode}
                      onChange={(e) => setJoinRoomCode(e.target.value.toUpperCase())}
                      maxLength={6}
                      className="text-center text-lg tracking-widest font-mono"
                    />
                  </div>
                  <div className="flex gap-2">
                    <ModernButton
                      onClick={joinRoom}
                      isLoading={joiningRoom}
                      disabled={joinRoomCode.length !== 6}
                      variant="primary"
                      className="flex-1"
                    >
                      Join
                    </ModernButton>
                    <ModernButton
                      onClick={() => {
                        setShowJoinDialog(false);
                        setJoinRoomCode("");
                      }}
                      variant="outline"
                      className="flex-1"
                    >
                      Cancel
                    </ModernButton>
                  </div>
                </div>
              )}
            </ModernCardContent>
          </ModernCard>
        </div>

        {/* Recent Sessions */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
            Recent Sessions
          </h2>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 dark:bg-gray-800 h-40 rounded-xl"></div>
                </div>
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <ModernCard>
              <ModernCardContent className="text-center py-12">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No sessions yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {userRole === 'interviewer' 
                    ? "Create your first interview room to get started"
                    : "Join an interview room when you receive a code"
                  }
                </p>
              </ModernCardContent>
            </ModernCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sessions.map((sessionItem) => (
                <ModernCard key={sessionItem._id}>
                  <ModernCardHeader>
                    <div className="flex items-center justify-between">
                      <ModernCardTitle className="text-base">
                        {sessionItem.title || 'Interview Session'}
                      </ModernCardTitle>
                      <Badge 
                        variant={
                          sessionItem.status === 'live' ? 'default' :
                          sessionItem.status === 'upcoming' ? 'secondary' : 'outline'
                        }
                      >
                        {sessionItem.status}
                      </Badge>
                    </div>
                  </ModernCardHeader>
                  <ModernCardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Room Code:</span>
                        <code className="text-sm font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                          {sessionItem.roomCode}
                        </code>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        <div>Created: {new Date(sessionItem.createdAt).toLocaleDateString()}</div>
                        <div>Participants: {sessionItem.participants?.length || 0}</div>
                      </div>
                      
                      {(sessionItem.status === 'live' || sessionItem.status === 'upcoming') && (
                        <ModernButton
                          onClick={() => window.location.href = `/room/${sessionItem.roomCode}`}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          {sessionItem.status === 'live' ? 'Join Session' : 'Enter Room'}
                        </ModernButton>
                      )}
                    </div>
                  </ModernCardContent>
                </ModernCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}