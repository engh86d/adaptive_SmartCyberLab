import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Shield, Eye, EyeOff, UserPlus, LogIn, ArrowLeft, Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Register() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resending, setResending] = useState(false);

  // Redirect if already authenticated
  if (isAuthenticated && !loading) {
    navigate("/dashboard");
    return null;
  }

  const passwordChecks = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "One uppercase letter (A-Z)", valid: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)", valid: /[a-z]/.test(password) },
    { label: "One number (0-9)", valid: /[0-9]/.test(password) },
    { label: "One special character (!@#$%^&*)", valid: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) },
    { label: "Passwords match", valid: password.length > 0 && password === confirmPassword },
  ];
  const allPasswordValid = passwordChecks.every((c) => c.valid);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!allPasswordValid) {
      toast.error("Password does not meet all requirements");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Registration failed");
        return;
      }

      if (data.requiresVerification) {
        setRegisteredEmail(email);
        setVerificationSent(true);
        return;
      }

      // Fallback (e.g. first admin user without verification)
      if (data.isAdmin) {
        toast.success("Account created! You are the first user — assigned as Admin.");
      } else {
        toast.success("Account created successfully!");
      }
      window.location.href = "/dashboard";
    } catch (err) {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: registeredEmail }),
      });
      const data = await res.json();
      toast.success(data.message || "Verification email resent!");
    } catch {
      toast.error("Failed to resend. Please try again.");
    } finally {
      setResending(false);
    }
  };

  // ── Verification pending screen ──────────────────────────────────
  if (verificationSent) {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0B1F3A 0%, #142C4F 40%, #1a1a4e 70%, #6B1FB5 100%)" }}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-10 w-72 h-72 rounded-full opacity-10 animate-pulse"
            style={{ background: "radial-gradient(circle, #00F5FF, transparent)" }} />
          <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full opacity-10 animate-pulse"
            style={{ background: "radial-gradient(circle, #6B1FB5, transparent)", animationDelay: "1s" }} />
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: "linear-gradient(rgba(0,245,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.3) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }} />
        </div>
        <div className="relative z-10 w-full max-w-md mx-4 text-center">
          <div className="rounded-2xl p-10 backdrop-blur-xl animate-fadeInUp"
            style={{
              background: "rgba(11,31,58,0.85)",
              border: "1px solid rgba(0,245,255,0.2)",
              boxShadow: "0 0 60px rgba(0,245,255,0.08), 0 25px 50px rgba(0,0,0,0.4)",
            }}>
            {/* Animated email icon */}
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{
                background: "linear-gradient(135deg, rgba(0,245,255,0.15), rgba(107,31,181,0.15))",
                border: "2px solid rgba(0,245,255,0.35)",
                boxShadow: "0 0 30px rgba(0,245,255,0.15)",
              }}>
              <Mail className="w-9 h-9" style={{ color: "#00F5FF" }} />
            </div>

            <h2 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: "Orbitron" }}>
              Check your inbox!
            </h2>
            <p className="text-gray-400 mb-2 leading-relaxed text-sm">
              We sent a verification link to:
            </p>
            <p className="font-semibold text-lg mb-6" style={{ color: "#00F5FF" }}>
              {registeredEmail}
            </p>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Click the link in the email to verify your account and log in.
              The link expires in{" "}
              <span className="text-gray-300 font-medium">24 hours</span>.
            </p>

            <div className="space-y-3">
              <button
                onClick={handleResend}
                disabled={resending}
                className="w-full py-3 rounded-xl text-sm font-medium transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                style={{
                  background: "rgba(0,245,255,0.08)",
                  border: "1px solid rgba(0,245,255,0.3)",
                  color: "#00F5FF",
                }}>
                {resending ? (
                  <div className="w-4 h-4 border-2 border-[#00F5FF] border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Resend verification email"
                )}
              </button>
              <button
                onClick={() => navigate("/login")}
                className="w-full py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-colors">
                Back to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Registration form ────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0B1F3A 0%, #142C4F 40%, #1a1a4e 70%, #6B1FB5 100%)" }}>

      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full opacity-10 animate-pulse" style={{ background: "radial-gradient(circle, #00F5FF, transparent)" }} />
        <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full opacity-10 animate-pulse" style={{ background: "radial-gradient(circle, #6B1FB5, transparent)", animationDelay: "1s" }} />
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: "linear-gradient(rgba(0,245,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.3) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />
      </div>

      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Back button */}
        <button onClick={() => navigate("/")} className="flex items-center gap-2 text-gray-400 hover:text-[#00F5FF] transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm">Back to Home</span>
        </button>

        {/* Card */}
        <div className="rounded-2xl p-8 backdrop-blur-xl animate-fadeInUp"
          style={{
            background: "rgba(11,31,58,0.8)",
            border: "1px solid rgba(0,245,255,0.15)",
            boxShadow: "0 0 40px rgba(0,245,255,0.05), 0 25px 50px rgba(0,0,0,0.3)",
          }}>

          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "linear-gradient(135deg, #00F5FF, #6B1FB5)" }}>
              <Shield className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "Orbitron" }}>Create Account</h1>
            <p className="text-gray-400 mt-2 text-sm">Join the adaptive cybersecurity learning platform</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ahmed Al-Mutairi"
                className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-[#00F5FF]/50"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(0,245,255,0.2)",
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-[#00F5FF]/50"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(0,245,255,0.2)",
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-[#00F5FF]/50 pr-12"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(0,245,255,0.2)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#00F5FF] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-[#00F5FF]/50"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(0,245,255,0.2)",
                }}
              />
            </div>

            {/* Password strength indicators */}
            {password.length > 0 && (
              <div className="space-y-1.5">
                {passwordChecks.map((check, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <Check className={`w-3.5 h-3.5 ${check.valid ? "text-emerald-400" : "text-gray-500"}`} />
                    <span className={check.valid ? "text-emerald-400" : "text-gray-500"}>{check.label}</span>
                  </div>
                ))}
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl text-base font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] mt-2"
              style={{
                background: "linear-gradient(135deg, #00F5FF, #00C4CC)",
                color: "#0B1F3A",
              }}
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-[#0B1F3A] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  Create Account
                </>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px" style={{ background: "rgba(0,245,255,0.15)" }} />
            <span className="text-gray-500 text-xs">OR</span>
            <div className="flex-1 h-px" style={{ background: "rgba(0,245,255,0.15)" }} />
          </div>

          {/* Login link */}
          <div className="text-center">
            <p className="text-gray-400 text-sm">
              Already have an account?{" "}
              <Link href="/login" className="text-[#00F5FF] hover:underline font-medium inline-flex items-center gap-1">
                <LogIn className="w-4 h-4" />
                Sign In
              </Link>
            </p>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-gray-500 text-xs mt-6">
          First registered user will be assigned as Admin
        </p>
      </div>
    </div>
  );
}
