export interface User {
  _id?: string;
  email: string;
  password: string;
  role: 'interviewer' | 'candidate';
  name: string;
  createdAt: Date;
}

export interface Session {
  _id?: string;
  title: string;
  roomCode: string; // 6-digit room code for joining
  status: 'upcoming' | 'live' | 'ended';
  createdBy: string; // User ID
  participants: string[]; // User IDs
  createdAt: Date;
  endedAt?: Date;
  chatLogs?: ChatMessage[];
  codeSnapshot?: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  userId: string;
  userName: string;
  message: string;
  timestamp: Date;
}