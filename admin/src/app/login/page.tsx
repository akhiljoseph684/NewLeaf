"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Leaf, Lock, Mail, Loader2, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const { user, loading: authLoading, authState, login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Automatic redirect if already authenticated (manual URL, refresh, or client navigation)
  useEffect(() => {
    if (!authLoading && authState === "AUTHENTICATED") {
      router.replace("/overview");
    }
  }, [authLoading, authState, router]);

  // While verifying session or if already authenticated, display clean loading screen to prevent form flash
  if (authLoading || authState === "AUTHENTICATED") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F5EF]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#1D3124]" />
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8A7B6A]">
            Verifying session...
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Invalid credentials or connection error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F5EF] px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-[#E7DEC8]/60">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#1D3124] text-[#E7DEC8] mb-4 shadow-sm">
            <Leaf className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">
            New Leaf Interiors
          </h1>
          <p className="text-xs uppercase tracking-widest text-[#6B5E4F] mt-1 font-semibold">
            Administrative Portal
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4E4438] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8A7B6A]">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@newleaf-interior.in"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#D5C9B3] focus:outline-none focus:ring-2 focus:ring-[#1D3124] focus:border-transparent text-sm bg-white text-[#2C241D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4E4438] mb-1.5">
              Password
            </label>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8A7B6A]">
                <Lock className="w-4 h-4" />
              </div>

              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-[#D5C9B3] focus:outline-none focus:ring-2 focus:ring-[#1D3124] focus:border-transparent text-sm bg-white text-[#2C241D]"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 px-3.5 flex items-center text-[#8A7B6A] hover:text-[#1D3124] transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-lg bg-[#1D3124] hover:bg-[#284231] text-[#F8F5EF] font-medium text-sm transition-all shadow hover:shadow-md flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In to Dashboard"
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#EAE3D2] text-center">
          <p className="text-xs text-[#8A7B6A]">
            Authorized personnel only. Sessions are encrypted and logged.
          </p>
        </div>
      </div>
    </div>
  );
}
