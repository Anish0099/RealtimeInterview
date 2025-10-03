import NextAuth, { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: 'interviewer' | 'candidate';
    } & DefaultSession['user'];
  }

  interface User {
    role: 'interviewer' | 'candidate';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: 'interviewer' | 'candidate';
    id: string;
  }
}