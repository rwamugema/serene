"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { Icon } from "@iconify/react";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      if (
        msg.toLowerCase().includes("not found") ||
        msg.toLowerCase().includes("user not found")
      ) {
        setError("No account found with this email.");
      } else if (
        msg.toLowerCase().includes("invalid credentials") ||
        msg.toLowerCase().includes("forbidden")
      ) {
        setError("Incorrect email or password.");
      } else if (
        msg.toLowerCase().includes("connect") ||
        msg.toLowerCase().includes("network") ||
        msg.toLowerCase().includes("fetch")
      ) {
        setError("Unable to connect. Please try again.");
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel — brand identity */}
      <div className="hidden lg:flex lg:w-[44%] xl:w-[40%] bg-[#1a1a1a] flex-col justify-between p-12 relative overflow-hidden">
        {/* Decorative rings */}
        <div className="absolute -bottom-40 -left-40 w-[480px] h-[480px] rounded-full border border-white/[0.04]" />
        <div className="absolute -bottom-20 -left-20 w-[320px] h-[320px] rounded-full border border-white/[0.06]" />
        <div className="absolute top-1/2 -right-24 -translate-y-1/2 w-72 h-72 rounded-full border border-white/[0.04]" />

        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 z-10">
          <div className="bg-white rounded-full p-1.5">
            <Image
              src="/icon.png"
              alt="Amahoro"
              width={32}
              height={32}
              className="w-8 h-8"
            />
          </div>
          <span className="font-serif text-white text-xl tracking-wide">
            Amahoro
          </span>
        </Link>

        {/* Brand copy */}
        <div className="z-10">
          <p className="text-white/20 text-xs tracking-[0.2em] uppercase mb-5">
            Funeral Services Marketplace
          </p>
          <blockquote className="font-serif text-2xl xl:text-[1.75rem] text-white/90 leading-[1.5] mb-6">
            &ldquo;Honouring life&rsquo;s journey with dignity and care.&rdquo;
          </blockquote>
          <p className="text-white/35 text-sm leading-relaxed max-w-[280px]">
            A trusted platform connecting families with compassionate service
            providers across Rwanda.
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 sm:px-12 bg-[#f5f5f5]">
        {/* Mobile logo */}
        <Link href="/" className="flex items-center gap-2.5 mb-10 lg:hidden">
          <div className="bg-white rounded-full p-1 shadow-sm">
            <Image
              src="/icon.png"
              alt="Amahoro"
              width={36}
              height={36}
              className="w-8 h-8"
            />
          </div>
          <span className="font-serif text-[#2e2e2e] text-xl tracking-wide">
            Amahoro
          </span>
        </Link>

        <div className="w-full max-w-md">
          <h1 className="font-serif text-[2rem] text-[#1a1a1a] mb-1.5 leading-tight">
            Welcome back
          </h1>
          <p className="text-[#2e2e2e]/45 text-sm mb-9">
            Sign in to your account to continue
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-[10px] font-medium tracking-[0.15em] uppercase text-[#2e2e2e]/50 mb-2"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded px-4 py-3 text-sm text-[#1a1a1a] placeholder-[#2e2e2e]/25 focus:outline-none focus:border-[#2e2e2e]"
                placeholder="you@example.com"
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-[10px] font-medium tracking-[0.15em] uppercase text-[#2e2e2e]/50 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded px-4 py-3 pr-11 text-sm text-[#1a1a1a] placeholder-[#2e2e2e]/25 focus:outline-none focus:border-[#2e2e2e]"
                  placeholder="••••••••"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-[#2e2e2e]/35 hover:text-[#2e2e2e]"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <Icon
                    icon={
                      showPassword ? "mdi:eye-off-outline" : "mdi:eye-outline"
                    }
                    width={18}
                  />
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 text-red-600 bg-red-50 border border-red-100 rounded px-4 py-3">
                <Icon
                  icon="mdi:alert-circle-outline"
                  width={17}
                  className="mt-0.5 flex-shrink-0"
                />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full py-3 text-sm tracking-wide disabled:opacity-60 mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Icon icon="mdi:loading" width={18} className="animate-spin" />
                  Signing in…
                </span>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-[#2e2e2e]/40">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="text-[#2e2e2e] hover:underline font-medium"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
