"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { RetroInput } from "@/components/ui/elegant-retro-input";
import { RetroButton } from "@/components/ui/elegant-retro-button";
import { RetroCard, RetroCardContent, RetroCardHeader, RetroCardTitle } from "@/components/ui/elegant-retro-card";
import { toast } from "sonner";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("candidate");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        role,
        redirect: false,
      });

      if (result?.error) {
        toast("Login failed", {
          description: "Invalid email or password.",
        });
      } else {
        toast("Login successful", {
          description: "Redirecting to dashboard...",
        });
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast("Login failed", {
        description: "An unexpected error occurred.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <RetroCard variant="yellow" className="w-full max-w-md">
      <RetroCardHeader>
        <RetroCardTitle className="text-center text-lg">
          LOGIN Form
        </RetroCardTitle>
      </RetroCardHeader>
      <RetroCardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <RetroInput
            label="Email"
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
          />
          
          <RetroInput
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            required
          />
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Role</label>
            <div className="flex gap-2">
              <RetroButton
                type="button"
                variant={role === 'interviewer' ? 'success' : 'outline'}
                size="sm"
                onClick={() => setRole('interviewer')}
                className="flex-1"
              >
                Interviewer
              </RetroButton>
              <RetroButton
                type="button"
                variant={role === 'candidate' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setRole('candidate')}
                className="flex-1"
              >
                Candidate
              </RetroButton>
            </div>
          </div>
          
          <RetroButton
            type="submit"
            variant="primary"
            size="lg"
            isLoading={loading}
            className="w-full"
          >
            {loading ? "PROCESSING..." : "LOGIN"}
          </RetroButton>
          
          <RetroButton
            type="button"
            variant="outline"
            size="md"
            className="w-full"
            onClick={() => router.push("/register")}
          >
            CREATE ACCOUNT
          </RetroButton>
        </form>
      </RetroCardContent>
    </RetroCard>
  );
}
