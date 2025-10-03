import { NextRequest, NextResponse } from 'next/server';
import Pusher from 'pusher';

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.PUSHER_CLUSTER!,
  useTLS: true,
});

export async function POST(request: NextRequest) {
  try {
    // Pusher sends form data, not JSON
    const formData = await request.formData();
    const socket_id = formData.get('socket_id') as string;
    const channel_name = formData.get('channel_name') as string;
    
    if (!socket_id || !channel_name) {
      return NextResponse.json(
        { error: 'Missing socket_id or channel_name' },
        { status: 400 }
      );
    }
    
    // TODO: Add authentication logic here
    // For now, allow all authentications
    const authResponse = pusher.authorizeChannel(socket_id, channel_name);
    
    return NextResponse.json(authResponse);
  } catch (error) {
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 403 }
    );
  }
}