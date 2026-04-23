import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation, useParams } from "wouter";
import {
  Shield,
  Trophy,
  TrendingUp,
  TrendingDown,
  Minus,
  Star,
  ChevronRight,
  BarChart3,
  Clock,
  Lightbulb,
  Target,
  RotateCcw,
} from "lucide-react";
import { useMemo } from "react";

export default function ChallengeResult() {
  const { isAuthenticated, loading } = useAuth();
  const params = useParams();
  const attemptId = parseInt(params["attemptId"] || "0");
  const [, navigate] = useLocation();

  const { data: history } = trpc.challenge.history.useQuery();
  const { data: dashStats } = trpc.dashboard.studentStats.useQuery();

  const attempt = useMemo(() => {
    if (!history) return null;
    return history.find((a: any) => a.id === attemptId) || history[0];
  }, [history, attemptId]);

  const prediction = useMemo(() => {
    if (!dashStats?.recentPredictions) return null;
    return (
      dashStats.recentPredictions.find((p: any) => p.attemptId === attemptId) ||
      dashStats.recentPredictions[0]
    );
  }, [dashStats, attemptId]);

  if (!isAuthenticated && !loading) {
    window.location.href = "/login";
    return null;
  }

  if (!attempt) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[linear-gradient(135deg,#0B1F3A_0%,#142C4F_40%,#1a1a4e_70%,#6B1FB5_100%)]">
        <div className="w-12 h-12 border-4 border-[#00F5FF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const levelNames = ["", "Easy", "Medium", "Hard"];
  const accuracyPercent = (attempt.accuracy * 100).toFixed(0);
  const passed = attempt.passed;
  const nextLevel = prediction
    ? prediction.predictedAction === "Harder"
      ? Math.min(attempt.level + 1, 3)
      : prediction.predictedAction === "Easier"
        ? Math.max(attempt.level - 1, 1)
        : attempt.level
    : attempt.level;

  const motivationalMessages = passed
    ? [
        "Outstanding performance! You're mastering this domain!",
        "Great work! Your cybersecurity skills are growing stronger!",
        "Excellent! You've proven your expertise at this level!",
      ]
    : [
        "Keep going! Every attempt makes you stronger.",
        "Don't give up! Cybersecurity mastery takes practice.",
        "Good effort! Review the material and try again.",
      ];
  const message =
    motivationalMessages[
      Math.floor(Math.random() * motivationalMessages.length)
    ];

  const statusContainerClass = passed
    ? "bg-[rgba(76,205,196,0.15)] border-[3px] border-[rgba(76,205,196,0.4)] shadow-[0_0_30px_rgba(76,205,196,0.2)]"
    : "bg-[rgba(255,193,7,0.15)] border-[3px] border-[rgba(255,193,7,0.4)] shadow-[0_0_30px_rgba(255,193,7,0.2)]";

  const actionClass = prediction
    ? prediction.predictedAction === "Harder"
      ? "bg-[rgba(76,205,196,0.15)] border border-[rgba(76,205,196,0.3)]"
      : prediction.predictedAction === "Easier"
        ? "bg-[rgba(255,107,107,0.15)] border border-[rgba(255,107,107,0.3)]"
        : "bg-[rgba(255,193,7,0.15)] border border-[rgba(255,193,7,0.3)]"
    : "bg-[rgba(255,193,7,0.15)] border border-[rgba(255,193,7,0.3)]";

  const actionTextClass = prediction
    ? prediction.predictedAction === "Harder"
      ? "text-[#4ECDC4]"
      : prediction.predictedAction === "Easier"
        ? "text-[#FF6B6B]"
        : "text-[#FFC107]"
    : "text-[#FFC107]";

  const statCards = [
    {
      icon: <Target className="w-5 h-5" />,
      label: "Accuracy",
      value: `${accuracyPercent}%`,
      colorClass:
        Number(accuracyPercent) >= 70
          ? "text-[#4ECDC4]"
          : Number(accuracyPercent) >= 50
            ? "text-[#FFC107]"
            : "text-[#FF6B6B]",
    },
    {
      icon: <BarChart3 className="w-5 h-5" />,
      label: "Score",
      value: `${attempt.correctAnswers}/${attempt.totalQuestions}`,
      colorClass: "text-[#00F5FF]",
    },
    {
      icon: <Clock className="w-5 h-5" />,
      label: "Time",
      value: `${Math.floor(attempt.totalTime / 60)}:${(attempt.totalTime % 60).toString().padStart(2, "0")}`,
      colorClass: "text-[#00F5FF]",
    },
    {
      icon: <Lightbulb className="w-5 h-5" />,
      label: "Hints",
      value: `${attempt.totalHints}`,
      colorClass: "text-[#FFC107]",
    },
  ];

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#0B1F3A_0%,#142C4F_40%,#1a1a4e_70%,#6B1FB5_100%)]">
      <div className="sticky top-0 z-50 bg-[rgba(11,31,58,0.9)] backdrop-blur-[20px] border-b border-[rgba(0,245,255,0.1)]">
        <div className="container flex items-center h-16 gap-4">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-[#00F5FF]" />
            <span className="text-white font-semibold">Challenge Complete</span>
          </div>
        </div>
      </div>

      <div className="container py-12 max-w-3xl mx-auto">
        <div className="cyber-card p-10 text-center mb-8">
          <div
            className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${statusContainerClass}`}
          >
            {passed ? (
              <Trophy className="w-12 h-12 text-[#4ECDC4]" />
            ) : (
              <Star className="w-12 h-12 text-[#FFC107]" />
            )}
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">
            {passed ? "Challenge Passed!" : "Challenge Complete"}
          </h1>
          <p className="text-lg mb-6 text-[#C9D4E2]">{message}</p>

          <div className="grid grid-cols-4 gap-4 mb-8">
            {statCards.map(stat => (
              <div
                key={stat.label}
                className="p-4 rounded-xl bg-[rgba(0,245,255,0.03)] border border-[rgba(0,245,255,0.1)]"
              >
                <div className={`flex justify-center mb-2 ${stat.colorClass}`}>
                  {stat.icon}
                </div>
                <div className={`text-xl font-bold ${stat.colorClass}`}>
                  {stat.value}
                </div>
                <div className="text-xs text-[#C9D4E2]">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="text-sm text-[#C9D4E2]">
            Points Earned:{" "}
            <span className="text-[#00F5FF] font-bold text-lg">
              +{attempt.pointsEarned}
            </span>
          </div>
        </div>

        {prediction && (
          <div className="cyber-card p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[rgba(107,31,181,0.2)] border border-[rgba(107,31,181,0.3)]">
                <TrendingUp className="w-5 h-5 text-[#A855F7]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  AI Recommendation
                </h3>
                <p className="text-xs text-[#C9D4E2]">
                  XGBoost ML Model Analysis (17 Features)
                </p>
              </div>
              <div className="ml-auto px-3 py-1 rounded-full text-xs font-bold bg-[rgba(107,31,181,0.2)] text-[#A855F7] border border-[rgba(107,31,181,0.3)]">
                {(prediction.confidence * 100).toFixed(0)}% Confidence
              </div>
            </div>

            <div className="p-6 rounded-xl mb-4 bg-[rgba(0,245,255,0.03)] border border-[rgba(0,245,255,0.1)]">
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="text-center">
                  <div className="text-sm text-[#C9D4E2]">Current Level</div>
                  <div className="text-2xl font-bold text-white font-['Orbitron']">
                    {levelNames[attempt.level]}
                  </div>
                </div>
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-full ${actionClass}`}
                >
                  {prediction.predictedAction === "Harder" ? (
                    <TrendingUp className="w-6 h-6 text-[#4ECDC4]" />
                  ) : prediction.predictedAction === "Easier" ? (
                    <TrendingDown className="w-6 h-6 text-[#FF6B6B]" />
                  ) : (
                    <Minus className="w-6 h-6 text-[#FFC107]" />
                  )}
                </div>
                <div className="text-center">
                  <div className="text-sm text-[#C9D4E2]">Next Level</div>
                  <div className="text-2xl font-bold text-[#00F5FF] font-['Orbitron']">
                    {levelNames[nextLevel]}
                  </div>
                </div>
              </div>

              <p className="text-sm text-center text-[#C9D4E2]">
                Recommendation:{" "}
                <span className={`font-semibold ${actionTextClass}`}>
                  {prediction.predictedAction}
                </span>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  label: "Accuracy",
                  value: `${(attempt.accuracy * 100).toFixed(0)}%`,
                  importance: "34.4%",
                },
                {
                  label: "Consistency",
                  value: prediction.features
                    ? `${((prediction.features as any).consistency_score * 100).toFixed(0)}%`
                    : "N/A",
                  importance: "58.9%",
                },
                {
                  label: "Time Efficiency",
                  value: prediction.features
                    ? `${(prediction.features as any).time_efficiency.toFixed(2)}`
                    : "N/A",
                  importance: "3.8%",
                },
              ].map(f => (
                <div
                  key={f.label}
                  className="p-3 rounded-lg text-center bg-[rgba(0,245,255,0.03)] border border-[rgba(0,245,255,0.08)]"
                >
                  <div className="text-xs mb-1 text-[#C9D4E2]">{f.label}</div>
                  <div className="text-lg font-bold text-white">{f.value}</div>
                  <div className="text-xs text-[#A855F7]">
                    Weight: {f.importance}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            className="cyber-btn text-lg flex items-center justify-center gap-2"
            onClick={() =>
              navigate(`/challenge/${attempt.categoryId}/${nextLevel}`)
            }
          >
            {prediction?.predictedAction === "Harder"
              ? "Advance to Next Level"
              : prediction?.predictedAction === "Easier"
                ? "Try Easier Level"
                : "Continue at Same Level"}
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            className="px-8 py-3.5 rounded-full text-lg font-semibold text-[#00F5FF] transition-all hover:bg-[rgba(0,245,255,0.1)] flex items-center justify-center gap-2 border border-[rgba(0,245,255,0.3)]"
            onClick={() =>
              navigate(`/challenge/${attempt.categoryId}/${attempt.level}`)
            }
          >
            <RotateCcw className="w-5 h-5" /> Retry This Level
          </button>

          <button
            className="px-8 py-3.5 rounded-full text-lg font-semibold transition-all hover:bg-[rgba(255,255,255,0.05)] text-[#C9D4E2] border border-[rgba(255,255,255,0.1)]"
            onClick={() => navigate("/dashboard")}
          >
            View Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
