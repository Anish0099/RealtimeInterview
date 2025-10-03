import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import clientPromise from '@/lib/mongodb';
import { Session } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { roomCode } = await request.json();

    if (!roomCode || roomCode.length !== 6) {
      return NextResponse.json(
        { error: 'Invalid room code. Room code must be 6 digits.' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('interview-platform');
    const sessions = db.collection<Session>('sessions');

    // Find session by room code
    const sessionData = await sessions.findOne({ roomCode });
    
    if (!sessionData) {
      return NextResponse.json(
        { error: 'Room not found. Please check the room code.' },
        { status: 404 }
      );
    }

    if (sessionData.status === 'ended') {
      return NextResponse.json(
        { error: 'This interview session has ended.' },
        { status: 400 }
      );
    }

    // Add user to participants if not already added
    if (!sessionData.participants.includes(session.user.id)) {
      await sessions.updateOne(
        { roomCode },
        { 
          $addToSet: { participants: session.user.id },
          $set: { status: 'live' }
        }
      );
    }

    return NextResponse.json({
      sessionId: sessionData._id,
      message: 'Successfully joined the interview room',
      session: sessionData
    });
  } catch (error) {
    console.error('Join session error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}