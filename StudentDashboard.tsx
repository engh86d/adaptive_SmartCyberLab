import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { ArrowLeft, Shield } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function StudentDashboard() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [, navigate] = useLocation();
  const [feedbackType, setFeedbackType] = useState<"bug" | "suggestion" | "question" | "other">("suggestion");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const submitFeedback = trpc.feedback.submit.useMutation({
    onSuccess: () => { setFeedbackMessage(""); toast.success("Feedback sent! Thank you."); },
    onError: () => toast.error("Failed to send feedback. Please try again."),
  });

  const { data: dashStats, isLoading } = trpc.dashboard.studentStats.useQuery();
  const { data: leaderboard } = trpc.dashboard.leaderboard.useQuery({
    limit: 10,
  });
  const { data: categories } = trpc.categories.list.useQuery();

  if (!isAuthenticated && !loading) {
    window.location.href = "/login";
    return null;
  }

  if (isLoading || !dashStats) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-slate-300">Loading dashboard...</div>
      </div>
    );
  }

  const {
    user: userStats,
    stats,
    categoryStats,
    recentAttempts,
    recentPredictions,
  } = dashStats;
  const categoryMap: Record<number, string> = {};
  categories?.forEach((c: any) => {
    categoryMap[c.id] = c.name;
  });

  const userRank = leaderboard?.findIndex(
    (entry: any) => entry.id === userStats.id
  );
  const displayRank =
    userRank !== undefined && userRank >= 0 ? userRank + 1 : "-";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
          <button
            onClick={() => navigate("/")}
            className="rounded-md p-2 hover:bg-slate-800"
            title="Go home"
            aria-label="Go home"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Shield className="h-5 w-5 text-cyan-400" />
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <div className="ml-auto flex items-center gap-2">
            <button
              className="rounded-md bg-cyan-600 px-3 py-2 text-sm"
              onClick={() => navigate("/categories")}
            >
              New Challenge
            </button>
            <button
              className="rounded-md px-3 py-2 text-sm hover:bg-slate-800 border border-slate-700"
              onClick={() => navigate("/profile")}
            >
              My Profile
            </button>
            {user?.role === "admin" && (
              <button
                className="rounded-md px-3 py-2 text-sm hover:bg-slate-800"
                onClick={() => navigate("/admin")}
              >
                Admin
              </button>
            )}
            <button
              className="rounded-md px-3 py-2 text-sm text-rose-300 hover:bg-slate-800"
              onClick={() => logout()}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 md:p-6 space-y-6">
        <section className="rounded-xl border border-slate-700 bg-slate-900 p-5">
          <h2 className="text-xl font-semibold">
            Welcome back, {userStats.name || "Student"}
          </h2>
          <p className="mt-1 text-slate-300">
            Track your cybersecurity learning progress.
          </p>
        </section>

        <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <MetricCard
            label="Challenges"
            value={userStats.completedChallenges}
          />
          <MetricCard
            label="Accuracy"
            value={`${Number(stats.avgAccuracy || 0).toFixed(0)}%`}
          />
          <MetricCard
            label="Success Rate"
            value={`${Number(stats.successRate || 0).toFixed(0)}%`}
          />
          <MetricCard label="Rank" value={`#${displayRank}`} />
          <MetricCard label="Points" value={userStats.totalPoints} />
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-700 bg-slate-900 p-4 lg:col-span-2">
            <h3 className="mb-3 text-sm font-semibold text-cyan-300">
              Category Performance
            </h3>
            {categoryStats?.length ? (
              <div className="space-y-3">
                {categoryStats.map((cs: any) => {
                  const name =
                    categoryMap[cs.categoryId] || `Category ${cs.categoryId}`;
                  const accuracy = Math.round(
                    (Number(cs.avgAccuracy) || 0) * 100
                  );
                  return (
                    <div
                      key={cs.categoryId}
                      className="rounded-md border border-slate-800 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-medium">{name}</div>
                        <div className="text-sm text-slate-300">
                          {accuracy}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-300">No category data yet.</p>
            )}
          </section>

          <section className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h3 className="mb-3 text-sm font-semibold text-cyan-300">
              Leaderboard
            </h3>
            <div className="space-y-2">
              {leaderboard?.slice(0, 10).map((player: any, idx: number) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-md border border-slate-800 p-2"
                >
                  <div className="text-sm">
                    {idx + 1}. {player.name || "Student"}
                  </div>
                  <div className="text-xs text-slate-300">
                    {player.totalPoints} pts
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="mb-3 text-sm font-semibold text-cyan-300">
            Recent Attempts
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-cyan-300">
                <tr className="border-b border-slate-700">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Level</th>
                  <th className="py-2 pr-3">Score</th>
                  <th className="py-2 pr-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAttempts?.slice(0, 10).map((attempt: any) => (
                  <tr key={attempt.id} className="border-b border-slate-800">
                    <td className="py-2 pr-3">
                      {attempt.createdAt
                        ? new Date(attempt.createdAt).toLocaleString()
                        : "-"}
                    </td>
                    <td className="py-2 pr-3">
                      {categoryMap[attempt.categoryId] ||
                        `Category ${attempt.categoryId}`}
                    </td>
                    <td className="py-2 pr-3">{attempt.level}</td>
                    <td className="py-2 pr-3">
                      {Math.round((attempt.accuracy || 0) * 100)}%
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${attempt.passed ? "bg-emerald-900/40 text-emerald-300" : "bg-rose-900/40 text-rose-300"}`}
                      >
                        {attempt.passed ? "Passed" : "Failed"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="mb-3 text-sm font-semibold text-cyan-300">
            Recent Predictions
          </h3>
          {recentPredictions?.length ? (
            <div className="space-y-2">
              {recentPredictions.map((prediction: any) => (
                <div
                  key={prediction.id}
                  className="rounded-md border border-slate-800 p-3 text-sm"
                >
                  <div className="font-medium">
                    Action: {prediction.predictedAction}
                  </div>
                  <div className="text-slate-300">
                    Confidence: {Math.round((prediction.confidence || 0) * 100)}
                    %
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-300">No prediction history yet.</p>
          )}
        </section>

        {/* Feedback Section */}
        <section className="rounded-xl border border-slate-700 bg-slate-900 p-5 mb-6">
          <h2 className="text-lg font-semibold mb-1">Send Feedback</h2>
          <p className="text-sm text-slate-300 mb-4">Have a suggestion, found a bug, or have a question? Let us know!</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {(["suggestion", "bug", "question", "other"] as const).map((t) => (
              <button
                key={t}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all"
                style={{
                  background: feedbackType === t ? "rgba(6,182,212,0.2)" : "rgba(255,255,255,0.05)",
                  border: `1px solid ${feedbackType === t ? "rgba(6,182,212,0.6)" : "rgba(255,255,255,0.1)"}`,
                  color: feedbackType === t ? "#22d3ee" : "#94a3b8",
                }}
                onClick={() => setFeedbackType(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <textarea
            className="w-full p-3 rounded-lg text-white text-sm resize-none mb-3 bg-slate-800 border border-slate-700"
            rows={4}
            placeholder="Describe your feedback in detail (minimum 10 characters)..."
            value={feedbackMessage}
            onChange={(e) => setFeedbackMessage(e.target.value)}
          />
          <button
            className="px-5 py-2 rounded-lg text-sm font-semibold transition-all disabled:opacity-50"
            style={{ background: "rgba(6,182,212,0.15)", border: "1px solid rgba(6,182,212,0.4)", color: "#22d3ee" }}
            disabled={feedbackMessage.length < 10 || submitFeedback.isPending}
            onClick={() => submitFeedback.mutate({ type: feedbackType, message: feedbackMessage })}
          >
            {submitFeedback.isPending ? "Sending..." : "Send Feedback"}
          </button>
        </section>
      </main>
    </div>
  );
}

function MetricCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
      <div className="text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-xs text-slate-300">{label}</div>
    </div>
  );
}
