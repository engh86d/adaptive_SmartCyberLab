import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Shield, Eye, EyeOff, Check, Loader2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Status = "idle" | "submitting" | "success" | "invalid";

export default function ResetPassword() {
  const [, navigate] = useLocation();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    if (!t) {
      setStatus("invalid");
      setErrorMsg("No reset token found in the link.");
    } else {
      setToken(t);
    }
  }, []);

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
    if (!password || !confirmPassword) {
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

    setStatus("submitting");
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("invalid");
        setErrorMsg(data.error || "Reset failed. The link may be invalid or expired.");
        return;
      }
      setStatus("success");
    } catch {
      setStatus("idle");
      toast.error("Network error. Please try again.");
    }
  };

  const bgStyle = {
    background: "linear-gradient(135deg, #0B1F3A 0%, #142C4F 40%, #1a1a4e 70%, #6B1FB5 100%)",
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={bgStyle}>
      {/* Background effects */}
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

      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="rounded-2xl p-8 backdrop-blur-xl animate-fadeInUp"
          style={{
            background: "rgba(11,31,58,0.85)",
            border: "1px solid rgba(0,245,255,0.15)",
            boxShadow: "0 0 40px rgba(0,245,255,0.05), 0 25px 50px rgba(0,0,0,0.3)",
          }}>

          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: "linear-gradient(135deg, #00F5FF, #6B1FB5)" }}>
              <Shield className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "Orbitron" }}>
              Reset Password
            </h1>
          </div>

          {/* Success */}
          {status === "success" && (
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
                style={{ background: "rgba(16,185,129,0.1)", border: "2px solid rgba(16,185,129,0.4)" }}>
                <CheckCircle className="w-8 h-8 text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-3">Password Updated!</h2>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Your password has been reset successfully. You can now log in with your new password.
              </p>
              <button
                onClick={() => navigate("/login")}
                className="w-full py-3 rounded-xl text-base font-semibold transition-all hover:scale-[1.02]"
                style={{ background: "linear-gradient(135deg, #00F5FF, #00C4CC)", color: "#0B1F3A" }}>
                Go to Login
              </button>
            </div>
          )}

          {/* Invalid token */}
          {status === "invalid" && (
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
                style={{ background: "rgba(239,68,68,0.1)", border: "2px solid rgba(239,68,68,0.4)" }}>
                <XCircle className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-3">Invalid Link</h2>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">{errorMsg}</p>
              <button
                onClick={() => navigate("/forgot-password")}
                className="w-full py-3 rounded-xl text-base font-semibold transition-all hover:scale-[1.02] mb-3"
                style={{ background: "linear-gradient(135deg, #00F5FF, #00C4CC)", color: "#0B1F3A" }}>
                Request new reset link
              </button>
              <button
                onClick={() => navigate("/login")}
                className="w-full py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-colors">
                Back to Login
              </button>
            </div>
          )}

          {/* Form */}
          {(status === "idle" || status === "submitting") && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-[#00F5FF]/50 pr-12"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(0,245,255,0.2)" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#00F5FF] transition-colors">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Confirm New Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 outline-none transition-all focus:ring-2 focus:ring-[#00F5FF]/50"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(0,245,255,0.2)" }}
                />
              </div>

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
                disabled={status === "submitting"}
                className="w-full py-3 rounded-xl text-base font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                style={{ background: "linear-gradient(135deg, #00F5FF, #00C4CC)", color: "#0B1F3A" }}>
                {status === "submitting" ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Set New Password"
                )}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
