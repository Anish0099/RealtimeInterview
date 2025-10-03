"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RetroInput } from "@/components/ui/elegant-retro-input";
import { RetroButton } from "@/components/ui/elegant-retro-button";
import { RetroCard, RetroCardContent, RetroCardHeader, RetroCardTitle } from "@/components/ui/elegant-retro-card";
import { toast } from "sonner";

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("candidate");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast("Error", {
        description: "Passwords do not match.",
      });
      return;
    }

    if (password.length < 6) {
      toast("Error", {
        description: "Password must be at least 6 characters long.",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast("Registration successful", {
          description: "Please login with your credentials.",
        });
        router.push("/login");
      } else {
        toast("Registration failed", {
          description: data.error || "An error occurred during registration.",
        });
      }
    } catch (error) {
      console.error("Registration error:", error);
      toast("Registration failed", {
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
          REGISTER form
        </RetroCardTitle>
      </RetroCardHeader>
      <RetroCardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <RetroInput
            label="Name"
            type="text"
            placeholder="Your full name"
            value={name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
            required
          />
          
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
          
          <RetroInput
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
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
            {loading ? "PROCESSING..." : "REGISTER"}
          </RetroButton>
          
          <RetroButton
            type="button"
            variant="outline"
            size="md"
            className="w-full"
            onClick={() => router.push("/login")}
          >
            BACK TO LOGIN
          </RetroButton>
        </form>
      </RetroCardContent>
    </RetroCard>
  );
}