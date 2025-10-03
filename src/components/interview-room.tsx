"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { BackgroundGradient } from "@/components/ui/background-gradient";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useChannel } from "@/lib/pusher";
import { useWebRTC } from "@/hooks/useWebRTC";
import { ChatMessage } from "@/types";

interface InterviewRoomProps {
  roomCode: string;
}

export default function InterviewRoom({ roomCode }: InterviewRoomProps) {
  const { data: session } = useSession();
  const [sessionData, setSessionData] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("// Welcome to the collaborative editor\\nconsole.log('Hello, World!');");
  const [output, setOutput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [interviewMode, setInterviewMode] = useState<'video' | 'coding'>('video'); // New state for mode
  const [pusherConnected, setPusherConnected] = useState(false);
  
  // Debounce ref for code broadcasting
  const codeUpdateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // WebRTC integration
  const {
    localVideoRef,
    remoteVideoRef,
    isVideoEnabled,
    isAudioEnabled,
    isConnected,
    hasPermissions,
    mediaError,
    toggleVideo,
    toggleAudio,
  } = useWebRTC({
    sessionId,
    userId: session?.user?.id || "",
  });

  // Debug logging for WebRTC
  useEffect(() => {
    console.log('WebRTC Debug - sessionId:', sessionId, 'userId:', session?.user?.id);
    console.log('WebRTC Debug - hasPermissions:', hasPermissions, 'mediaError:', mediaError);
  }, [sessionId, session?.user?.id, hasPermissions, mediaError]);

  // Pusher channels for real-time features (using public channels for now)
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
          setSessionData(data.session);
          setSessionId(data.sessionId);
        } else {
          toast("Error", { description: "Invalid room code or session not found" });
          window.location.href = "/dashboard";
        }
      } catch (error) {
        console.error("Error fetching session:", error);
        toast("Error", { description: "Failed to join room" });
        window.location.href = "/dashboard";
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
          toast("Code synchronized", { 
            description: `Updated from other participant`,
            duration: 1000 
          });
        } else {
          console.log('Ignoring editor update from self');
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

  async function joinSession() {
    try {
      await fetch(`/api/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'join' }),
      });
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

  function runCode() {
    // TODO: Implement code execution in a sandboxed environment
    // Mock execution for now
    try {
      // Simple JavaScript evaluation (unsafe in production)
      if (code.includes('console.log')) {
        const result = code.match(/console\.log\(['"`](.*?)['"`]\)/);
        setOutput(result ? result[1] : "Hello, World!");
      } else {
        setOutput("Code executed successfully");
      }
      toast("Code executed successfully");
    } catch (error) {
      setOutput(`Error: ${error}`);
      toast("Error executing code", { description: String(error) });
    }
  }

  function sendMessage() {
    if (!newMessage.trim() || !session?.user) return;
    
    // Generate a more unique ID
    const messageId = `${session.user.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const message: ChatMessage = {
      id: messageId,
      sessionId,
      userId: session.user.id,
      userName: session.user.name || session.user.email || "Unknown",
      message: newMessage,
      timestamp: new Date(),
    };
    
    // Clear the input immediately
    setNewMessage("");
    
    // Broadcast to all participants (including ourselves) via server
    fetch('/api/pusher/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: `chat-${sessionId}`,
        event: 'chat-message',
        data: message,
      }),
    })
    .then(response => {
      if (!response.ok) {
        console.error('Failed to send chat message:', response.status);
        toast("Error", { description: "Failed to send message" });
      }
    })
    .catch(error => {
      console.error('Error broadcasting chat message:', error);
      toast("Error", { description: "Failed to send message" });
    });
  }

  async function endSession() {
    if (window.confirm("Are you sure you want to end this session?")) {
      try {
        await fetch(`/api/sessions/${sessionId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'end',
            data: {
              chatLogs: chatMessages,
              codeSnapshot: code,
            },
          }),
        });
        
        toast("Session ended successfully");
        window.location.href = "/dashboard";
      } catch (error) {
        console.error("Error ending session:", error);
        toast("Error ending session");
      }
    }
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Joining room {roomCode}...</p>
          <p className="text-muted-foreground">Please wait while we set up your interview room.</p>
        </div>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Room not found</p>
          <p className="text-muted-foreground">The room code {roomCode} is invalid or the session has ended.</p>
          <Button className="mt-4" onClick={() => window.location.href = "/dashboard"}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-black relative">
      {/* Modern Header with Gradient */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative border-b border-white/10 bg-black/50 backdrop-blur-xl px-6 py-4"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-cyan-500/10" />
        <div className="relative flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Interview Room
            </h1>
            <div className="px-4 py-2 bg-white/10 rounded-full border border-white/20">
              <span className="text-sm text-white/90 font-mono tracking-wider">
                {roomCode}
              </span>
            </div>
          </div>
          
          <div className="flex gap-3">
            {/* Mode Switch Buttons */}
            <motion.div
              className="flex bg-white/5 rounded-full p-1 border border-white/10"
              layout
            >
              <motion.button
                onClick={() => setInterviewMode('video')}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  interviewMode === 'video'
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'text-white/70 hover:text-white'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                📹 Video Mode
              </motion.button>
              <motion.button
                onClick={() => setInterviewMode('coding')}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  interviewMode === 'coding'
                    ? 'bg-purple-500 text-white shadow-lg'
                    : 'text-white/70 hover:text-white'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                💻 Coding Mode
              </motion.button>
            </motion.div>
            
            <HoverBorderGradient
              as="button"
              onClick={endSession}
              className="bg-red-900/50 text-white border-red-500/30"
            >
              End Session
            </HoverBorderGradient>
          </div>
        </div>
      </motion.div>

      {/* Video Mode - Modern Glass Design */}
      <AnimatePresence mode="wait">
        {interviewMode === 'video' && (
          <motion.div
            key="video-mode"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col p-6 gap-6 overflow-y-auto pb-8"
          >
            <div className="flex-1 grid grid-cols-2 gap-6">
              {/* Local Video - Modern Glass Card */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                <BackgroundGradient className="h-full">
                  <div className="h-full bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                    <div className="p-4 border-b border-white/10">
                      <h3 className="text-xl font-semibold text-white text-center">You</h3>
                      {mediaError && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3 p-3 bg-red-500/20 border border-red-500/30 rounded-lg"
                        >
                          <p className="text-sm text-red-300 font-medium">Camera/Microphone Error</p>
                          <p className="text-xs text-red-400 mt-1">{mediaError}</p>
                          <HoverBorderGradient
                            as="button"
                            onClick={() => window.location.reload()}
                            className="mt-2 bg-red-900/50 text-white text-xs px-3 py-1"
                          >
                            Retry
                          </HoverBorderGradient>
                        </motion.div>
                      )}
                      
                      {!hasPermissions && !mediaError && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3 p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-lg"
                        >
                          <p className="text-sm text-yellow-300">Requesting camera access...</p>
                        </motion.div>
                      )}
                    </div>
                    
                    <div className="flex-1 relative">
                      <video
                        ref={localVideoRef}
                        className="w-full h-[400px] object-cover"
                        autoPlay
                        muted
                        playsInline
                      />
                      <div className="absolute bottom-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-sm rounded-full border border-white/20">
                        <span className="text-sm text-white">
                          {hasPermissions ? (isConnected ? "🟢 Connected" : "🟡 Ready") : "🔴 No Camera"}
                        </span>
                      </div>
                    </div>
                    
                    {/* Video Controls */}
                    <div className="p-4 border-t border-white/10">
                      <div className="flex justify-center gap-4">
                        <motion.button
                          onClick={toggleVideo}
                          disabled={!hasPermissions}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-all ${
                            isVideoEnabled 
                              ? 'bg-blue-500/20 border-2 border-blue-500 text-blue-400' 
                              : 'bg-red-500/20 border-2 border-red-500 text-red-400'
                          } ${!hasPermissions ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                        >
                          {isVideoEnabled ? "📹" : "📷"}
                        </motion.button>
                        <motion.button
                          onClick={toggleAudio}
                          disabled={!hasPermissions}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-all ${
                            isAudioEnabled 
                              ? 'bg-green-500/20 border-2 border-green-500 text-green-400' 
                              : 'bg-red-500/20 border-2 border-red-500 text-red-400'
                          } ${!hasPermissions ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'}`}
                        >
                          {isAudioEnabled ? "🎤" : "🔇"}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </BackgroundGradient>
              </motion.div>

              {/* Remote Video - Modern Glass Card */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                <BackgroundGradient className="h-full">
                  <div className="h-full bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                    <div className="p-4 border-b border-white/10">
                      <h3 className="text-xl font-semibold text-white text-center">Participant</h3>
                    </div>
                    
                    <div className="h-[400px] relative">
                      <video
                        ref={remoteVideoRef}
                        className="w-full h-full object-cover"
                        autoPlay
                        playsInline
                      />
                      <div className="absolute bottom-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-sm rounded-full border border-white/20">
                        <span className="text-sm text-white">
                          {isConnected ? "🟢 Connected" : "🟡 Waiting..."}
                        </span>
                      </div>
                      {!isConnected && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                        >
                          <div className="text-center text-white">
                            <motion.div
                              animate={{ scale: [1, 1.1, 1] }}
                              transition={{ duration: 2, repeat: Infinity }}
                              className="text-8xl mb-6"
                            >
                              👤
                            </motion.div>
                            <p className="text-xl mb-2">Waiting for participant...</p>
                            <div className="flex justify-center gap-1">
                              {[0, 1, 2].map((i) => (
                                <motion.div
                                  key={i}
                                  className="w-2 h-2 bg-white rounded-full"
                                  animate={{ opacity: [0.3, 1, 0.3] }}
                                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                                />
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                    
                    <div className="p-4 border-t border-white/10">
                      <div className="text-center text-white/70">
                        <span className="text-sm">
                          {isConnected ? "Video call active" : "Waiting for connection"}
                        </span>
                      </div>
                    </div>
                  </div>
                </BackgroundGradient>
              </motion.div>
            </div>

            {/* Modern Chat in Video Mode */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="h-56"
            >
              <BackgroundGradient className="h-full">
                <div className="h-full bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
                  <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    💬 Chat
                    {chatMessages.length > 0 && (
                      <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">
                        {chatMessages.length} messages
                      </span>
                    )}
                  </h3>
                  
                  <ScrollArea className="h-32 mb-4">
                    <div className="space-y-3 pr-4">
                      {chatMessages.map((msg) => {
                        const isSender = msg.userId === session?.user?.id;
                        return (
                          <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${isSender ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[75%] rounded-2xl p-3 ${
                                isSender
                                  ? 'bg-blue-500/20 border border-blue-500/30 text-blue-100'
                                  : 'bg-white/10 border border-white/20 text-white'
                              }`}
                            >
                              {!isSender && (
                                <div className="font-medium text-blue-400 text-xs mb-1">
                                  {msg.userName}
                                </div>
                              )}
                              <div className="text-sm">{msg.message}</div>
                              <div className={`text-xs mt-1 opacity-70`}>
                                {new Date(msg.timestamp).toLocaleTimeString()}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                  
                  <div className="flex gap-3">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          sendMessage();
                        }
                      }}
                    />
                    <HoverBorderGradient
                      as="button"
                      onClick={sendMessage}
                      className="bg-blue-500/20 text-blue-400 border-blue-500/30 px-4"
                    >
                      Send
                    </HoverBorderGradient>
                  </div>
                </div>
              </BackgroundGradient>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Coding Mode - Modern IDE Design */}
      <AnimatePresence mode="wait">
        {interviewMode === 'coding' && (
          <motion.div
            key="coding-mode"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex gap-6 p-6"
          >
            {/* Main Coding Area */}
            <div className="flex-1 flex flex-col">
              <BackgroundGradient className="h-full">
                <div className="h-full bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                  <Tabs defaultValue="editor" className="flex-1 flex flex-col h-full">
                    <div className="border-b border-white/10 p-4">
                      <TabsList className="bg-white/5 border border-white/10">
                        <TabsTrigger value="editor" className="data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400">
                          💻 Code Editor
                        </TabsTrigger>
                        <TabsTrigger value="output" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400">
                          📊 Output
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    <TabsContent value="editor" className="flex-1 p-6">
                      <div className="h-full flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                          <div className="flex items-center gap-3">
                            <h3 className="text-xl font-semibold text-white">Collaborative IDE</h3>
                            <div className="flex items-center gap-2 text-xs">
                              <span className={`w-2 h-2 rounded-full ${pusherConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
                              <span className="text-white/70">
                                {pusherConnected ? 'Connected' : 'Disconnected'}
                              </span>
                              {lastSyncTime && (
                                <span className="text-white/50 ml-2">
                                  Last sync: {lastSyncTime.toLocaleTimeString()}
                                </span>
                              )}
                            </div>
                          </div>
                          <HoverBorderGradient
                            as="button"
                            onClick={runCode}
                            className="bg-green-500/20 text-green-400 border-green-500/30"
                          >
                            ▶️ Run Code
                          </HoverBorderGradient>
                        </div>
                        
                        <div className="flex-1 relative">
                          <Textarea
                            value={code}
                            onChange={(e) => handleCodeChange(e.target.value)}
                            className="h-full font-mono text-sm resize-none bg-black/60 border-white/20 text-green-400 placeholder:text-green-600/50"
                            placeholder="// Start coding here...
function interviewQuestion() {
  // Your solution here
  return 'Hello World!';
}"
                          />
                          <div className="absolute top-3 right-3 text-xs text-white/50">
                            {code.length} characters
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="output" className="flex-1 p-6">
                      <div className="h-full flex flex-col">
                        <h3 className="text-xl font-semibold text-white mb-4">Output Console</h3>
                        <div className="flex-1 bg-black/60 rounded-lg border border-white/20 p-4">
                          <ScrollArea className="h-full">
                            <pre className="font-mono text-sm text-green-400 whitespace-pre-wrap">
                              {output || "// No output yet\n// Run your code to see results here"}
                            </pre>
                          </ScrollArea>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </BackgroundGradient>

              {/* Chat Section in Coding Mode */}
              <div className="mt-6">
                <BackgroundGradient className="h-64">
                  <div className="h-full bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      💬 Chat
                      {chatMessages.length > 0 && (
                        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">
                          {chatMessages.length}
                        </span>
                      )}
                    </h3>
                    
                    <ScrollArea className="h-32 mb-4">
                      <div className="space-y-2 pr-4">
                        {chatMessages.map((msg) => {
                          const isSender = msg.userId === session?.user?.id;
                          return (
                            <motion.div
                              key={msg.id}
                              initial={{ opacity: 0, x: isSender ? 20 : -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              className={`flex ${isSender ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[75%] rounded-2xl p-3 text-sm ${
                                  isSender
                                    ? 'bg-blue-500/20 border border-blue-500/30 text-blue-100'
                                    : 'bg-white/10 border border-white/20 text-white'
                                }`}
                              >
                                {!isSender && (
                                  <div className="font-medium text-blue-400 text-xs mb-1">
                                    {msg.userName}
                                  </div>
                                )}
                                <div>{msg.message}</div>
                                <div className="text-xs mt-1 opacity-70">
                                  {new Date(msg.timestamp).toLocaleTimeString()}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                    
                    <div className="flex gap-3">
                      <Textarea
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 min-h-10 resize-none bg-white/10 border-white/20 text-white placeholder:text-white/50"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                          }
                        }}
                      />
                      <HoverBorderGradient
                        as="button"
                        onClick={sendMessage}
                        className="bg-blue-500/20 text-blue-400 border-blue-500/30 self-end"
                      >
                        Send
                      </HoverBorderGradient>
                    </div>
                  </div>
                </BackgroundGradient>
              </div>
            </div>

            {/* Mini Video Panel - Modern Design */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="w-80"
            >
              <div className="space-y-6">
                {/* Mini Remote Video */}
                <BackgroundGradient>
                  <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                    <div className="p-3 border-b border-white/10">
                      <h4 className="text-sm font-semibold text-white text-center">Participant</h4>
                    </div>
                    <div className="relative">
                      <video
                        ref={remoteVideoRef}
                        className="w-full h-32 object-cover"
                        autoPlay
                        playsInline
                      />
                      <div className="absolute bottom-2 left-2 text-xs bg-black/60 backdrop-blur-sm rounded-full px-2 py-1 border border-white/20">
                        <span className="text-white">
                          {isConnected ? "🟢 Live" : "🟡 Waiting"}
                        </span>
                      </div>
                    </div>
                  </div>
                </BackgroundGradient>

                {/* Mini Local Video */}
                <BackgroundGradient>
                  <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
                    <div className="p-3 border-b border-white/10">
                      <h4 className="text-sm font-semibold text-white text-center">You</h4>
                    </div>
                    <div className="relative">
                      <video
                        ref={localVideoRef}
                        className="w-full h-32 object-cover"
                        autoPlay
                        muted
                        playsInline
                      />
                      <div className="absolute bottom-2 left-2 text-xs bg-black/60 backdrop-blur-sm rounded-full px-2 py-1 border border-white/20">
                        <span className="text-white">
                          {hasPermissions ? "🟢 Active" : "🔴 No Camera"}
                        </span>
                      </div>
                    </div>
                    
                    {/* Mini Video Controls */}
                    <div className="p-3 border-t border-white/10">
                      <div className="flex justify-center gap-3">
                        <motion.button
                          onClick={toggleVideo}
                          disabled={!hasPermissions}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all ${
                            isVideoEnabled 
                              ? 'bg-blue-500/20 border border-blue-500 text-blue-400' 
                              : 'bg-red-500/20 border border-red-500 text-red-400'
                          } ${!hasPermissions ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {isVideoEnabled ? "📹" : "📷"}
                        </motion.button>
                        <motion.button
                          onClick={toggleAudio}
                          disabled={!hasPermissions}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all ${
                            isAudioEnabled 
                              ? 'bg-green-500/20 border border-green-500 text-green-400' 
                              : 'bg-red-500/20 border border-red-500 text-red-400'
                          } ${!hasPermissions ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {isAudioEnabled ? "🎤" : "🔇"}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </BackgroundGradient>

                {/* Connection Status */}
                <BackgroundGradient>
                  <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-4">
                    <h4 className="text-sm font-semibold text-white mb-3">Connection Status</h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded-full ${pusherConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        <span className="text-white/80">Real-time:</span>
                        <span className={pusherConnected ? 'text-green-400' : 'text-red-400'}>
                          {pusherConnected ? 'Connected' : 'Disconnected'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                        <span className="text-white/80">Video:</span>
                        <span className={isConnected ? 'text-green-400' : 'text-yellow-400'}>
                          {isConnected ? 'Connected' : 'Waiting'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded-full ${hasPermissions ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        <span className="text-white/80">Media:</span>
                        <span className={hasPermissions ? 'text-green-400' : 'text-red-400'}>
                          {hasPermissions ? 'Allowed' : 'Blocked'}
                        </span>
                      </div>
                    </div>
                  </div>
                </BackgroundGradient>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}