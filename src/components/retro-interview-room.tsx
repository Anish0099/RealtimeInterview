"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { RetroButton } from "@/components/ui/elegant-retro-button";
import { RetroCard, RetroCardContent, RetroCardHeader, RetroCardTitle } from "@/components/ui/elegant-retro-card";
import { RetroInput } from "@/components/ui/elegant-retro-input";
import { RetroTextarea } from "@/components/ui/retro-textarea";
import { RetroGrid, CRTEffect, RetroStars, RetroNoise } from "@/components/ui/elegant-retro-effects";
import { toast } from "sonner";
import { useClientOnly } from "@/hooks/useClientOnly";
import { useChannel } from "@/lib/pusher";
import { useWebRTC } from "@/hooks/useWebRTC";
import { ChatMessage } from "@/types";

interface InterviewRoomProps {
  roomCode: string;
}

export default function RetroInterviewRoom({ roomCode }: InterviewRoomProps) {
  const mounted = useClientOnly();
  const { data: session } = useSession();
  const [sessionId, setSessionId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<'video' | 'code'>('video');
  const [code, setCode] = useState('// Welcome to the coding session!\n// Write your solution here\n\nfunction solve() {\n  // Your code here\n  return "Hello World!";\n}');
  const [output, setOutput] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  
  // Debounce ref for code broadcasting
  const codeUpdateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Additional refs for video display
  const displayLocalVideoRef = useRef<HTMLVideoElement>(null);
  const displayRemoteVideoRef = useRef<HTMLVideoElement>(null);
  
  // WebRTC integration
  const {
    localVideoRef,
    remoteVideoRef,
    isVideoEnabled,
    isAudioEnabled,
    isConnected,
    toggleVideo,
    toggleAudio,
  } = useWebRTC({
    sessionId,
    userId: session?.user?.id || "",
  });

  // Pusher channels for real-time features
  const editorChannel = useChannel(sessionId ? `editor-${sessionId}` : "");
  const chatChannel = useChannel(sessionId ? `chat-${sessionId}` : "");

  useEffect(() => {
    // Fetch session data by room code
    async function fetchSessionByRoomCode() {
      try {
        const response = await fetch('/api/sessions/join', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ roomCode }),
        });
        
        if (response.ok) {
          const data = await response.json();
          setSessionId(data.sessionId);
        } else {
          toast.error("❌ INVALID ROOM CODE!", {
            style: {
              background: '#ef4444',
              color: '#000',
              border: '4px solid #000',
              fontWeight: 'bold',
              textTransform: 'uppercase',
            },
          });
        }
      } catch (error) {
        console.error("Error fetching session:", error);
        toast.error("❌ FAILED TO JOIN ROOM!", {
          style: {
            background: '#ef4444',
            color: '#000',
            border: '4px solid #000',
            fontWeight: 'bold',
            textTransform: 'uppercase',
          },
        });
      } finally {
        setLoading(false);
      }
    }

    if (roomCode) {
      fetchSessionByRoomCode();
    }
  }, [roomCode]);

  useEffect(() => {
    // Join session when component mounts
    if (session?.user?.id && sessionId) {
      joinSession();
    }
  }, [session, sessionId]);

  useEffect(() => {
    // Listen for editor updates
    if (editorChannel) {
      console.log('Setting up editor channel listener');
      editorChannel.bind("editor-update", (data: { code: string; userId: string }) => {
        console.log('Received editor update:', data);
        // Only update if it's from a different user to prevent loops
        if (data.userId !== session?.user?.id) {
          console.log('Applying editor update from other user');
          setCode(data.code);
          setLastSyncTime(new Date());
          // Removed excessive sync toast - only show sync indicator
        }
      });
    }

    return () => {
      if (editorChannel) {
        editorChannel.unbind("editor-update");
      }
    };
  }, [editorChannel, session]);

  useEffect(() => {
    // Listen for chat messages
    if (chatChannel) {
      console.log('Setting up chat channel listener');
      chatChannel.bind("chat-message", (message: ChatMessage) => {
        console.log('Received chat message:', message);
        // Ensure timestamp is a Date object
        const normalizedMessage = {
          ...message,
          timestamp: typeof message.timestamp === 'string' ? new Date(message.timestamp) : message.timestamp
        };
        
        // Prevent duplicate messages by checking if it already exists
        setChatMessages(prev => {
          const exists = prev.some(msg => msg.id === normalizedMessage.id);
          if (exists) {
            console.log('Message already exists, skipping:', normalizedMessage.id);
            return prev;
          }
          return [...prev, normalizedMessage];
        });
      });
    }

    return () => {
      if (chatChannel) {
        chatChannel.unbind("chat-message");
      }
    };
  }, [chatChannel]);

  // Sync video streams to display elements
  useEffect(() => {
    if (localVideoRef.current && displayLocalVideoRef.current) {
      displayLocalVideoRef.current.srcObject = localVideoRef.current.srcObject;
    }
  }, [localVideoRef.current?.srcObject, currentView]);

  useEffect(() => {
    if (remoteVideoRef.current && displayRemoteVideoRef.current) {
      displayRemoteVideoRef.current.srcObject = remoteVideoRef.current.srcObject;
    }
  }, [remoteVideoRef.current?.srcObject, currentView]);

  async function joinSession() {
    if (!session?.user?.id || !sessionId) return;

    try {
      const response = await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'join', 
          data: { userId: session.user.id, userName: session.user.name } 
        }),
      });

      if (response.ok) {
        console.log('Successfully joined session');
        // Load existing code if available
        const data = await response.json();
        if (data.session?.code) {
          setCode(data.session.code);
        }
        if (data.session?.chatMessages) {
          setChatMessages(data.session.chatMessages);
        }
      }
    } catch (error) {
      console.error("Error joining session:", error);
    }
  }

  function handleCodeChange(newCode: string) {
    setCode(newCode);
    
    // Clear previous timeout
    if (codeUpdateTimeoutRef.current) {
      clearTimeout(codeUpdateTimeoutRef.current);
    }
    
    // Debounce the real-time sync to avoid too many API calls (300ms)
    codeUpdateTimeoutRef.current = setTimeout(() => {
      if (session?.user?.id && sessionId) {
        console.log('Broadcasting code change to channel:', `editor-${sessionId}`);
        fetch('/api/pusher/trigger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel: `editor-${sessionId}`,
            event: 'editor-update',
            data: {
              code: newCode,
              userId: session.user.id,
            },
          }),
        })
        .then(response => {
          if (response.ok) {
            console.log('Code change broadcasted successfully');
          } else {
            console.error('Failed to broadcast code change:', response.status);
          }
        })
        .catch(error => console.error('Error broadcasting code change:', error));
        
        // Also update database
        updateSessionCode(newCode);
      }
    }, 300);
  }

  async function updateSessionCode(code: string) {
    try {
      await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-code', data: { code } }),
      });
    } catch (error) {
      console.error("Error updating code:", error);
    }
  }

  const runCode = () => {
    setIsSyncing(true);
    try {
      // Simple code execution simulation
      if (code.includes('console.log')) {
        const match = code.match(/console\.log\(['"`]([^'"`]+)['"`]\)/);
        setOutput(`>>> ${match ? match[1] : 'Hello World!'}`);
      } else if (code.includes('return')) {
        const match = code.match(/return\s+['"`]([^'"`]+)['"`]/);
        setOutput(`>>> ${match ? match[1] : 'Function executed!'}`);
      } else {
        setOutput('>>> Code executed successfully!');
      }
      toast.success('🟢 CODE EXECUTED!', {
        style: {
          background: '#22c55e',
          color: '#000',
          border: '4px solid #000',
          fontWeight: 'bold',
          textTransform: 'uppercase',
        },
      });
    } catch (error) {
      setOutput('>>> Error executing code');
      toast.error('🔴 CODE EXECUTION FAILED!', {
        style: {
          background: '#ef4444',
          color: '#000',
          border: '4px solid #000',
          fontWeight: 'bold',
          textTransform: 'uppercase',
        },
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !mounted || !session?.user?.id || !sessionId) return;

    const message: ChatMessage = {
      id: `${Date.now()}-${session.user.id}`,
      sessionId: sessionId,
      message: newMessage,
      userId: session.user.id,
      userName: session.user.name || 'Anonymous',
      timestamp: new Date(),
    };

    // Add to local state immediately
    setChatMessages(prev => [...prev, message]);
    setNewMessage('');

    try {
      // Broadcast via Pusher
      await fetch('/api/pusher/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: `chat-${sessionId}`,
          event: 'chat-message',
          data: message,
        }),
      });

      // Save to database
      await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'add-message', 
          data: { message } 
        }),
      });

      console.log('Message sent successfully');
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error('❌ MESSAGE FAILED!', {
        style: {
          background: '#ef4444',
          color: '#000',
          border: '4px solid #000',
          fontWeight: 'bold',
          textTransform: 'uppercase',
        },
      });
    }
  };

  const endSession = () => {
    if (confirm('End the interview session?')) {
      window.location.href = '/dashboard';
    }
  };

  if (!mounted || loading) {
    return (
      <div className="min-h-screen relative">
        <RetroGrid />
        <CRTEffect />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <RetroCard variant="yellow" className="p-8">
            <div className="text-center">
              <div className="text-4xl mb-4">⚙️</div>
              <div className="font-bold text-black text-xl uppercase mb-2">LOADING INTERVIEW ROOM</div>
              <div className="font-bold text-black text-sm animate-pulse">PLEASE WAIT...</div>
            </div>
          </RetroCard>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <RetroGrid />
      <CRTEffect />
      <RetroStars />
      <RetroNoise />
      
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Clean Header */}
        <div className="border-b-4 border-black bg-yellow-100 shadow-[0_4px_0px_0px_#000] px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <h1 className="text-lg sm:text-xl font-bold text-black uppercase text-center sm:text-left">INTERVIEW ROOM</h1>
              <div className="font-bold text-black bg-white border-4 border-black px-2 sm:px-3 py-1 shadow-[2px_2px_0px_0px_#000] text-center">
                {roomCode}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
              <RetroButton
                variant={currentView === 'video' ? 'primary' : 'outline'}
                onClick={() => setCurrentView('video')}
                size="sm"
                className="text-xs sm:text-sm"
              >
                VIDEO CALL
              </RetroButton>
              <RetroButton
                variant={currentView === 'code' ? 'primary' : 'outline'}
                onClick={() => setCurrentView('code')}
                size="sm"
                className="text-xs sm:text-sm"
              >
                CODE EDITOR
              </RetroButton>
              <RetroButton onClick={endSession} variant="danger" size="sm" className="text-xs sm:text-sm">
                END SESSION
              </RetroButton>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto pb-8">
          {/* Always render video elements to maintain WebRTC connection */}
          <div className="fixed top-0 left-0 w-0 h-0 overflow-hidden pointer-events-none">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
            />
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
            />
          </div>

          {currentView === 'video' ? (
            /* VIDEO VIEW */
            <div className="flex flex-col space-y-4 sm:space-y-6">
              {/* Video Area */}
              <RetroCard variant="blue" className="w-full">
                <RetroCardHeader>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
                    <RetroCardTitle className="text-sm sm:text-base">VIDEO INTERVIEW</RetroCardTitle>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <RetroButton
                        onClick={toggleVideo}
                        variant={isVideoEnabled ? 'success' : 'danger'}
                        size="sm"
                        className="text-xs sm:text-sm"
                      >
                        {isVideoEnabled ? 'CAMERA ON' : 'CAMERA OFF'}
                      </RetroButton>
                      <RetroButton
                        onClick={toggleAudio}
                        variant={isAudioEnabled ? 'success' : 'danger'}
                        size="sm"
                        className="text-xs sm:text-sm"
                      >
                        {isAudioEnabled ? 'MIC ON' : 'MIC OFF'}
                      </RetroButton>
                    </div>
                  </div>
                </RetroCardHeader>
                <RetroCardContent className="flex flex-col">
                  {/* Video Display */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                    {/* Local Video */}
                    <div className="relative order-2 lg:order-1">
                      <div className="bg-black border-4 border-black h-full relative shadow-[4px_4px_0px_0px_#000] min-h-[150px] sm:min-h-[200px] lg:min-h-[250px]">
                        {/* Mirror the video stream from the hidden elements */}
                        {isVideoEnabled ? (
                          <video
                            ref={displayLocalVideoRef}
                            autoPlay
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-green-400 font-bold text-sm sm:text-base">
                            📹 CAMERA OFF
                          </div>
                        )}
                        <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 bg-green-400 border-4 border-black px-2 sm:px-3 py-1 shadow-[2px_2px_0px_0px_#000]">
                          <span className="font-bold text-black uppercase text-xs sm:text-sm">YOU</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Remote Video */}
                    <div className="relative order-1 lg:order-2">
                      <div className="bg-black border-4 border-black h-full relative shadow-[4px_4px_0px_0px_#000] min-h-[150px] sm:min-h-[200px] lg:min-h-[250px]">
                        {/* Mirror the remote video stream from the hidden elements */}
                        {isConnected ? (
                          <video
                            ref={displayRemoteVideoRef}
                            autoPlay
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-green-400 font-bold text-sm sm:text-base">
                            ⏳ CONNECTING...
                          </div>
                        )}
                        {!isConnected && (
                          <div className="absolute inset-0 bg-black flex items-center justify-center">
                            <div className="text-center px-4">
                              <div className="text-green-400 font-bold text-sm sm:text-base lg:text-xl mb-2">WAITING FOR CONNECTION</div>
                              <div className="text-green-400 text-xs sm:text-sm animate-pulse">Connecting...</div>
                            </div>
                          </div>
                        )}
                        <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 bg-yellow-400 border-4 border-black px-2 sm:px-3 py-1 shadow-[2px_2px_0px_0px_#000]">
                          <span className="font-bold text-black uppercase text-xs sm:text-sm">REMOTE</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Connection Status */}
                  <div className="mt-3 sm:mt-4 lg:mt-6 text-center">
                    <div className={`inline-block px-3 sm:px-6 py-2 border-4 border-black font-bold uppercase shadow-[2px_2px_0px_0px_#000] text-xs sm:text-sm ${
                      isConnected ? 'bg-green-400 text-black' : 'bg-red-400 text-black'
                    }`}>
                      {isConnected ? '🟢 CONNECTED' : '🔴 CONNECTING...'}
                    </div>
                  </div>
                </RetroCardContent>
              </RetroCard>

              {/* Real-time Chat */}
              <RetroCard variant="green" className="w-full">
                <RetroCardHeader>
                  <div className="flex items-center justify-between">
                    <RetroCardTitle className="text-sm sm:text-base">REAL-TIME CHAT</RetroCardTitle>
                    <div className="text-xs font-bold text-black bg-yellow-200 border-2 border-black px-2 py-1 shadow-[1px_1px_0px_0px_#000]">
                      LIVE
                    </div>
                  </div>
                </RetroCardHeader>
                <RetroCardContent className="flex flex-col">
                  <div className="bg-black border-4 border-black p-2 sm:p-3 overflow-y-auto text-green-400 font-bold text-xs sm:text-sm h-24 sm:h-32">
                    {chatMessages.length === 0 ? (
                      <div>
                        &gt;&gt; Real-time chat ready. Send a message below!
                      </div>
                    ) : (
                      chatMessages.map((msg) => {
                        const isOwnMessage = msg.userId === session?.user?.id;
                        return (
                          <div key={msg.id} className={`mb-1 break-words ${isOwnMessage ? 'text-right' : 'text-left'}`}>
                            <span className="text-yellow-400">{isOwnMessage ? 'YOU' : msg.userName}:</span> {msg.message}
                          </div>
                        );
                      })
                    )}
                  </div>
                  <div className="flex gap-2 mt-2 sm:mt-3">
                    <RetroInput
                      value={newMessage}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMessage(e.target.value)}
                      placeholder="Type message..."
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      className="flex-1 text-xs sm:text-sm"
                    />
                    <RetroButton onClick={sendMessage} variant="primary" size="sm" className="text-xs sm:text-sm px-3 sm:px-4">
                      SEND
                    </RetroButton>
                  </div>
                </RetroCardContent>
              </RetroCard>
            </div>
          ) : (
            /* CODE VIEW - Collaborative IDE */
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
              {/* Code Editor */}
              <RetroCard variant="blue" className="flex flex-col">
                <RetroCardHeader>
                  <div className="flex items-center justify-between">
                    <RetroCardTitle className="text-sm sm:text-base">COLLABORATIVE CODE EDITOR</RetroCardTitle>
                    {lastSyncTime && (
                      <div className="text-xs font-bold text-black bg-green-200 border-2 border-black px-2 py-1 shadow-[1px_1px_0px_0px_#000]">
                        SYNCED
                      </div>
                    )}
                  </div>
                </RetroCardHeader>
                <RetroCardContent className="flex-1 flex flex-col">
                  <RetroTextarea
                    value={code}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleCodeChange(e.target.value)}
                    className="flex-1 font-bold text-xs sm:text-sm min-h-[250px] sm:min-h-[400px]"
                    placeholder="Write your code here..."
                  />
                  <div className="mt-3 sm:mt-4">
                    <RetroButton 
                      onClick={runCode} 
                      variant="primary" 
                      className="w-full text-sm"
                      disabled={isSyncing}
                    >
                      {isSyncing ? 'RUNNING...' : 'RUN CODE'}
                    </RetroButton>
                  </div>
                </RetroCardContent>
              </RetroCard>

              {/* Output */}
              <RetroCard variant="yellow" className="flex flex-col">
                <RetroCardHeader>
                  <RetroCardTitle className="text-sm sm:text-base">OUTPUT</RetroCardTitle>
                </RetroCardHeader>
                <RetroCardContent className="flex-1">
                  <div className="h-full bg-black border-4 border-black p-3 sm:p-4 overflow-y-auto font-bold text-green-400 text-xs sm:text-sm min-h-[250px] sm:min-h-[400px]">
                    {output || '>>> Ready to run code...\n>>> Click "RUN CODE" to execute'}
                    <span className="animate-pulse">█</span>
                  </div>
                </RetroCardContent>
              </RetroCard>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}