import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import clientPromise from '@/lib/mongodb';
import { Session, ChatMessage } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const client = await clientPromise;
    const db = client.db('interview-platform');
    const sessions = db.collection<Session>('sessions');

    const sessionData = await sessions.findOne({ _id: id });
    if (!sessionData) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    return NextResponse.json(sessionData);
  } catch (error) {
    console.error('Session fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { action, data } = await request.json();
    const client = await clientPromise;
    const db = client.db('interview-platform');
    const sessions = db.collection<Session>('sessions');

    let updateData: Record<string, unknown> = {};

    switch (action) {
      case 'join':
        updateData = {
          $addToSet: { participants: session.user.id },
          $set: { status: 'live' },
        };
        break;
      case 'end':
        updateData = {
          $set: {
            status: 'ended',
            endedAt: new Date(),
            chatLogs: data.chatLogs,
            codeSnapshot: data.codeSnapshot,
          },
        };
        break;
      case 'update-code':
        updateData = {
          $set: { codeSnapshot: data.code },
        };
        break;
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await sessions.updateOne({ _id: id }, updateData);

    return NextResponse.json({ message: 'Session updated successfully' });
  } catch (error) {
    console.error('Session update error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}