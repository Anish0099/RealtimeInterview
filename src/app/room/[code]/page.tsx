import RetroInterviewRoom from "@/components/retro-interview-room";

interface PageProps {
  params: Promise<{
    code: string;
  }>;
}

export default async function RoomPage({ params }: PageProps) {
  const { code } = await params;
  return <RetroInterviewRoom roomCode={code} />;
}