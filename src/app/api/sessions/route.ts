import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import clientPromise from '@/lib/mongodb';
import { Session } from '@/types';

// Generate a 6-digit room code
function generateRoomCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('interview-platform');
    const sessions = db.collection<Session>('sessions');

    const userSessions = await sessions
      .find({
        $or: [
          { createdBy: session.user.id },
          { participants: session.user.id },
        ],
      })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(userSessions);
  } catch (error) {
    console.error('Sessions fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title } = await request.json();

    const client = await clientPromise;
    const db = client.db('interview-platform');
    const sessions = db.collection<Session>('sessions');

    // Generate unique room code
    let roomCode: string;
    let isUnique = false;
    
    do {
      roomCode = generateRoomCode();
      const existingSession = await sessions.findOne({ roomCode });
      isUnique = !existingSession;
    } while (!isUnique);

    const newSession: Session = {
      title: title || 'New Interview Session',
      roomCode,
      status: 'upcoming',
      createdBy: session.user.id,
      participants: [],
      createdAt: new Date(),
    };

    const result = await sessions.insertOne(newSession);

    return NextResponse.json({
      sessionId: result.insertedId,
      message: 'Session created successfully',
    });
  } catch (error) {
    console.error('Session creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}