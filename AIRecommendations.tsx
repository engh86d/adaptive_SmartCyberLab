import { useState, useEffect } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  Sparkles,
  Brain,
  BarChart2,
  GitBranch,
  Layers,
  Activity,
  CheckCircle,
  TrendingUp,
  Cpu,
  Database,
  Zap,
} from "lucide-react";

const formatPercent = (value: number | null | undefined) =>
  typeof value === "number" && Number.isFinite(value)
    ? `${value.toFixed(2)}%`
    : "-";

const humanizeFeatureName = (feature: string) =>
  feature
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase());

export default function AIRecommendations() {
  const [dark, setDark] = useState(true);
  const { data: mlOverview, isLoading } = trpc.dashboard.mlOverview.useQuery();

  useEffect(() => {
    const saved = localStorage.getItem("cyberlab-theme");
    if (saved) setDark(saved === "dark");
  }, []);

  const bg = dark ? "#0a0e1a" : "#f0f4ff";
  const bgCard = dark ? "rgba(13,24,46,0.9)" : "rgba(255,255,255,0.95)";
  const bgSection = dark ? "#0d1220" : "#e8eeff";
  const textMain = dark ? "#ffffff" : "#0a0e1a";
  const textSub = dark ? "#9CA3AF" : "#4B5563";
  const accent = "#8B5CF6";
  const accentCyan = "#00F5FF";
  const border = dark ? "rgba(139,92,246,0.15)" : "rgba(139,92,246,0.2)";

  const features =
    mlOverview?.topFeatures?.map((feature: any) => ({
      name: humanizeFeatureName(feature.feature),
      importance: Math.round((feature.importance || 0) * 100),
      desc: "Importance score from the latest evaluated model run",
    })) ?? [];

  const modelStats = [
    {
      label: "Algorithm",
      value: mlOverview?.model || "Unknown",
      icon: <GitBranch className="w-5 h-5" />,
    },
    {
      label: "Decision Trees",
      value: mlOverview?.nEstimators ? `${mlOverview.nEstimators} Trees` : "-",
      icon: <Layers className="w-5 h-5" />,
    },
    {
      label: "Tracked Features",
      value: mlOverview?.topFeatures?.length
        ? `${mlOverview.topFeatures.length} Top Features`
        : "-",
      icon: <Activity className="w-5 h-5" />,
    },
    {
      label: "Training Samples",
      value: mlOverview?.totalSamples
        ? mlOverview.totalSamples.toLocaleString()
        : "-",
      icon: <Database className="w-5 h-5" />,
    },
    {
      label: "Test Accuracy",
      value: formatPercent(mlOverview?.testAccuracy),
      icon: <BarChart2 className="w-5 h-5" />,
    },
    {
      label: "Unseen Accuracy",
      value: formatPercent(mlOverview?.unseenAccuracy),
      icon: <CheckCircle className="w-5 h-5" />,
    },
  ];

  const recommendations = [
    {
      outcome: "Move Up ↑",
      condition: "Score ≥ 80%",
      color: "#10B981",
      desc: "You have mastered this level. The system promotes you to the next difficulty tier.",
    },
    {
      outcome: "Stay →",
      condition: "Score 60–79%",
      color: "#F59E0B",
      desc: "Good progress but more practice needed. Continue at the current level to solidify skills.",
    },
    {
      outcome: "Move Down ↓",
      condition: "Score < 60%",
      color: "#EF4444",
      desc: "The current level is too challenging. Drop down to build a stronger foundation first.",
    },
  ];

  const pipeline = [
    {
      step: "1",
      title: "Data Collection",
      desc: "Every answer, response time, hint request, and session metric is captured in real time",
      icon: <Database className="w-5 h-5" />,
    },
    {
      step: "2",
      title: "Feature Engineering",
      desc: "19 performance features are computed from raw interaction data",
      icon: <Activity className="w-5 h-5" />,
    },
    {
      step: "3",
      title: "Forest Voting",
      desc: "100 decision trees each cast a vote on the recommended level adjustment",
      icon: <GitBranch className="w-5 h-5" />,
    },
    {
      step: "4",
      title: "Majority Decision",
      desc: "The class with the most votes wins — this ensemble approach reduces overfitting",
      icon: <CheckCircle className="w-5 h-5" />,
    },
    {
      step: "5",
      title: "Recommendation",
      desc: "The final decision (Move Up / Stay / Move Down) is presented to the student",
      icon: <TrendingUp className="w-5 h-5" />,
    },
    {
      step: "6",
      title: "Auto-Retraining",
      desc: "When 100+ new samples accumulate, the model retrains automatically on live data",
      icon: <Zap className="w-5 h-5" />,
    },
  ];

  const comparisonRows = mlOverview?.modelComparison?.slice(0, 2) ?? [];
  const classificationRows = mlOverview?.classificationReport ?? [];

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
          AI-Powered Recommendations
        </span>
      </nav>

      {/* Hero */}
      <section
        className="py-20 px-6 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${dark ? "#0a0e1a" : "#e8eeff"} 0%, ${dark ? "#100a1a" : "#ede8ff"} 100%)`,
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
            <Sparkles className="w-10 h-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            <span style={{ color: accent }}>AI-Powered</span> Recommendations
          </h1>
          <p
            className="text-lg leading-relaxed max-w-2xl mx-auto"
            style={{ color: textSub }}
          >
            {mlOverview
              ? `At the heart of Adaptive CyberLab is the ${mlOverview.model} model, continuously evaluated on ${mlOverview.totalSamples.toLocaleString()} samples to drive the next recommendation for each learner.`
              : "Adaptive CyberLab uses a machine learning model to turn challenge performance into the next best recommendation for each learner."}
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

      {/* Model Stats */}
      <section className="py-16 px-6" style={{ background: bgSection }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            Model <span style={{ color: accent }}>Statistics</span>
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            {mlOverview
              ? `Loaded from the latest evaluation run${mlOverview.retrainedAt ? ` on ${new Date(mlOverview.retrainedAt).toLocaleDateString()}` : ""}`
              : "Current model metrics are unavailable."}
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {(isLoading ? [] : modelStats).map((stat, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl text-center transition-all duration-300 hover:scale-[1.02]"
                style={{ background: bgCard, border: `1px solid ${border}` }}
              >
                <div
                  className="flex justify-center mb-3"
                  style={{ color: accent }}
                >
                  {stat.icon}
                </div>
                <div
                  className="text-xl font-black mb-1"
                  style={{ color: accent }}
                >
                  {stat.value}
                </div>
                <div className="text-xs" style={{ color: textSub }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
          {!isLoading && !mlOverview && (
            <p className="text-center mt-6 text-sm" style={{ color: textSub }}>
              Model evaluation files were not available, so this page cannot
              show live metrics right now.
            </p>
          )}
        </div>
      </section>

      {/* ML Pipeline */}
      <section className="py-16 px-6" style={{ background: bg }}>
        <div className="max-w-5xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            How the <span style={{ color: accent }}>ML Pipeline</span> Works
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            From raw interaction data to a personalized recommendation in
            milliseconds
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pipeline.map((p, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl relative overflow-hidden transition-all duration-300 hover:scale-[1.02]"
                style={{ background: bgCard, border: `1px solid ${border}` }}
              >
                <div
                  className="absolute top-3 right-3 text-4xl font-black opacity-10"
                  style={{ color: accent }}
                >
                  {p.step}
                </div>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{
                    background: `${accent}15`,
                    color: accent,
                    border: `1px solid ${accent}25`,
                  }}
                >
                  {p.icon}
                </div>
                <h3
                  className="font-bold text-sm mb-2"
                  style={{ color: textMain }}
                >
                  {p.title}
                </h3>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: textSub }}
                >
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Importances */}
      <section className="py-16 px-6" style={{ background: bgSection }}>
        <div className="max-w-4xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            Top <span style={{ color: accent }}>Performance Features</span>
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            The most influential signals the model uses to assess your skill
            level
          </p>

          <div className="flex flex-col gap-3">
            {features.map(
              (
                f: { name: string; importance: number; desc: string },
                i: number
              ) => (
                <div
                  key={i}
                  className="p-4 rounded-xl"
                  style={{ background: bgCard, border: `1px solid ${border}` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span
                        className="font-semibold text-sm"
                        style={{ color: textMain }}
                      >
                        {f.name}
                      </span>
                      <span className="text-xs ml-2" style={{ color: textSub }}>
                        {f.desc}
                      </span>
                    </div>
                    <span
                      className="text-sm font-bold"
                      style={{ color: accent }}
                    >
                      {f.importance}%
                    </span>
                  </div>
                  <div
                    className="h-2 rounded-full overflow-hidden"
                    style={{
                      background: dark
                        ? "rgba(255,255,255,0.08)"
                        : "rgba(0,0,0,0.08)",
                    }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${f.importance}%`,
                        background: `linear-gradient(90deg, ${accent}, ${accentCyan})`,
                      }}
                    />
                  </div>
                </div>
              )
            )}
          </div>
          {features.length === 0 && !isLoading && (
            <p className="text-center text-sm mt-6" style={{ color: textSub }}>
              Feature importance data is not available for the latest run.
            </p>
          )}
        </div>
      </section>

      {/* Recommendation Types */}
      <section className="py-16 px-6" style={{ background: bg }}>
        <div className="max-w-4xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            Three <span style={{ color: accent }}>Recommendation Outcomes</span>
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            The model outputs one of three decisions after every challenge
            session
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            {recommendations.map((r, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl text-center transition-all duration-300 hover:scale-[1.03]"
                style={{
                  background: bgCard,
                  border: `1px solid ${r.color}30`,
                  boxShadow: `0 4px 20px ${r.color}10`,
                }}
              >
                <div
                  className="text-3xl font-black mb-2"
                  style={{ color: r.color }}
                >
                  {r.outcome}
                </div>
                <div
                  className="text-xs font-bold px-3 py-1 rounded-full inline-block mb-4"
                  style={{ background: `${r.color}20`, color: r.color }}
                >
                  {r.condition}
                </div>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: textSub }}
                >
                  {r.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Random Forest */}
      <section className="py-16 px-6" style={{ background: bgSection }}>
        <div className="max-w-4xl mx-auto">
          <h2
            className="text-3xl font-bold text-center mb-3"
            style={{ color: textMain }}
          >
            Why <span style={{ color: accent }}>Random Forest</span>?
          </h2>
          <p className="text-center mb-12" style={{ color: textSub }}>
            We evaluated multiple algorithms — here is why Random Forest won
          </p>

          <div className="overflow-x-auto">
            <table
              className="w-full text-sm rounded-xl overflow-hidden"
              style={{ borderCollapse: "collapse" }}
            >
              <thead>
                <tr style={{ background: `${accent}15` }}>
                  {[
                    "Metric",
                    comparisonRows[0]?.name || "Primary Model",
                    comparisonRows[1]?.name || "Comparison Model",
                  ].map((h, i) => (
                    <th
                      key={i}
                      className="px-4 py-3 text-left font-bold"
                      style={{
                        color: textMain,
                        borderBottom: `1px solid ${border}`,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    "Train Accuracy",
                    formatPercent(comparisonRows[0]?.trainAccuracy),
                    formatPercent(comparisonRows[1]?.trainAccuracy),
                  ],
                  [
                    "Test Accuracy",
                    formatPercent(comparisonRows[0]?.testAccuracy),
                    formatPercent(comparisonRows[1]?.testAccuracy),
                  ],
                  [
                    "CV Mean",
                    formatPercent(comparisonRows[0]?.cvMean),
                    formatPercent(comparisonRows[1]?.cvMean),
                  ],
                  [
                    "Overfitting Gap",
                    formatPercent(comparisonRows[0]?.gap),
                    formatPercent(comparisonRows[1]?.gap),
                  ],
                  [
                    "Scaled Inputs",
                    comparisonRows[0]
                      ? comparisonRows[0].scaled
                        ? "Yes"
                        : "No"
                      : "-",
                    comparisonRows[1]
                      ? comparisonRows[1].scaled
                        ? "Yes"
                        : "No"
                      : "-",
                  ],
                ].map((row, i) => (
                  <tr
                    key={i}
                    style={{
                      background:
                        i % 2 === 0
                          ? dark
                            ? "rgba(255,255,255,0.02)"
                            : "rgba(0,0,0,0.02)"
                          : bgCard,
                    }}
                  >
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className="px-4 py-3"
                        style={{
                          color: j === 1 ? accent : textSub,
                          borderBottom: `1px solid ${border}`,
                          fontWeight: j === 1 ? "600" : "400",
                        }}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {classificationRows.length > 0 && (
            <div className="mt-8 overflow-x-auto">
              <table
                className="w-full text-sm rounded-xl overflow-hidden"
                style={{ borderCollapse: "collapse" }}
              >
                <thead>
                  <tr style={{ background: `${accentCyan}15` }}>
                    {["Label", "Precision", "Recall", "F1", "Support"].map(
                      (h, i) => (
                        <th
                          key={i}
                          className="px-4 py-3 text-left font-bold"
                          style={{
                            color: textMain,
                            borderBottom: `1px solid ${border}`,
                          }}
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {classificationRows.map((row: any, i: number) => (
                    <tr
                      key={row.label}
                      style={{
                        background:
                          i % 2 === 0
                            ? dark
                              ? "rgba(255,255,255,0.02)"
                              : "rgba(0,0,0,0.02)"
                            : bgCard,
                      }}
                    >
                      <td
                        className="px-4 py-3"
                        style={{
                          color: textMain,
                          borderBottom: `1px solid ${border}`,
                          fontWeight: 600,
                        }}
                      >
                        {row.label}
                      </td>
                      <td
                        className="px-4 py-3"
                        style={{
                          color: textSub,
                          borderBottom: `1px solid ${border}`,
                        }}
                      >
                        {formatPercent(row.precision * 100)}
                      </td>
                      <td
                        className="px-4 py-3"
                        style={{
                          color: textSub,
                          borderBottom: `1px solid ${border}`,
                        }}
                      >
                        {formatPercent(row.recall * 100)}
                      </td>
                      <td
                        className="px-4 py-3"
                        style={{
                          color: textSub,
                          borderBottom: `1px solid ${border}`,
                        }}
                      >
                        {formatPercent(row.f1Score * 100)}
                      </td>
                      <td
                        className="px-4 py-3"
                        style={{
                          color: textSub,
                          borderBottom: `1px solid ${border}`,
                        }}
                      >
                        {row.support}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 text-center" style={{ background: bg }}>
        <h2 className="text-2xl font-bold mb-4" style={{ color: textMain }}>
          Experience AI-driven personalization
        </h2>
        <p className="mb-8 text-sm" style={{ color: textSub }}>
          Let our Random Forest engine guide your cybersecurity learning journey
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link href="/register">
            <button
              className="px-8 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105"
              style={{ background: accent, color: "#fff" }}
            >
              Try It Now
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
