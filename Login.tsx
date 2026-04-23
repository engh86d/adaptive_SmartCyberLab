import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  Shield,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ArrowLeft,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Login() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showVerifyNotice, setShowVerifyNotice] = useState(false);

  if (isAuthenticated && !loading) {
    navigate("/dashboard");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const contentType = res.headers.get("content-type") || "";
      const isJson = contentType.includes("application/json");
      const data = isJson ? await res.json() : null;

      if (!res.ok) {
        const fallbackMessage = isJson
          ? "Login failed"
          : "Login failed. Server returned an invalid response.";
        toast.error(data?.error || fallbackMessage);
        return;
      }

      if (data?.emailVerified === false) {
        setShowVerifyNotice(true);
        toast.warning("Please verify your email to unlock all features.");
      } else {
        toast.success("Login successful!");
      }
      window.location.href = "/dashboard";
    } catch (error) {
      console.error("[Login] Request failed", error);
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#0B1F3A] via-[#142C4F] via-40% to-[#6B1FB5]">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full opacity-10 animate-pulse bg-cyan-300 blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full opacity-10 animate-pulse bg-violet-500 blur-3xl [animation-delay:1s]" />
      </div>

      <div className="relative z-10 w-full max-w-md mx-4">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-300 transition-colors mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back to Home</span>
        </button>

        <div className="rounded-2xl p-8 backdrop-blur-xl animate-fadeInUp bg-[#0B1F3A]/80 border border-cyan-300/20 shadow-2xl shadow-cyan-400/10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-gradient-to-r from-cyan-300 to-violet-500">
              <Shield className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
            <p className="text-gray-400 mt-2 text-sm">
              Sign in to continue your cybersecurity journey
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-cyan-300/50 bg-white/5 border border-cyan-300/20"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-300">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-cyan-300 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-cyan-300/50 pr-12 bg-white/5 border border-cyan-300/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl text-base font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] bg-gradient-to-r from-cyan-300 to-cyan-400 text-[#0B1F3A]"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-[#0B1F3A] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </Button>
          </form>

          {showVerifyNotice && (
            <div className="mt-4 p-4 rounded-xl flex items-start gap-3 bg-amber-400/10 border border-amber-300/30">
              <Mail className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-amber-300 text-sm font-medium mb-1">
                  Email not verified
                </p>
                <p className="text-[#C9D4E2] text-xs">
                  Please check your inbox and verify your email.{" "}
                  <Link
                    href="/verify-email"
                    className="text-cyan-300 hover:underline"
                  >
                    Resend verification email
                  </Link>
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-cyan-300/20" />
            <span className="text-gray-500 text-xs">OR</span>
            <div className="flex-1 h-px bg-cyan-300/20" />
          </div>

          <div className="text-center">
            <p className="text-gray-400 text-sm">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="text-cyan-300 hover:underline font-medium inline-flex items-center gap-1"
              >
                <UserPlus className="w-4 h-4" />
                Create Account
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          Adaptive Cyber Lab — Secure Learning Platform
        </p>
      </div>
    </div>
  );
}
