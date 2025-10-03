"use client";

import { useEffect, useState } from "react";
import Pusher from "pusher-js";

let pusherInstance: Pusher | null = null;

export function usePusher() {
  const [pusher, setPusher] = useState<Pusher | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!pusherInstance) {
      console.log('Initializing Pusher with key:', process.env.NEXT_PUBLIC_PUSHER_KEY);
      pusherInstance = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
        // Remove authEndpoint for public channels
      });
      
      pusherInstance.connection.bind('connected', () => {
        console.log('Pusher connected successfully');
        setConnected(true);
      });
      
      pusherInstance.connection.bind('disconnected', () => {
        console.log('Pusher disconnected');
        setConnected(false);
      });
      
      pusherInstance.connection.bind('error', (error: any) => {
        console.error('Pusher connection error:', error);
        setConnected(false);
      });
    }
    
    setPusher(pusherInstance);

    return () => {
      // Don't disconnect on unmount as other components might be using it
    };
  }, []);

  return { pusher, connected };
}

export function useChannel(channelName: string) {
  const { pusher } = usePusher();
  const [channel, setChannel] = useState<any>(null);

  useEffect(() => {
    if (pusher && channelName) {
      console.log('Subscribing to channel:', channelName);
      const ch = pusher.subscribe(channelName);
      
      ch.bind('pusher:subscription_succeeded', () => {
        console.log('Successfully subscribed to channel:', channelName);
      });
      
      ch.bind('pusher:subscription_error', (error: any) => {
        console.error('Subscription error for channel:', channelName, error);
      });
      
      setChannel(ch);

      return () => {
        console.log('Unsubscribing from channel:', channelName);
        pusher.unsubscribe(channelName);
      };
    }
  }, [pusher, channelName]);

  return channel;
}

export function usePresenceChannel(channelName: string) {
  const { pusher } = usePusher();
  const [channel, setChannel] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);

  useEffect(() => {
    if (pusher && channelName) {
      const ch = pusher.subscribe(channelName);
      
      ch.bind("pusher:subscription_succeeded", (members: any) => {
        setMembers(Object.values(members.members));
      });

      ch.bind("pusher:member_added", (member: any) => {
        setMembers(prev => [...prev, member]);
      });

      ch.bind("pusher:member_removed", (member: any) => {
        setMembers(prev => prev.filter(m => m.id !== member.id));
      });

      setChannel(ch);

      return () => {
        pusher.unsubscribe(channelName);
      };
    }
  }, [pusher, channelName]);

  return { channel, members };
}