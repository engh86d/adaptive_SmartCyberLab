import { useState, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  Cpu,
  TrendingUp,
  BarChart2,
  RefreshCw,
  CheckCircle,
  ChevronRight,
  Brain,
  Target,
  Zap,
  Award,
} from "lucide-react";

export default function AdaptiveDifficulty() {
  const [dark, setDark] = useState(true);
  const { data: publicStats } = trpc.dashboard.publicStats.useQuery();
  const { data: mlOverview } = trpc.dashboard.mlOverview.useQuery();

  useEffect(() => {
    const saved = localStorage.getItem("cyberlab-theme");
    if (saved) setDark(saved === "dark");
  }, []);

  const bg = dark ? "#0a0e1a" : "#f0f4ff";
  const bgCard = dark ? "rgba(13,24,46,0.9)" : "rgba(255,255,255,0.95)";
  const bgSection = dark ? "#0d1220" : "#e8eeff";
  const textMain = dark ? "#ffffff" : "#0a0e1a";
  const textSub = dark ? "#9CA3AF" : "#4B5563";
  const accent = "#00F5FF";
  const border = dark ? "rgba(0,245,255,0.15)" : "rgba(0,100,200,0.2)";
  const totalQuestions = publicStats?.totalQuestions ?? 0;
  const modelAccuracy =
    typeof mlOverview?.testAccuracy === "number"
      ? `${mlOverview.testAccuracy.toFixed(2)}%`
      : "-";
  const treeCount =
    typeof mlOverview?.nEstimators === "number" && mlOverview.nEstimators > 0
      ? String(mlOverview.nEstimators)
      : "-";

  const steps = [
    {
      icon: <Target className="w-6 h-6" />,
      title: "Placement Test",
      desc: "When you first join, you take a 5-question placement test. The system analyzes your answers to determine your starting level (1–6).",
    },
    {
      icon: <Brain className="w-6 h-6" />,
      title: "ML Analysis",
      desc: "After each challenge session, the model evaluates your performance signals including accuracy, speed, hint usage, and streak patterns.",
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Level Adjustment",
      desc: "Based on your score, the system recommends: Move Up (≥80%), Stay (60–79%), or Move Down (<60%). You can also override manually.",
    },
    {
      icon: <RefreshCw className="w-6 h-6" />,
      title: "Continuous Loop",
      desc: "Every session feeds new data into the model. The more you practice, the more personalized your learning path becomes.",
    },
  ];

  const levels = [
    {
      level: 1,
      name: "Beginner",
      color: "#10B981",
      desc: "Fundamental concepts, basic terminology, introductory scenarios",
    },
    {
      level: 2,
      name: "Elementary",
      color: "#3B82F6",
      desc: "Core techniques, guided walkthroughs, structured exercises",
    },
    {
      level: 3,
      name: "Intermediate",
      color: "#F59E0B",
      desc: "Real attack patterns, multi-step challenges, time pressure",
    },
    {
      level: 4,
      name: "Advanced",
      color: "#EF4444",
      desc: "Complex exploits, chained vulnerabilities, minimal hints",
    },
    {
      level: 5,
      name: "Expert",
      color: "#8B5CF6",
      desc: "CTF-style challenges, novel attack vectors, zero hints",
    },
    {
      level: 6,
      name: "Master",
      color: "#EC4899",
      desc: "Research-grade scenarios, cutting-edge threats, full autonomy",
    },
  ];

  const features = [
    {
      icon: <Zap className="w-5 h-5" />,
      text: "Real-time difficulty adjustment after every session",
    },
    {
      icon: <CheckCircle className="w-5 h-5" />,
      text: "No more wasting time on questions too easy or too hard",
    },
    {
      icon: <BarChart2 className="w-5 h-5" />,
      text: "19 performance features tracked for precise assessment",
    },
    {
      icon: <Award className="w-5 h-5" />,
      text: "Manual override — you always stay in control",
    },
    {
      icon: <Brain className="w-5 h-5" />,
      text: "Model retrains automatically as more data is collected",
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      text: "Separate difficulty tracks for each of 3 categories",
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
          Adaptive Difficulty
        </span>
      </nav>

      {/* Hero */}
      <section
        className="py-20 px-6 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${dark ? "#0a0e1a" : "#e8eeff"} 0%, ${dark ? "#0d1a2e" : "#dce8ff"} 100%)`,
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
            <Cpu className="w-10 h-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            <span style={{ color: accent }}>Adaptive</span> Difficulty
          </h1>
          <p
            className="text-lg leading-relaxed max-w-2xl mx-auto"
            style={{ color: textSub }}
          >
            Our platform never gives you the same experience twice. Every
            challenge session is analyzed by our machine learning engine to
            ensure you are always working at exactly the right level —
            challenging enough to grow, but never frustrating enough to quit.
          </p>
        </div>
        {/* Decorative circles */}
        <div
          className="absolute top-10 right-10 w-64 h-64 rounded-full opacity-5"
          style={{ background: accent, filter: "blur(60px)" }}
        />
        <div
          className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-5"
          style={{ background: "#8B5CF6", filter: "blur(50px)" }}
        />
      </section>

      {/* How It Works */}
      <section className="py-16 px-6" style={{ background: bgSection }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            How It <span style={{ color: accent }}>Works</span>
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            A continuous feedback loop that keeps you in the optimal learning
            zone
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {steps.map((step, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl flex gap-4"
                style={{ background: bgCard, border: `1px solid ${border}` }}
              >
                <div
                  className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{
                    background: `${accent}15`,
                    color: accent,
                    border: `1px solid ${accent}25`,
                  }}
                >
                  {step.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ background: `${accent}20`, color: accent }}
                    >
                      Step {i + 1}
                    </span>
                    <h3
                      className="font-bold text-base"
                      style={{ color: textMain }}
                    >
                      {step.title}
                    </h3>
                  </div>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: textSub }}
                  >
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Difficulty Levels */}
      <section className="py-16 px-6" style={{ background: bg }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            6 Difficulty <span style={{ color: accent }}>Levels</span>
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            From complete beginner to cybersecurity master — every level is
            designed with purpose
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {levels.map(lvl => (
              <div
                key={lvl.level}
                className="p-5 rounded-2xl transition-all duration-300 hover:scale-[1.02]"
                style={{
                  background: bgCard,
                  border: `1px solid ${lvl.color}30`,
                  boxShadow: `0 4px 20px ${lvl.color}10`,
                }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black"
                    style={{
                      background: `${lvl.color}20`,
                      color: lvl.color,
                      border: `1px solid ${lvl.color}30`,
                    }}
                  >
                    {lvl.level}
                  </div>
                  <div>
                    <div
                      className="text-xs font-semibold"
                      style={{ color: lvl.color }}
                    >
                      Level {lvl.level}
                    </div>
                    <div
                      className="font-bold text-sm"
                      style={{ color: textMain }}
                    >
                      {lvl.name}
                    </div>
                  </div>
                </div>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: textSub }}
                >
                  {lvl.desc}
                </p>
                {/* Progress bar visual */}
                <div
                  className="mt-3 h-1.5 rounded-full overflow-hidden"
                  style={{
                    background: dark
                      ? "rgba(255,255,255,0.08)"
                      : "rgba(0,0,0,0.08)",
                  }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(lvl.level / 6) * 100}%`,
                      background: lvl.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 px-6" style={{ background: bgSection }}>
        <div className="max-w-4xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            Key <span style={{ color: accent }}>Features</span>
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            What makes our adaptive system stand out
          </p>

          <div className="grid md:grid-cols-2 gap-4">
            {features.map((f, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-4 rounded-xl"
                style={{ background: bgCard, border: `1px solid ${border}` }}
              >
                <div className="flex-shrink-0 mt-0.5" style={{ color: accent }}>
                  {f.icon}
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: textMain }}
                >
                  {f.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section
        className="py-12 px-6"
        style={{
          background: `linear-gradient(135deg, ${dark ? "#0d1a2e" : "#dce8ff"} 0%, ${dark ? "#0a0e1a" : "#e8eeff"} 100%)`,
        }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: "6", label: "Difficulty Levels" },
              { value: treeCount, label: "Model Trees" },
              {
                value:
                  totalQuestions > 0 ? totalQuestions.toLocaleString() : "-",
                label: "Adaptive Questions",
              },
              { value: modelAccuracy, label: "Model Accuracy" },
            ].map((stat, i) => (
              <div key={i}>
                <div
                  className="text-3xl font-black mb-1"
                  style={{ color: accent }}
                >
                  {stat.value}
                </div>
                <div className="text-xs font-medium" style={{ color: textSub }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 text-center" style={{ background: bg }}>
        <h2 className="text-2xl font-bold mb-4" style={{ color: textMain }}>
          Ready to experience adaptive learning?
        </h2>
        <p className="mb-8 text-sm" style={{ color: textSub }}>
          Join thousands of students who are growing at their own optimal pace
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link href="/register">
            <button
              className="px-8 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
              style={{ background: accent, color: "#0a0e1a" }}
            >
              Get Started Free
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
