// @ts-nocheck
import { useAuth } from "@/_core/hooks/useAuth";
// biome-ignore-all lint/nursery/noInlineStyles: Dynamic theme requires runtime inline styles for dark/light mode
import { useLocation, Link } from "wouter";
import {
  Shield,
  ChevronRight,
  Github,
  Twitter,
  Linkedin,
  Mail,
  Menu,
  X,
  Building2,
  Cpu,
  Sparkles,
  Sun,
  Moon,
  Database,
  Network,
  Search,
  ArrowRight,
  Star,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";

/* ─── Animated Particle Background ─────────────────────────────────────────── */
function ParticleBackground({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const color = dark ? "0,245,255" : "0,100,200";
    const particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      size: Math.random() * 1.8 + 0.5,
      opacity: Math.random() * 0.45 + 0.1,
    }));
    let id: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color},${p.opacity})`;
        ctx.fill();
        particles.forEach((p2, j) => {
          if (i >= j) return;
          const d = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${color},${0.07 * (1 - d / 130)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      id = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
    };
  }, [dark]);
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
}

/* ─── Stat Counter with animation ──────────────────────────────────────────── */
function StatCounter({
  value,
  label,
  color,
  ready,
}: {
  value: number;
  label: string;
  color: string;
  ready: boolean;
}) {
  const [displayed, setDisplayed] = useState(0);
  const [animated, setAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ready || animated) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setAnimated(true);
        let start = 0;
        const step = Math.max(1, Math.ceil(value / 60));
        const timer = setInterval(() => {
          start = Math.min(start + step, value);
          setDisplayed(start);
          if (start >= value) clearInterval(timer);
        }, 20);
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, ready, animated]);
  return (
    <div ref={ref} className="text-center">
      <div
        className="text-3xl font-extrabold"
        style={{
          color,
          fontFamily: "'Exo 2'",
          textShadow: `0 0 16px ${color}70`,
        }}
      >
        {ready ? displayed.toLocaleString() : "—"}
      </div>
      <div className="text-xs mt-1" style={{ color: "#9CA3AF" }}>
        {label}
      </div>
    </div>
  );
}

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { data: leaderboard } = trpc.dashboard.leaderboard.useQuery({
    limit: 5,
  });
  const { data: publicStats, isSuccess: statsReady } =
    trpc.dashboard.publicStats.useQuery();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dark, setDark] = useState(true);

  const bg = dark ? "#0a0e1a" : "#f0f4ff";
  const bgCard = dark ? "rgba(13,24,46,0.85)" : "rgba(255,255,255,0.9)";
  const bgSection2 = dark ? "#0d1220" : "#e8eeff";
  const textMain = dark ? "#ffffff" : "#0a0e1a";
  const textSub = dark ? "#9CA3AF" : "#4B5563";
  const accent = "#00F5FF";
  const accent2 = "#8B5CF6";
  const borderColor = dark ? "rgba(0,245,255,0.12)" : "rgba(0,100,200,0.15)";
  const navBg = dark ? "rgba(10,14,26,0.94)" : "rgba(240,244,255,0.94)";
  const heroBg = dark
    ? "linear-gradient(135deg, #0a0e1a 0%, #0d1a2e 35%, #1a1040 65%, #3a0870 100%)"
    : "linear-gradient(135deg, #e8f0ff 0%, #d0e4ff 35%, #c4b5fd 65%, #a78bfa 100%)";

  // Scroll reveal
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries =>
        entries.forEach(
          e => e.isIntersecting && e.target.classList.add("scroll-visible")
        ),
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );
    document.querySelectorAll(".scroll-reveal").forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const NAV_LOGO =
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663159969357/ykAZGZCBQRHkYfmE.png";
  const BRAIN_IMG =
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663159969357/dtHTpshHDOhoPuju.png";

  const SQL_IMG =
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663159969357/WPerSUZwHhgcWMGT.png";
  const NET_IMG =
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663159969357/lnlbhMQilOoAThKU.png";
  const FOR_IMG =
    "https://files.manuscdn.com/user_upload_by_module/session_file/310519663159969357/bKshjIoAPMcvslzd.png";

  const categories = [
    {
      icon: <Database className="w-8 h-8" />,
      img: SQL_IMG,
      name: "SQL Injection",
      color: "#EF4444",
      desc: "Master database attack and defense techniques",
      level: "Beginner → Advanced",
      id: 1,
    },
    {
      icon: <Network className="w-8 h-8" />,
      img: NET_IMG,
      name: "Network Security",
      color: "#10B981",
      desc: "Explore network protocols, firewalls, and intrusion detection",
      level: "Intermediate",
      id: 2,
    },
    {
      icon: <Search className="w-8 h-8" />,
      img: FOR_IMG,
      name: "Digital Forensics",
      color: "#F59E0B",
      desc: "Investigate cyber incidents and recover digital evidence",
      level: "Advanced",
      id: 3,
    },
  ];

  return (
    <div
      className="min-h-screen transition-colors duration-500"
      style={{ background: bg, color: textMain }}
    >
      {/* ── Navigation ───────────────────────────────────────────────────────── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-colors duration-500"
        style={{
          background: navBg,
          backdropFilter: "blur(24px)",
          borderBottom: `1px solid ${borderColor}`,
        }}
      >
        <div className="container flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <img
                  src={NAV_LOGO}
                  alt="Logo"
                  className="w-11 h-11 object-contain transition-transform group-hover:scale-110"
                  style={{ filter: `drop-shadow(0 0 10px ${accent}80)` }}
                />
              </div>
              <div className="flex flex-col leading-tight">
                <span
                  className="text-base font-extrabold"
                  style={{
                    color: accent,
                    fontFamily: "'Exo 2', sans-serif",
                    letterSpacing: "0.04em",
                  }}
                >
                  Adaptive
                </span>
                <span
                  className="text-sm font-bold"
                  style={{
                    color: dark ? "#ffffff" : "#1e1b4b",
                    fontFamily: "'Exo 2', sans-serif",
                  }}
                >
                  Cyber Lab
                </span>
              </div>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-7">
            {[
              { label: "Home", href: "/" },
              { label: "Challenges", href: "/categories" },
              { label: "Dashboard", href: "/dashboard" },
              { label: "About", href: "/about" },
              { label: "Contact", href: "/contact" },
            ].map(({ label, href }) => (
              <Link key={label} href={href}>
                <span
                  className="text-sm font-medium transition-all cursor-pointer hover:text-[#00F5FF] relative group"
                  style={{ color: label === "Home" ? accent : textSub }}
                >
                  {label}
                  {label === "Home" && (
                    <span
                      className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full"
                      style={{ background: accent }}
                    />
                  )}
                  <span
                    className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full scale-x-0 group-hover:scale-x-100 transition-transform origin-left"
                    style={{ background: accent }}
                  />
                </span>
              </Link>
            ))}
          </div>

          {/* Right: theme toggle + auth button */}
          <div className="flex items-center gap-3">
            {/* Dark/Light toggle */}
            <button
              onClick={() => setDark(!dark)}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{
                background: dark
                  ? "rgba(0,245,255,0.08)"
                  : "rgba(0,100,200,0.08)",
                border: `1px solid ${borderColor}`,
              }}
              title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {dark ? (
                <Sun className="w-4 h-4" style={{ color: "#FFD700" }} />
              ) : (
                <Moon className="w-4 h-4" style={{ color: "#8B5CF6" }} />
              )}
            </button>

            {isAuthenticated ? (
              <>
                {user?.role === "admin" && (
                  <button
                    className="hidden md:inline-flex text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:scale-105"
                    style={{
                      background: "rgba(139,92,246,0.12)",
                      border: "1px solid rgba(139,92,246,0.3)",
                      color: accent2,
                    }}
                    onClick={() => navigate("/admin")}
                  >
                    Admin
                  </button>
                )}
                <button
                  className="cyber-btn text-sm"
                  onClick={() => navigate("/dashboard")}
                >
                  Dashboard
                </button>
              </>
            ) : (
              <Link href="/login">
                <span
                  className="px-5 py-2 rounded-full text-sm font-semibold transition-all hover:scale-105 cursor-pointer inline-block"
                  style={{
                    border: `1px solid ${accent}60`,
                    color: accent,
                    background: dark
                      ? "rgba(0,245,255,0.05)"
                      : "rgba(0,100,200,0.05)",
                  }}
                >
                  Login
                </span>
              </Link>
            )}

            {/* Mobile hamburger */}
            <button
              className="md:hidden transition-colors"
              style={{ color: textSub }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div
            className="md:hidden py-4 px-6 space-y-3 transition-colors duration-300"
            style={{ background: navBg, borderTop: `1px solid ${borderColor}` }}
          >
            {[
              { label: "Home", href: "/" },
              { label: "Challenges", href: "/categories" },
              { label: "Dashboard", href: "/dashboard" },
              { label: "About", href: "/about" },
              { label: "Contact", href: "/contact" },
            ].map(({ label, href }) => (
              <Link key={label} href={href}>
                <span
                  className="block text-sm font-medium py-1 cursor-pointer"
                  style={{ color: label === "Home" ? accent : textSub }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {label}
                </span>
              </Link>
            ))}
          </div>
        )}
      </nav>

      {/* ── Hero Section ─────────────────────────────────────────────────────── */}
      <section
        className="relative min-h-screen flex items-center pt-16 overflow-hidden"
        style={{ background: heroBg }}
      >
        <ParticleBackground dark={dark} />

        <div className="container relative z-10 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <div className="space-y-6">
              {/* Badge */}
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[0.95rem] font-semibold"
                style={{
                  background: dark
                    ? "rgba(0,245,255,0.08)"
                    : "rgba(0,100,200,0.08)",
                  border: `1px solid ${accent}30`,
                  color: accent,
                }}
              >
                <Zap className="w-4 h-4" />
                AI-Powered Adaptive Learning Platform
              </div>

              {/* Main title */}
              <h1
                className="text-[2.4rem] md:text-[3.2rem] lg:text-[3.8rem] font-extrabold leading-none tracking-tight"
                style={{ fontFamily: "Orbitron, 'Exo 2', sans-serif" }}
              >
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${accent} 0%, ${accent2} 55%, #D946EF 100%)`,
                  }}
                >
                  Adaptive
                </span>
                <br />
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${accent2} 0%, #D946EF 55%, ${accent} 100%)`,
                  }}
                >
                  Cyber Lab
                </span>
              </h1>

              {/* Subtitle */}
              <h2
                className="text-[1.9rem] md:text-[2.3rem] font-bold leading-snug"
                style={{ color: textMain }}
              >
                Master Cybersecurity{" "}
                <span style={{ color: accent }}>Through Adaptive Learning</span>
              </h2>

              <p
                className="text-[1.05rem] leading-[1.7] max-w-md"
                style={{ color: textSub }}
              >
                Personalized challenges that adapt to your skill level in
                real-time, powered by{" "}
                <span style={{ color: accent, fontWeight: 600 }}>
                  Random Forest AI
                </span>{" "}
                to guide your cybersecurity journey.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-wrap gap-4 pt-2">
                {isAuthenticated ? (
                  <button
                    className="cyber-btn text-base flex items-center gap-2"
                    onClick={() => navigate("/categories")}
                  >
                    Start Learning <ChevronRight className="w-5 h-5" />
                  </button>
                ) : (
                  <Link href="/register">
                    <span className="cyber-btn text-base flex items-center gap-2 cursor-pointer inline-flex">
                      Start Learning <ChevronRight className="w-5 h-5" />
                    </span>
                  </Link>
                )}
                <button
                  className="px-6 py-3 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                  style={{
                    background: dark
                      ? "rgba(255,255,255,0.05)"
                      : "rgba(0,0,0,0.05)",
                    border: `1px solid ${borderColor}`,
                    color: textMain,
                  }}
                  onClick={() => navigate("/categories")}
                >
                  View Challenges
                </button>
              </div>

              {/* Stats row */}
              <div
                className="flex flex-wrap gap-8 pt-4 border-t"
                style={{ borderColor }}
              >
                <StatCounter
                  value={publicStats?.totalQuestions ?? 1440}
                  label="Total Questions"
                  color={accent}
                  ready={statsReady}
                />
                <StatCounter
                  value={publicStats?.totalCategories ?? 3}
                  label="Categories"
                  color={accent2}
                  ready={statsReady}
                />
                <StatCounter
                  value={publicStats?.totalUsers ?? 0}
                  label="Students"
                  color="#D946EF"
                  ready={statsReady}
                />
                <StatCounter
                  value={publicStats?.totalAttempts ?? 0}
                  label="Attempts"
                  color={accent}
                  ready={statsReady}
                />
              </div>
            </div>

            {/* Right: Brain illustration */}
            <div className="flex justify-center items-center">
              <div className="relative w-full max-w-lg">
                {/* Glow rings */}
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${accent}20 0%, transparent 70%)`,
                    filter: "blur(50px)",
                    transform: "scale(1.2)",
                  }}
                />
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${accent2}15 0%, transparent 60%)`,
                    filter: "blur(40px)",
                    transform: "scale(0.9) translate(20%, 10%)",
                  }}
                />
                <img
                  src={BRAIN_IMG}
                  alt="Cybersecurity AI"
                  className="w-full object-contain relative animate-logo-pulse"
                  style={{
                    filter: dark
                      ? "drop-shadow(0 0 30px rgba(0,245,255,0.25))"
                      : "drop-shadow(0 0 30px rgba(0,100,200,0.2))",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0" style={{ zIndex: 2 }}>
          <svg
            viewBox="0 0 1440 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
            style={{ display: "block", width: "100%", height: "60px" }}
          >
            <path
              d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z"
              fill={bgSection2}
            />
          </svg>
        </div>
      </section>

      {/* ── Feature Cards ────────────────────────────────────────────────────── */}
      <section
        className="py-20 relative scroll-reveal"
        style={{ background: bgSection2 }}
      >
        <div className="container">
          <div className="text-center mb-12">
            <h2
              className="text-[2.2rem] font-bold mb-3"
              style={{ color: textMain }}
            >
              Why <span style={{ color: accent }}>Adaptive Cyber Lab</span>?
            </h2>
            <p
              className="text-[1.05rem] leading-[1.7] max-w-lg mx-auto"
              style={{ color: textSub }}
            >
              Three pillars that make our platform unique in cybersecurity
              education
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Cpu className="w-9 h-9" />,
                title: "Adaptive Difficulty",
                color: accent,
                desc: "Challenges automatically adjust based on your real-time performance and progress, ensuring continuous growth without frustration.",
                href: "/features/adaptive-difficulty",
              },
              {
                icon: <Building2 className="w-9 h-9" />,
                title: "Real-World Scenarios",
                color: "#10B981",
                desc: "Immerse yourself in authentic, hands-on labs simulating current cybersecurity threats and corporate environments.",
                href: "/features/real-world-scenarios",
              },
              {
                icon: <Sparkles className="w-9 h-9" />,
                title: "AI-Powered Recommendations",
                color: accent2,
                desc: "Random Forest ML engine analyzes 19 performance features to recommend your next challenge with precision.",
                href: "/features/ai-recommendations",
              },
            ].map((f, i) => (
              <Link key={i} href={f.href}>
                <div
                  className="p-7 rounded-2xl transition-all duration-300 hover:scale-[1.03] hover:-translate-y-1 group cursor-pointer"
                  style={{
                    background: bgCard,
                    border: `1px solid ${f.color}20`,
                    boxShadow: `0 4px 24px rgba(0,0,0,${dark ? 0.3 : 0.08})`,
                  }}
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                    style={{
                      background: `${f.color}12`,
                      border: `1px solid ${f.color}25`,
                      color: f.color,
                    }}
                  >
                    {f.icon}
                  </div>
                  <h3
                    className="text-xl font-bold mb-3"
                    style={{ color: textMain }}
                  >
                    {f.title}
                  </h3>
                  <p
                    className="text-[1.05rem] leading-[1.7]"
                    style={{ color: textSub }}
                  >
                    {f.desc}
                  </p>
                  <div
                    className="mt-4 flex items-center gap-1 text-sm font-semibold"
                    style={{ color: f.color }}
                  >
                    Learn more{" "}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Challenge Categories ─────────────────────────────────────────────── */}
      <section
        className="py-20 relative scroll-reveal"
        style={{ background: bg }}
      >
        <div className="container">
          <div className="text-center mb-12">
            <h2
              className="text-[2.2rem] font-bold mb-3"
              style={{ color: textMain }}
            >
              Security <span style={{ color: accent }}>Challenges</span>
            </h2>
            <p
              className="text-[1.05rem] leading-[1.7] max-w-lg mx-auto"
              style={{ color: textSub }}
            >
              Three comprehensive challenge tracks designed to build real-world
              security skills
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {categories.map((cat, i) => (
              <div
                key={i}
                className="relative rounded-2xl overflow-hidden cursor-pointer group"
                style={{
                  height: "420px",
                  boxShadow: `0 12px 48px rgba(0,0,0,${dark ? 0.55 : 0.18})`,
                  border: `1px solid ${cat.color}40`,
                  transition:
                    "transform 0.35s cubic-bezier(.22,.68,0,1.2), box-shadow 0.35s ease",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.transform =
                    "scale(1.04) translateY(-8px)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow =
                    `0 24px 64px ${cat.color}40`;
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.transform =
                    "scale(1) translateY(0)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow =
                    `0 12px 48px rgba(0,0,0,${dark ? 0.55 : 0.18})`;
                }}
                onClick={() => navigate(`/placement/${cat.id}`)}
              >
                {/* Full-card background image */}
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  style={{ filter: "brightness(0.7) saturate(1.3)" }}
                />

                {/* Gradient overlay — dark at bottom for text readability */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.25) 40%, rgba(0,0,0,0.82) 100%)`,
                  }}
                />

                {/* Colored glow at top edge */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${cat.color}, transparent)`,
                  }}
                />

                {/* Level badge — top right */}
                <div className="absolute top-4 right-4">
                  <span
                    className="text-xs px-3 py-1.5 rounded-full font-bold"
                    style={{
                      background: `${cat.color}25`,
                      color: cat.color,
                      border: `1px solid ${cat.color}60`,
                      backdropFilter: "blur(12px)",
                      WebkitBackdropFilter: "blur(12px)",
                    }}
                  >
                    {cat.level}
                  </span>
                </div>

                {/* Icon — top left */}
                <div className="absolute top-4 left-4">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{
                      background: `${cat.color}20`,
                      border: `1px solid ${cat.color}50`,
                      color: cat.color,
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {cat.icon}
                  </div>
                </div>

                {/* Bottom text content */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3
                    className="text-2xl font-extrabold mb-2"
                    style={{
                      color: "#ffffff",
                      textShadow: `0 0 20px ${cat.color}80`,
                      fontFamily: "Orbitron, 'Exo 2', sans-serif",
                    }}
                  >
                    {cat.name}
                  </h3>
                  <p
                    className="text-sm leading-relaxed mb-4"
                    style={{ color: "rgba(255,255,255,0.82)" }}
                  >
                    {cat.desc}
                  </p>
                  <div
                    className="flex items-center gap-2 text-sm font-bold"
                    style={{ color: cat.color }}
                  >
                    Start Challenge
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Dashboard Preview ────────────────────────────────────────────────── */}
      <section
        className="py-20 relative scroll-reveal"
        style={{ background: bgSection2 }}
      >
        <div className="container">
          <div className="text-center mb-12">
            <h2
              className="text-[2.2rem] font-bold mb-3"
              style={{ color: textMain }}
            >
              Your Learning <span style={{ color: accent }}>Dashboard</span>
            </h2>
            <p
              className="text-[1.05rem] leading-[1.7]"
              style={{ color: textSub }}
            >
              Track your progress, performance, and compete with others
            </p>
          </div>

          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: bgCard,
              border: `1px solid ${borderColor}`,
              boxShadow: `0 8px 48px rgba(0,0,0,${dark ? 0.4 : 0.1})`,
            }}
          >
            <div className="grid lg:grid-cols-3 gap-0">
              {/* Progress ring */}
              <div
                className="p-8 flex flex-col items-center justify-center"
                style={{ borderRight: `1px solid ${borderColor}` }}
              >
                <div className="relative w-44 h-44 mb-5">
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    <circle
                      cx="100"
                      cy="100"
                      r="82"
                      fill="none"
                      stroke={
                        dark ? "rgba(0,245,255,0.08)" : "rgba(0,100,200,0.08)"
                      }
                      strokeWidth="12"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="82"
                      fill="none"
                      stroke={accent}
                      strokeWidth="12"
                      strokeDasharray={`${2 * Math.PI * 82 * 0.75} ${2 * Math.PI * 82 * 0.25}`}
                      strokeDashoffset={2 * Math.PI * 82 * 0.25}
                      strokeLinecap="round"
                      transform="rotate(-90 100 100)"
                      style={{ filter: `drop-shadow(0 0 8px ${accent}60)` }}
                    />
                    <text
                      x="100"
                      y="92"
                      textAnchor="middle"
                      fill={accent}
                      fontSize="34"
                      fontWeight="bold"
                      fontFamily="'Exo 2'"
                    >
                      75%
                    </text>
                    <text
                      x="100"
                      y="118"
                      textAnchor="middle"
                      fill={textSub}
                      fontSize="13"
                    >
                      Completed
                    </text>
                  </svg>
                </div>
                <div className="text-center space-y-2 w-full">
                  <div
                    className="text-xl font-bold"
                    style={{ color: textMain, fontFamily: "'Exo 2'" }}
                  >
                    Level 5
                  </div>
                  <div className="text-sm" style={{ color: textSub }}>
                    Total points:{" "}
                    <span className="font-semibold" style={{ color: accent }}>
                      15,420
                    </span>
                  </div>
                  <div
                    className="mt-3 p-3 rounded-xl text-left"
                    style={{
                      background: dark
                        ? "rgba(0,245,255,0.04)"
                        : "rgba(0,100,200,0.04)",
                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <div className="text-xs mb-1" style={{ color: textSub }}>
                      Current Path
                    </div>
                    <div
                      className="text-sm font-medium"
                      style={{ color: textMain }}
                    >
                      Ethical Hacking Fundamentals
                    </div>
                    <div
                      className="text-xs mt-2 mb-1"
                      style={{ color: textSub }}
                    >
                      Next Module
                    </div>
                    <div
                      className="text-sm font-medium"
                      style={{ color: accent }}
                    >
                      Network Security Basics
                    </div>
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div
                className="p-8"
                style={{ borderRight: `1px solid ${borderColor}` }}
              >
                <h3
                  className="text-sm font-semibold mb-2"
                  style={{ color: textMain }}
                >
                  Monthly Performance
                </h3>
                <div className="flex items-center gap-4 mb-4">
                  <span
                    className="flex items-center gap-1.5 text-xs"
                    style={{ color: textSub }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: accent }}
                    ></span>
                    Challenges Solved
                  </span>
                  <span
                    className="flex items-center gap-1.5 text-xs"
                    style={{ color: textSub }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: accent2 }}
                    ></span>
                    Accuracy Rate
                  </span>
                </div>
                <svg viewBox="0 0 380 190" className="w-full">
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={accent} stopOpacity="0.25" />
                      <stop offset="100%" stopColor={accent} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[0, 47, 94, 141, 188].map(y => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="380"
                      y2={y}
                      stroke={
                        dark ? "rgba(0,245,255,0.04)" : "rgba(0,0,0,0.05)"
                      }
                      strokeWidth="1"
                    />
                  ))}
                  <polygon
                    points="20,155 70,135 120,115 170,95 220,75 270,85 320,55 370,35 370,190 20,190"
                    fill="url(#g1)"
                  />
                  <polyline
                    points="20,155 70,135 120,115 170,95 220,75 270,85 320,55 370,35"
                    fill="none"
                    stroke={accent}
                    strokeWidth="2.5"
                    style={{ filter: `drop-shadow(0 0 5px ${accent}60)` }}
                  />
                  <polyline
                    points="20,135 70,125 120,105 170,115 220,85 270,65 320,75 370,45"
                    fill="none"
                    stroke={accent2}
                    strokeWidth="2"
                    strokeDasharray="7,3"
                    style={{ filter: `drop-shadow(0 0 4px ${accent2}60)` }}
                  />
                  {[
                    [20, 155],
                    [70, 135],
                    [120, 115],
                    [170, 95],
                    [220, 75],
                    [270, 85],
                    [320, 55],
                    [370, 35],
                  ].map(([x, y], i) => (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r="4"
                      fill={accent}
                      style={{ filter: `drop-shadow(0 0 4px ${accent}80)` }}
                    />
                  ))}
                  {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"].map(
                    (m, i) => (
                      <text
                        key={m}
                        x={20 + i * 50}
                        y="188"
                        textAnchor="middle"
                        fill={textSub}
                        fontSize="9"
                      >
                        {m}
                      </text>
                    )
                  )}
                </svg>
              </div>

              {/* Activities + Leaderboard */}
              <div className="p-8 space-y-6">
                <div>
                  <h3
                    className="text-sm font-semibold mb-3"
                    style={{ color: textMain }}
                  >
                    Recent Activities
                  </h3>
                  <div className="space-y-2">
                    {[
                      {
                        text: "SQL Injection Defense",
                        sub: "Completed 2h ago",
                        status: "Done",
                        color: "#10B981",
                      },
                      {
                        text: "Phishing Simulation",
                        sub: "In Progress",
                        status: "Active",
                        color: "#F59E0B",
                      },
                      {
                        text: "Firewall Configuration",
                        sub: "Completed 1d ago",
                        status: "Done",
                        color: "#10B981",
                      },
                    ].map((a, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2.5 rounded-xl"
                        style={{
                          background: dark
                            ? "rgba(0,245,255,0.03)"
                            : "rgba(0,0,0,0.03)",
                        }}
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2
                            className="w-4 h-4 flex-shrink-0"
                            style={{ color: a.color }}
                          />
                          <div>
                            <div
                              className="text-xs font-medium"
                              style={{ color: textMain }}
                            >
                              {a.text}
                            </div>
                            <div
                              className="text-[10px]"
                              style={{ color: textSub }}
                            >
                              {a.sub}
                            </div>
                          </div>
                        </div>
                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                          style={{ background: `${a.color}15`, color: a.color }}
                        >
                          {a.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3
                    className="text-sm font-semibold mb-3"
                    style={{ color: textMain }}
                  >
                    <Star
                      className="w-4 h-4 inline mr-1"
                      style={{ color: "#FFD700" }}
                    />
                    Leaderboard
                  </h3>
                  <div className="space-y-2">
                    {(leaderboard && leaderboard.length > 0
                      ? leaderboard
                      : [
                          { name: "Ahmed", totalPoints: 2450 },
                          { name: "Sara", totalPoints: 2100 },
                          { name: "Omar", totalPoints: 1850 },
                        ]
                    )
                      .slice(0, 3)
                      .map((p: any, i: number) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 p-2.5 rounded-xl"
                          style={{
                            background: dark
                              ? "rgba(0,245,255,0.03)"
                              : "rgba(0,0,0,0.03)",
                          }}
                        >
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{
                              background:
                                i === 0
                                  ? "linear-gradient(135deg,#FFD700,#FFA500)"
                                  : i === 1
                                    ? "linear-gradient(135deg,#C0C0C0,#A0A0A0)"
                                    : "linear-gradient(135deg,#CD7F32,#A0522D)",
                              color: "#0B1F3A",
                            }}
                          >
                            {i + 1}
                          </div>
                          <div
                            className="flex-1 text-xs font-medium truncate"
                            style={{ color: textMain }}
                          >
                            {p.name || "Student"}
                          </div>
                          <div
                            className="text-xs font-semibold"
                            style={{ color: accent }}
                          >
                            {(p.totalPoints || 0).toLocaleString()}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────────── */}
      <section
        className="py-20 relative scroll-reveal"
        style={{ background: bg }}
      >
        <div className="container">
          <div className="text-center mb-14">
            <h2
              className="text-[2.2rem] font-bold mb-3"
              style={{ color: textMain }}
            >
              How It <span style={{ color: accent }}>Works</span>
            </h2>
            <p
              className="text-[1.05rem] leading-[1.7] max-w-md mx-auto"
              style={{ color: textSub }}
            >
              Four simple steps to master cybersecurity with our adaptive system
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 relative">
            {/* Connector line */}
            <div
              className="hidden md:block absolute top-8 left-[12.5%] right-[12.5%] h-0.5"
              style={{
                background: `linear-gradient(90deg, ${accent}40, ${accent2}40, ${accent}40)`,
              }}
            />

            {[
              {
                step: "01",
                title: "Choose Category",
                desc: "SQL Injection, Network Security, or Digital Forensics",
                icon: <Shield className="w-5 h-5" />,
              },
              {
                step: "02",
                title: "Placement Test",
                desc: "5 diagnostic questions to find your optimal starting level",
                icon: <Search className="w-5 h-5" />,
              },
              {
                step: "03",
                title: "Adaptive Challenge",
                desc: "10 questions tailored to your skill with real-time tracking",
                icon: <Zap className="w-5 h-5" />,
              },
              {
                step: "04",
                title: "ML Prediction",
                desc: "Random Forest AI analyzes 19 features to guide your next step",
                icon: <Sparkles className="w-5 h-5" />,
              },
            ].map((item, i) => (
              <div key={i} className="text-center group">
                <div
                  className="w-16 h-16 rounded-2xl mx-auto mb-5 flex flex-col items-center justify-center transition-all group-hover:scale-110 group-hover:-translate-y-1 relative z-10"
                  style={{
                    background: bgCard,
                    border: `2px solid ${accent}30`,
                    boxShadow: `0 4px 20px rgba(0,0,0,${dark ? 0.3 : 0.1})`,
                  }}
                >
                  <div style={{ color: accent }}>{item.icon}</div>
                  <div
                    className="text-xs font-bold mt-0.5"
                    style={{ color: accent, fontFamily: "'Exo 2'" }}
                  >
                    {item.step}
                  </div>
                </div>
                <h3
                  className="text-lg font-bold mb-2"
                  style={{ color: textMain }}
                >
                  {item.title}
                </h3>
                <p
                  className="text-[0.95rem] leading-[1.7]"
                  style={{ color: textSub }}
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ──────────────────────────────────────────────────────── */}
      <section
        className="py-24 relative scroll-reveal overflow-hidden"
        style={{
          background: dark
            ? "linear-gradient(135deg, #0a0e1a 0%, #1a1040 50%, #3a0870 100%)"
            : "linear-gradient(135deg, #e8f0ff 0%, #c4b5fd 50%, #a78bfa 100%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at center, ${accent}08 0%, transparent 70%)`,
          }}
        />
        <div className="container text-center relative z-10">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[0.95rem] font-semibold mb-6"
            style={{
              background: `${accent}12`,
              border: `1px solid ${accent}30`,
              color: accent,
            }}
          >
            <Star className="w-4 h-4" /> Join 1,000+ cybersecurity students
          </div>
          <h2
            className="text-[2.2rem] md:text-[2.5rem] font-bold mb-4"
            style={{ color: textMain }}
          >
            Ready to Begin Your{" "}
            <span style={{ color: accent }}>Cybersecurity Journey</span>?
          </h2>
          <p
            className="text-[1.05rem] leading-[1.7] mb-10 max-w-xl mx-auto"
            style={{ color: textSub }}
          >
            Master cybersecurity at your own pace with AI-powered adaptive
            challenges that grow with you.
          </p>
          {isAuthenticated ? (
            <button
              className="cyber-btn text-lg px-10 py-4"
              onClick={() => navigate("/categories")}
            >
              Start Training Now{" "}
              <ChevronRight className="w-5 h-5 inline ml-1" />
            </button>
          ) : (
            <Link href="/register">
              <span className="cyber-btn text-lg px-10 py-4 cursor-pointer inline-block">
                Get Started Free{" "}
                <ChevronRight className="w-5 h-5 inline ml-1" />
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer
        style={{
          background: dark ? "#060a14" : "#1e1b4b",
          borderTop: `1px solid ${borderColor}`,
        }}
      >
        <div className="container py-14">
          <div className="grid md:grid-cols-4 gap-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={NAV_LOGO}
                  alt="Logo"
                  className="w-11 h-11 object-contain"
                  style={{ filter: `drop-shadow(0 0 8px ${accent}80)` }}
                />
                <div className="flex flex-col leading-tight">
                  <span
                    className="text-base font-extrabold"
                    style={{ color: accent, fontFamily: "'Exo 2'" }}
                  >
                    Adaptive
                  </span>
                  <span
                    className="text-sm font-bold text-white"
                    style={{ fontFamily: "'Exo 2'" }}
                  >
                    Cyber Lab
                  </span>
                </div>
              </div>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "#9CA3AF" }}
              >
                Empowering the next generation of cybersecurity professionals
                with adaptive, AI-driven learning experiences.
              </p>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Company</h4>
              <div className="space-y-2.5">
                {[
                  { label: "About Us", href: "/about" },
                  { label: "Challenges", href: "/categories" },
                  { label: "Dashboard", href: "/dashboard" },
                  { label: "Contact", href: "/contact" },
                ].map(item => (
                  <Link key={item.label} href={item.href}>
                    <span
                      className="block text-xs hover:text-[#00F5FF] transition-colors cursor-pointer"
                      style={{ color: "#9CA3AF" }}
                    >
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Resources */}
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">
                Resources
              </h4>
              <div className="space-y-2.5">
                {["Help Center", "Documentation", "Community", "FAQs"].map(
                  item => (
                    <div
                      key={item}
                      className="text-xs hover:text-[#00F5FF] transition-colors cursor-pointer"
                      style={{ color: "#9CA3AF" }}
                    >
                      {item}
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm">Contact</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Mail
                    className="w-4 h-4 flex-shrink-0"
                    style={{ color: accent }}
                  />
                  <span className="text-xs" style={{ color: "#9CA3AF" }}>
                    info@adaptivecyberlab.com
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield
                    className="w-4 h-4 flex-shrink-0"
                    style={{ color: accent }}
                  />
                  <span className="text-xs" style={{ color: "#9CA3AF" }}>
                    AIU — American International University, Kuwait
                  </span>
                </div>
                <div className="flex gap-3 mt-4">
                  {[Linkedin, Twitter, Github].map((Icon, i) => (
                    <div
                      key={i}
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:text-[#00F5FF] hover:scale-110 transition-all cursor-pointer"
                      style={{
                        background: "rgba(0,245,255,0.05)",
                        border: "1px solid rgba(0,245,255,0.1)",
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div
            className="mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs"
            style={{
              borderTop: "1px solid rgba(0,245,255,0.08)",
              color: "#6B7280",
            }}
          >
            <p>&copy; 2025 Adaptive Cyber Lab. All rights reserved.</p>
            <div className="flex gap-4">
              <span className="hover:text-[#00F5FF] cursor-pointer transition-colors">
                Privacy Policy
              </span>
              <span className="hover:text-[#00F5FF] cursor-pointer transition-colors">
                Terms of Service
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
