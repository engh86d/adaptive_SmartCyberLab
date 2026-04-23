import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import {
  Shield,
  CheckCircle2,
  XCircle,
  Mail,
  RefreshCw,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export default function VerifyEmail() {
  const [, navigate] = useLocation();
  const [status, setStatus] = useState<
    "loading" | "success" | "error" | "idle"
  >("idle");
  const [message, setMessage] = useState("");
  const [resendEmail, setResendEmail] = useState("");
  const [resending, setResending] = useState(false);

  const searchParams = new URLSearchParams(window.location.search);
  const token = searchParams.get("token");

  useEffect(() => {
    if (token) verifyToken(token);
  }, [token]);

  const verifyToken = async (t: string) => {
    setStatus("loading");
    try {
      const res = await fetch(
        `/api/auth/verify-email?token=${encodeURIComponent(t)}`
      );
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("success");
        setMessage(data.message || "Email verified successfully!");
        toast.success("Email verified! You can now use all features.");
      } else {
        setStatus("error");
        setMessage(data.error || "Invalid or expired verification link.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resendEmail) {
      toast.error("Please enter your email address");
      return;
    }
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resendEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Verification email sent!");
      } else {
        toast.error(data.error || "Failed to resend email");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#0B1F3A] via-[#142C4F] via-40% to-[#6B1FB5]">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full opacity-10 animate-pulse bg-cyan-300 blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full opacity-10 animate-pulse bg-violet-500 blur-3xl [animation-delay:1s]" />
      </div>

      <div className="relative z-10 w-full max-w-md mx-4">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-300 transition-colors mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back to Home</span>
        </button>

        <div className="rounded-2xl p-8 backdrop-blur-xl bg-[#0B1F3A]/80 border border-cyan-300/20 shadow-2xl shadow-cyan-400/10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 bg-cyan-400/10 border-2 border-cyan-300/30">
              <Shield className="w-8 h-8 text-cyan-300" />
            </div>
            <h1 className="text-xl font-bold text-white">Email Verification</h1>
          </div>

          {status === "loading" && (
            <div className="text-center py-8">
              <Loader2 className="w-12 h-12 text-cyan-300 animate-spin mx-auto mb-4" />
              <p className="text-[#C9D4E2]">Verifying your email...</p>
            </div>
          )}

          {status === "success" && (
            <div className="text-center py-4">
              <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-emerald-400/10 border-2 border-emerald-300/40">
                <CheckCircle2 className="w-10 h-10 text-emerald-300" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">
                Email Verified!
              </h2>
              <p className="text-[#C9D4E2] mb-8">{message}</p>
              <button
                className="cyber-btn w-full"
                onClick={() => navigate("/dashboard")}
              >
                Go to Dashboard
              </button>
            </div>
          )}

          {status === "error" && (
            <div className="text-center py-4">
              <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-red-400/10 border-2 border-red-300/40">
                <XCircle className="w-10 h-10 text-red-300" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">
                Verification Failed
              </h2>
              <p className="text-[#C9D4E2] mb-6">{message}</p>

              <div className="p-5 rounded-xl mb-6 bg-cyan-500/5 border border-cyan-300/20">
                <p className="text-sm text-[#C9D4E2] mb-4">
                  Request a new verification link:
                </p>
                <form onSubmit={handleResend} className="space-y-3">
                  <input
                    type="email"
                    value={resendEmail}
                    onChange={e => setResendEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-cyan-300/50 bg-white/5 border border-cyan-300/20"
                  />
                  <button
                    type="submit"
                    disabled={resending}
                    className="w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] bg-gradient-to-r from-cyan-300 to-cyan-400 text-[#0B1F3A]"
                  >
                    {resending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <RefreshCw className="w-5 h-5" />
                        Resend Verification Email
                      </>
                    )}
                  </button>
                </form>
              </div>

              <Link
                href="/login"
                className="text-cyan-300 hover:underline text-sm"
              >
                Back to Login
              </Link>
            </div>
          )}

          {status === "idle" && !token && (
            <div className="text-center py-4">
              <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-cyan-400/10 border-2 border-cyan-300/30">
                <Mail className="w-10 h-10 text-cyan-300" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">
                Check Your Email
              </h2>
              <p className="text-[#C9D4E2] mb-6">
                We sent a verification link to your email address. Please check
                your inbox and click the link to verify your account.
              </p>

              <div className="p-5 rounded-xl mb-6 bg-cyan-500/5 border border-cyan-300/20">
                <p className="text-sm text-[#C9D4E2] mb-4">
                  Didn't receive the email? Resend it:
                </p>
                <form onSubmit={handleResend} className="space-y-3">
                  <input
                    type="email"
                    value={resendEmail}
                    onChange={e => setResendEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-cyan-300/50 bg-white/5 border border-cyan-300/20"
                  />
                  <button
                    type="submit"
                    disabled={resending}
                    className="w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] bg-gradient-to-r from-cyan-300 to-cyan-400 text-[#0B1F3A]"
                  >
                    {resending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <RefreshCw className="w-5 h-5" />
                        Resend Verification Email
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="flex justify-center gap-4 text-sm">
                <Link href="/login" className="text-cyan-300 hover:underline">
                  Back to Login
                </Link>
                <span className="text-gray-600">•</span>
                <Link
                  href="/dashboard"
                  className="text-gray-400 hover:text-cyan-300"
                >
                  Skip for now
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
