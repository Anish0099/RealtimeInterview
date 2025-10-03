"use client";

import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { RetroButton } from "@/components/ui/elegant-retro-button";

export default function RetroNavbar() {
  const { data: session } = useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  return (
    <nav className="border-b-4 border-black bg-yellow-100 shadow-[0_4px_0px_0px_#000] relative">
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <div className="text-black font-bold text-xl uppercase tracking-wider">
              ████ INTERVIEW-PRO ████
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            {session && (
              <>
                <div className="text-black font-bold text-sm uppercase tracking-wider">
                  USER: {session.user?.name}
                </div>
                <div className="text-black font-bold text-xs uppercase tracking-wider border-4 border-black px-2 py-1 bg-green-400 shadow-[2px_2px_0px_0px_#000]">
                  {session.user?.role === 'interviewer' ? 'ADMIN' : 'USER'}
                </div>
                <RetroButton
                  onClick={handleSignOut}
                  variant="danger"
                  size="sm"
                >
                  LOGOUT
                </RetroButton>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-black font-bold text-xl border-4 border-black bg-white px-3 py-1 shadow-[2px_2px_0px_0px_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#000]"
            >
              {isMenuOpen ? '×' : '≡'}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t-4 border-black py-4 bg-yellow-50">
            {session && (
              <div className="space-y-4">
                <div className="text-black font-bold text-sm uppercase tracking-wider">
                  USER: {session.user?.name}
                </div>
                <div className="text-black font-bold text-xs uppercase tracking-wider border-4 border-black px-2 py-1 bg-green-400 shadow-[2px_2px_0px_0px_#000] inline-block">
                  {session.user?.role === 'interviewer' ? 'ADMIN' : 'USER'}
                </div>
                <div>
                  <RetroButton
                    onClick={handleSignOut}
                    variant="danger"
                    size="sm"
                  >
                    LOGOUT
                  </RetroButton>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}