import { useState, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  Building2,
  Shield,
  Database,
  Network,
  Search,
  Lock,
  AlertTriangle,
  Globe,
  Server,
  Eye,
  FileSearch,
} from "lucide-react";

export default function RealWorldScenarios() {
  const [dark, setDark] = useState(true);
  const { data: publicStats } = trpc.dashboard.publicStats.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();

  useEffect(() => {
    const saved = localStorage.getItem("cyberlab-theme");
    if (saved) setDark(saved === "dark");
  }, []);

  const bg = dark ? "#0a0e1a" : "#f0f4ff";
  const bgCard = dark ? "rgba(13,24,46,0.9)" : "rgba(255,255,255,0.95)";
  const bgSection = dark ? "#0d1220" : "#e8eeff";
  const textMain = dark ? "#ffffff" : "#0a0e1a";
  const textSub = dark ? "#9CA3AF" : "#4B5563";
  const accent = "#10B981";
  const accentCyan = "#00F5FF";
  const border = dark ? "rgba(16,185,129,0.15)" : "rgba(16,185,129,0.2)";
  const totalQuestions = publicStats?.totalQuestions ?? 0;
  const totalCategories =
    publicStats?.totalCategories ?? categories?.length ?? 0;
  const perTrackCount =
    totalQuestions > 0 && totalCategories > 0
      ? Math.round(totalQuestions / totalCategories)
      : 0;

  const categoryNames = (categories ?? []).map(
    (category: any) => category.name
  );

  const tracks = [
    {
      icon: <Database className="w-8 h-8" />,
      title: categoryNames[0] || "SQL Injection",
      color: "#EF4444",
      badge:
        perTrackCount > 0
          ? `${perTrackCount.toLocaleString()} Challenges`
          : "Challenges",
      desc: "Master the most common web vulnerability. From basic UNION attacks to blind injection, error-based extraction, and advanced bypass techniques.",
      scenarios: [
        "Login bypass attacks",
        "Data extraction via UNION",
        "Blind boolean injection",
        "Time-based blind SQLi",
        "WAF bypass techniques",
        "Second-order injection",
      ],
    },
    {
      icon: <Network className="w-8 h-8" />,
      title: categoryNames[1] || "Network Security",
      color: "#3B82F6",
      badge:
        perTrackCount > 0
          ? `${perTrackCount.toLocaleString()} Challenges`
          : "Challenges",
      desc: "Understand how networks are attacked and defended. Covers packet analysis, port scanning, man-in-the-middle attacks, and intrusion detection.",
      scenarios: [
        "Port scanning & enumeration",
        "ARP spoofing & MITM",
        "Packet capture analysis",
        "Firewall rule exploitation",
        "DNS poisoning",
        "Network traffic anomalies",
      ],
    },
    {
      icon: <Search className="w-8 h-8" />,
      title: categoryNames[2] || "Digital Forensics",
      color: "#F59E0B",
      badge:
        perTrackCount > 0
          ? `${perTrackCount.toLocaleString()} Challenges`
          : "Challenges",
      desc: "Learn to investigate cyber incidents like a professional. Analyze logs, recover deleted files, trace attacker footprints, and build evidence chains.",
      scenarios: [
        "Log analysis & timeline",
        "File system forensics",
        "Memory dump analysis",
        "Steganography detection",
        "Malware artifact analysis",
        "Chain of custody procedures",
      ],
    },
  ];

  const environments = [
    {
      icon: <Globe className="w-5 h-5" />,
      title: "Web Application Labs",
      desc: "Simulated vulnerable web apps based on OWASP Top 10 vulnerabilities",
    },
    {
      icon: <Server className="w-5 h-5" />,
      title: "Network Simulation",
      desc: "Virtual network environments with real traffic patterns and live attack maps",
    },
    {
      icon: <FileSearch className="w-5 h-5" />,
      title: "Forensic Workstations",
      desc: "Pre-configured investigation environments with real forensic artifacts",
    },
    {
      icon: <Eye className="w-5 h-5" />,
      title: "Live Threat Intelligence",
      desc: "Real-time attack map showing global cybersecurity incidents as they happen",
    },
    {
      icon: <Lock className="w-5 h-5" />,
      title: "Capture The Flag",
      desc: "CTF-style challenges at higher levels with hidden flags and complex puzzles",
    },
    {
      icon: <AlertTriangle className="w-5 h-5" />,
      title: "Incident Response",
      desc: "Simulated breach scenarios requiring rapid investigation and containment",
    },
  ];

  return (
    <div
      style={{
        background: bg,
        minHeight: "100vh",
        color: textMain,
        fontFamily: "'Exo 2', sans-serif",
      }}
    >
      {/* Nav */}
      <nav
        style={{
          background: dark ? "rgba(10,14,26,0.95)" : "rgba(240,244,255,0.95)",
          borderBottom: `1px solid ${border}`,
          backdropFilter: "blur(12px)",
        }}
        className="sticky top-0 z-50 px-6 py-4 flex items-center gap-4"
      >
        <Link href="/">
          <button
            className="flex items-center gap-2 text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: accent }}
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </button>
        </Link>
        <span style={{ color: textSub }}>|</span>
        <span className="text-sm font-semibold" style={{ color: textMain }}>
          Real-World Scenarios
        </span>
      </nav>

      {/* Hero */}
      <section
        className="py-20 px-6 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${dark ? "#0a0e1a" : "#e8eeff"} 0%, ${dark ? "#071a12" : "#d0f0e8"} 100%)`,
        }}
      >
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6"
            style={{
              background: `${accent}15`,
              border: `1px solid ${accent}30`,
              color: accent,
            }}
          >
            <Building2 className="w-10 h-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            <span style={{ color: accent }}>Real-World</span> Scenarios
          </h1>
          <p
            className="text-lg leading-relaxed max-w-2xl mx-auto"
            style={{ color: textSub }}
          >
            Every challenge in Adaptive CyberLab is designed to reflect actual
            threats that organizations face today. You are not solving textbook
            problems — you are practicing the same techniques used by real
            attackers and defenders in corporate environments worldwide.
          </p>
        </div>
        <div
          className="absolute top-10 right-10 w-64 h-64 rounded-full opacity-5"
          style={{ background: accent, filter: "blur(60px)" }}
        />
        <div
          className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-5"
          style={{ background: accentCyan, filter: "blur(50px)" }}
        />
      </section>

      {/* Three Tracks */}
      <section className="py-16 px-6" style={{ background: bgSection }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            Three <span style={{ color: accent }}>Challenge Tracks</span>
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            {perTrackCount > 0
              ? `Each track covers a critical domain with about ${perTrackCount.toLocaleString()} real-world challenges`
              : "Each track covers a critical domain of cybersecurity"}
          </p>

          <div className="flex flex-col gap-8">
            {tracks.map((track, i) => (
              <div
                key={i}
                className="p-7 rounded-2xl"
                style={{
                  background: bgCard,
                  border: `1px solid ${track.color}25`,
                  boxShadow: `0 4px 24px ${track.color}10`,
                }}
              >
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-shrink-0">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center"
                      style={{
                        background: `${track.color}15`,
                        color: track.color,
                        border: `1px solid ${track.color}25`,
                      }}
                    >
                      {track.icon}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3
                        className="text-xl font-bold"
                        style={{ color: textMain }}
                      >
                        {track.title}
                      </h3>
                      <span
                        className="text-xs font-bold px-2 py-1 rounded-full"
                        style={{
                          background: `${track.color}20`,
                          color: track.color,
                        }}
                      >
                        {track.badge}
                      </span>
                    </div>
                    <p
                      className="text-sm leading-relaxed mb-4"
                      style={{ color: textSub }}
                    >
                      {track.desc}
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {track.scenarios.map((s, j) => (
                        <div
                          key={j}
                          className="flex items-center gap-2 text-xs"
                          style={{ color: textSub }}
                        >
                          <div
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ background: track.color }}
                          />
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lab Environments */}
      <section className="py-16 px-6" style={{ background: bg }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            Lab <span style={{ color: accent }}>Environments</span>
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            Immersive environments that simulate real corporate and enterprise
            settings
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {environments.map((env, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl transition-all duration-300 hover:scale-[1.02]"
                style={{ background: bgCard, border: `1px solid ${border}` }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background: `${accent}15`,
                      color: accent,
                      border: `1px solid ${accent}25`,
                    }}
                  >
                    {env.icon}
                  </div>
                  <div>
                    <h3
                      className="font-bold text-sm mb-1"
                      style={{ color: textMain }}
                    >
                      {env.title}
                    </h3>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: textSub }}
                    >
                      {env.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Real-World Matters */}
      <section className="py-16 px-6" style={{ background: bgSection }}>
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2
                className="text-3xl font-bold mb-4"
                style={{ color: textMain }}
              >
                Why <span style={{ color: accent }}>Real-World</span> Matters
              </h2>
              <p
                className="text-sm leading-relaxed mb-4"
                style={{ color: textSub }}
              >
                Traditional cybersecurity education relies on theory and
                textbook examples. But real attackers don't follow textbooks.
                They exploit misconfigurations, chain vulnerabilities, and adapt
                to defenses in real time.
              </p>
              <p
                className="text-sm leading-relaxed mb-4"
                style={{ color: textSub }}
              >
                Our scenarios are built from real incident reports, CVE
                databases, and penetration testing methodologies used by
                professional security teams at Fortune 500 companies.
              </p>
              <p className="text-sm leading-relaxed" style={{ color: textSub }}>
                When you complete a challenge here, you have practiced a
                technique that has been used in actual breaches — giving you the
                muscle memory to recognize and respond to these threats in a
                professional setting.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  value:
                    totalQuestions > 0 ? totalQuestions.toLocaleString() : "-",
                  label: "Real-World Challenges",
                  color: "#EF4444",
                },
                {
                  value: totalCategories > 0 ? String(totalCategories) : "-",
                  label: "Security Domains",
                  color: "#3B82F6",
                },
                { value: "6", label: "Difficulty Levels", color: "#F59E0B" },
                { value: "100%", label: "Hands-On Practice", color: accent },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl text-center"
                  style={{
                    background: bgCard,
                    border: `1px solid ${stat.color}25`,
                  }}
                >
                  <div
                    className="text-2xl font-black mb-1"
                    style={{ color: stat.color }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-xs" style={{ color: textSub }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 text-center" style={{ background: bg }}>
        <h2 className="text-2xl font-bold mb-4" style={{ color: textMain }}>
          Start your hands-on journey today
        </h2>
        <p className="mb-8 text-sm" style={{ color: textSub }}>
          {totalQuestions > 0 && totalCategories > 0
            ? `${totalQuestions.toLocaleString()} real-world challenges across ${totalCategories} critical security domains`
            : "Hands-on challenges across critical security domains"}
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link href="/register">
            <button
              className="px-8 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
              style={{ background: accent, color: "#fff" }}
            >
              Start Practicing
            </button>
          </Link>
          <Link href="/">
            <button
              className="px-8 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 flex items-center gap-2"
              style={{
                background: "transparent",
                border: `1px solid ${border}`,
                color: textMain,
              }}
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
}
