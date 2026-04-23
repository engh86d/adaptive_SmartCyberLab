import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import {
  Shield,
  Database,
  Network,
  Search,
  ArrowLeft,
  Lock,
  ArrowRight,
} from "lucide-react";

const SQL_IMG =
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80";
const NET_IMG =
  "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80";
const FOR_IMG =
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80";

const categoryImages: Record<string, string> = {
  "SQL Injection": SQL_IMG,
  "Network Security": NET_IMG,
  "Digital Forensics": FOR_IMG,
};

const categoryIcons: Record<string, React.ReactNode> = {
  "SQL Injection": <Database className="w-7 h-7" />,
  "Network Security": <Network className="w-7 h-7" />,
  "Digital Forensics": <Search className="w-7 h-7" />,
};

const categoryLevels: Record<string, string> = {
  "SQL Injection": "Beginner → Advanced",
  "Network Security": "Intermediate",
  "Digital Forensics": "Advanced",
};

const categoryDescriptions: Record<string, string> = {
  "SQL Injection":
    "Master SQL injection techniques from basic authentication bypass to advanced blind injection and WAF evasion. Learn to identify and exploit database vulnerabilities.",
  "Network Security":
    "Analyze network traffic, detect intrusions, and understand protocol-level attacks. From HTTP analysis to APT traffic detection.",
  "Digital Forensics":
    "Investigate security incidents, analyze logs, and reconstruct attack timelines. Build skills in evidence collection and forensic analysis.",
};

const categoryTheme: Record<
  string,
  {
    border: string;
    hoverGlow: string;
    topGlow: string;
    badge: string;
    iconWrap: string;
    titleGlow: string;
    cta: string;
  }
> = {
  "SQL Injection": {
    border: "border-[rgba(239,68,68,0.25)]",
    hoverGlow: "hover:shadow-[0_24px_64px_rgba(239,68,68,0.35)]",
    topGlow:
      "bg-[linear-gradient(90deg,_transparent,_rgba(239,68,68,1),_transparent)]",
    badge:
      "border-[rgba(239,68,68,0.55)] bg-[rgba(239,68,68,0.13)] text-[#EF4444]",
    iconWrap:
      "border-[rgba(239,68,68,0.5)] bg-[rgba(239,68,68,0.12)] text-[#EF4444]",
    titleGlow: "drop-shadow-[0_0_20px_rgba(239,68,68,0.6)]",
    cta: "text-[#EF4444]",
  },
  "Network Security": {
    border: "border-[rgba(16,185,129,0.25)]",
    hoverGlow: "hover:shadow-[0_24px_64px_rgba(16,185,129,0.35)]",
    topGlow:
      "bg-[linear-gradient(90deg,_transparent,_rgba(16,185,129,1),_transparent)]",
    badge:
      "border-[rgba(16,185,129,0.55)] bg-[rgba(16,185,129,0.13)] text-[#10B981]",
    iconWrap:
      "border-[rgba(16,185,129,0.5)] bg-[rgba(16,185,129,0.12)] text-[#10B981]",
    titleGlow: "drop-shadow-[0_0_20px_rgba(16,185,129,0.6)]",
    cta: "text-[#10B981]",
  },
  "Digital Forensics": {
    border: "border-[rgba(245,158,11,0.25)]",
    hoverGlow: "hover:shadow-[0_24px_64px_rgba(245,158,11,0.35)]",
    topGlow:
      "bg-[linear-gradient(90deg,_transparent,_rgba(245,158,11,1),_transparent)]",
    badge:
      "border-[rgba(245,158,11,0.55)] bg-[rgba(245,158,11,0.13)] text-[#F59E0B]",
    iconWrap:
      "border-[rgba(245,158,11,0.5)] bg-[rgba(245,158,11,0.12)] text-[#F59E0B]",
    titleGlow: "drop-shadow-[0_0_20px_rgba(245,158,11,0.6)]",
    cta: "text-[#F59E0B]",
  },
};

export default function Categories() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const { data: categories, isLoading } = trpc.categories.list.useQuery();

  if (!isAuthenticated && !loading) {
    window.location.href = "/login";
    return null;
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#0B1F3A_0%,_#142C4F_40%,_#1a1a4e_70%,_#6B1FB5_100%)]">
      <div className="sticky top-0 z-50 border-b border-[rgba(0,245,255,0.1)] bg-[rgba(11,31,58,0.92)] backdrop-blur-[24px]">
        <div className="container flex h-16 items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="text-gray-400 transition-colors hover:text-[#00F5FF]"
            aria-label="Back to home"
            title="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[linear-gradient(135deg,_#00F5FF,_#6B1FB5)]">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-white font-['Orbitron']">
              Adaptive Cyber Lab
            </span>
          </div>
          <div className="flex-1" />
          <button
            className="rounded-lg border border-[rgba(0,245,255,0.2)] bg-[rgba(0,245,255,0.08)] px-4 py-2 text-sm font-medium text-[#00F5FF] transition-all hover:scale-105"
            onClick={() => navigate("/dashboard")}
          >
            Dashboard
          </button>
        </div>
      </div>

      <div className="container py-16">
        <div className="mb-14 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[rgba(0,245,255,0.25)] bg-[rgba(0,245,255,0.08)] px-4 py-2 text-sm font-semibold text-[#00F5FF]">
            <Shield className="w-4 h-4" />
            Choose Your Challenge Track
          </div>
          <h1 className="mb-4 text-4xl font-extrabold text-white md:text-5xl font-['Orbitron']">
            Security{" "}
            <span className="bg-[linear-gradient(135deg,_#00F5FF_0%,_#8B5CF6_55%,_#D946EF_100%)] bg-clip-text text-transparent">
              Challenges
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-[#C9D4E2]">
            Select a cybersecurity domain to begin your adaptive learning
            journey. Each category contains challenges across Easy, Medium, and
            Hard levels.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#00F5FF] border-t-transparent" />
          </div>
        ) : (
          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
            {categories?.map(cat => {
              const img = categoryImages[cat.name];
              const icon = categoryIcons[cat.name] || (
                <Lock className="w-7 h-7" />
              );
              const level = categoryLevels[cat.name] || "All Levels";
              const desc = categoryDescriptions[cat.name] || cat.description;
              const theme = categoryTheme[cat.name] || {
                border: "border-[rgba(0,245,255,0.25)]",
                hoverGlow: "hover:shadow-[0_24px_64px_rgba(0,245,255,0.35)]",
                topGlow:
                  "bg-[linear-gradient(90deg,_transparent,_rgba(0,245,255,1),_transparent)]",
                badge:
                  "border-[rgba(0,245,255,0.55)] bg-[rgba(0,245,255,0.13)] text-[#00F5FF]",
                iconWrap:
                  "border-[rgba(0,245,255,0.5)] bg-[rgba(0,245,255,0.12)] text-[#00F5FF]",
                titleGlow: "drop-shadow-[0_0_20px_rgba(0,245,255,0.6)]",
                cta: "text-[#00F5FF]",
              };

              return (
                <div
                  key={cat.id}
                  className={`group relative h-[460px] cursor-pointer overflow-hidden rounded-2xl border shadow-[0_12px_48px_rgba(0,0,0,0.5)] transition-all duration-300 hover:-translate-y-2 hover:scale-[1.04] ${theme.border} ${theme.hoverGlow}`}
                  onClick={() => navigate(`/placement/${cat.id}`)}
                >
                  {img && (
                    <img
                      src={img}
                      alt={cat.name}
                      className="absolute inset-0 h-full w-full object-cover brightness-[0.65] saturate-[1.3] transition-transform duration-700 group-hover:scale-110"
                    />
                  )}

                  <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.04)_0%,rgba(0,0,0,0.22)_35%,rgba(0,0,0,0.85)_100%)]" />
                  <div
                    className={`absolute left-0 right-0 top-0 h-1 rounded-t-2xl ${theme.topGlow}`}
                  />

                  <div className="absolute right-4 top-4">
                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur-[12px] ${theme.badge}`}
                    >
                      {level}
                    </span>
                  </div>

                  <div className="absolute left-4 top-4">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur-[8px] ${theme.iconWrap}`}
                    >
                      {icon}
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3
                      className={`mb-2 text-2xl font-extrabold text-white font-['Orbitron'] ${theme.titleGlow}`}
                    >
                      {cat.name}
                    </h3>

                    <p className="mb-4 text-sm leading-relaxed text-[rgba(255,255,255,0.82)]">
                      {desc}
                    </p>

                    <div className="mb-4 flex gap-2">
                      {(["Easy", "Medium", "Hard"] as const).map(lvl => (
                        <span
                          key={lvl}
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                            lvl === "Easy"
                              ? "border-[rgba(16,185,129,0.4)] bg-[rgba(16,185,129,0.2)] text-[#10B981]"
                              : lvl === "Medium"
                                ? "border-[rgba(245,158,11,0.4)] bg-[rgba(245,158,11,0.2)] text-[#F59E0B]"
                                : "border-[rgba(239,68,68,0.4)] bg-[rgba(239,68,68,0.2)] text-[#EF4444]"
                          }`}
                        >
                          {lvl}
                        </span>
                      ))}
                      <span className="ml-auto text-xs font-semibold text-[rgba(255,255,255,0.6)]">
                        {cat.totalQuestions} Questions
                      </span>
                    </div>

                    <div
                      className={`flex items-center gap-2 text-sm font-bold ${theme.cta}`}
                    >
                      Start Challenge
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-2" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
