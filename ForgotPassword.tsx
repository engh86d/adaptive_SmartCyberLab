import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Shield, Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPassword() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setSent(true);
        toast.success(data.message || "Password reset email sent!");
      } else {
        toast.error(data.error || "Failed to send reset email");
      }
    } catch {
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
          onClick={() => navigate("/login")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-300 transition-colors mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back to Login</span>
        </button>

        <div className="rounded-2xl p-8 backdrop-blur-xl bg-[#0B1F3A]/80 border border-cyan-300/20 shadow-2xl shadow-cyan-400/10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 bg-cyan-400/10 border-2 border-cyan-300/30">
              <Shield className="w-8 h-8 text-cyan-300" />
            </div>
            <h1 className="text-xl font-bold text-white">Forgot Password</h1>
          </div>

          {sent ? (
            <div className="text-center py-4">
              <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-emerald-400/10 border-2 border-emerald-300/40">
                <CheckCircle2 className="w-10 h-10 text-emerald-300" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">
                Check Your Email
              </h2>
              <p className="text-[#C9D4E2] mb-8">
                If <strong className="text-cyan-300">{email}</strong> is
                registered, you&apos;ll receive a password reset link shortly.
              </p>
              <Link href="/login" className="cyber-btn block text-center">
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="text-[#C9D4E2] text-sm">
                Enter your email address and we&apos;ll send you a link to reset
                your password.
              </p>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-cyan-300/50 bg-white/5 border border-cyan-300/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl text-base font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] mt-2 bg-gradient-to-r from-cyan-300 to-cyan-400 text-[#0B1F3A]"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Mail className="w-5 h-5" />
                    Send Reset Link
                  </>
                )}
              </button>

              <div className="text-center">
                <Link
                  href="/login"
                  className="text-cyan-300 hover:underline text-sm"
                >
                  Remember your password? Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
