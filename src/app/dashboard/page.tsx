import RetroNavbar from "@/components/retro-navbar";
import RetroDashboard from "@/components/retro-dashboard";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-white">
      <RetroNavbar />
      <RetroDashboard />
    </div>
  );
}