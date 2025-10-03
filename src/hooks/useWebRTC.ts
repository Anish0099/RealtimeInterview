"use client";

import { useEffect, useRef, useState } from "react";
import { useChannel } from "@/lib/pusher";
import Peer from "simple-peer";

interface UseWebRTCProps {
  sessionId: string;
  userId: string;
}

// Helper function to get user-friendly error messages
function getMediaErrorMessage(error: any): string {
  switch (error.name) {
    case 'NotAllowedError':
      return 'Camera and microphone access denied. Please allow permissions and refresh the page.';
    case 'NotFoundError':
      return 'No camera or microphone found. Please check your devices.';
    case 'NotReadableError':
      return 'Camera or microphone is already in use by another application.';
    case 'OverconstrainedError':
      return 'Camera or microphone constraints cannot be satisfied.';
    case 'SecurityError':
      return 'Media access blocked due to security restrictions.';
    default:
      return `Media access error: ${error.message || 'Unknown error'}`;
  }
}

export function useWebRTC({ sessionId, userId }: UseWebRTCProps) {
  console.log('useWebRTC called with:', { sessionId, userId });
  
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [hasPermissions, setHasPermissions] = useState(false);
  
  const peerRef = useRef<Peer.Instance | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  
  const channel = useChannel(`session-${sessionId}`);

  useEffect(() => {
    // Get user media with better error handling
    const initializeMedia = async () => {
      try {
        console.log('Requesting camera and microphone permissions...');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true
          },
        });
        
        console.log('Media access granted:', stream);
        setLocalStream(stream);
        setHasPermissions(true);
        setMediaError(null);
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (error: any) {
        console.error('Error accessing media devices:', error);
        setMediaError(getMediaErrorMessage(error));
        setHasPermissions(false);
      }
    };

    if (sessionId && userId) {
      console.log('Initializing media with sessionId and userId...');
      initializeMedia();
    } else {
      console.log('Missing sessionId or userId, not initializing media:', { sessionId, userId });
    }

    return () => {
      // Cleanup
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      if (peerRef.current) {
        peerRef.current.destroy();
      }
    };
  }, [sessionId, userId]);

  useEffect(() => {
    if (!channel || !localStream) return;

    // Handle WebRTC signaling events
    channel.bind("webrtc-offer", (data: any) => {
      if (data.from !== userId) {
        handleOffer(data);
      }
    });

    channel.bind("webrtc-answer", (data: any) => {
      if (data.to === userId) {
        handleAnswer(data);
      }
    });

    channel.bind("webrtc-ice-candidate", (data: any) => {
      if (data.to === userId) {
        handleIceCandidate(data);
      }
    });

    channel.bind("user-joined", (data: any) => {
      if (data.user.id !== userId && !peerRef.current) {
        initiatePeerConnection(true); // Be the initiator
      }
    });

    return () => {
      channel.unbind("webrtc-offer");
      channel.unbind("webrtc-answer");
      channel.unbind("webrtc-ice-candidate");
      channel.unbind("user-joined");
    };
  }, [channel, localStream, userId]);

  const initiatePeerConnection = (initiator: boolean) => {
    if (!localStream) return;

    const peer = new Peer({
      initiator,
      trickle: false,
      stream: localStream,
    });

    peer.on("signal", (data) => {
      if (data.type === "offer") {
        fetch('/api/pusher/trigger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel: `session-${sessionId}`,
            event: 'webrtc-offer',
            data: {
              offer: data,
              from: userId,
            },
          }),
        }).catch(error => {
          // WebRTC offer error handled silently
        });
      } else if (data.type === "answer") {
        fetch('/api/pusher/trigger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel: `session-${sessionId}`,
            event: 'webrtc-answer',
            data: {
              answer: data,
              to: userId,
            },
          }),
        }).catch(error => console.error('Error sending WebRTC answer:', error));
      }
    });

    peer.on("stream", (stream) => {
      setRemoteStream(stream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
    });

    peer.on("connect", () => {
      setIsConnected(true);
    });

    peer.on("close", () => {
      setIsConnected(false);
    });

    peer.on("error", (error) => {
      console.error("Peer connection error:", error);
    });

    peerRef.current = peer;
  };

  const handleOffer = (data: any) => {
    if (!localStream) return;

    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream: localStream,
    });

    peer.on("signal", (signalData) => {
      if (signalData.type === "answer") {
        fetch('/api/pusher/trigger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel: `session-${sessionId}`,
            event: 'webrtc-answer',
            data: {
              answer: signalData,
              to: data.from,
            },
          }),
        }).catch(error => console.error('Error sending WebRTC answer:', error));
      }
    });

    peer.on("stream", (stream) => {
      setRemoteStream(stream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
    });

    peer.on("connect", () => {
      setIsConnected(true);
    });

    peer.signal(data.offer);
    peerRef.current = peer;
  };

  const handleAnswer = (data: any) => {
    if (peerRef.current) {
      peerRef.current.signal(data.answer);
    }
  };

  const handleIceCandidate = (data: any) => {
    if (peerRef.current) {
      peerRef.current.signal(data.candidate);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

  return {
    localVideoRef,
    remoteVideoRef,
    isVideoEnabled,
    isAudioEnabled,
    isConnected,
    hasPermissions,
    mediaError,
    toggleVideo,
    toggleAudio,
  };
}