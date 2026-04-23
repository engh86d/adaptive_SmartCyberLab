import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import {
  Shield,
  ArrowLeft,
  Users,
  Database,
  BarChart3,
  FileText,
  Plus,
  Trash2,
  Edit,
  ChevronRight,
  Search,
  Download,
  FileDown,
  Printer,
  Brain,
  TrendingUp,
  RefreshCw,
  Zap,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const utils = trpc.useUtils();
  const [, navigate] = useLocation();
  const isAdmin = user?.role === "admin";
  const [activeTab, setActiveTab] = useState<
    "overview" | "questions" | "students" | "reports" | "ml" | "feedback"
  >("overview");
  const { data: feedbackList, refetch: refetchFeedback } =
    trpc.admin.listFeedback.useQuery(undefined, {
      enabled: isAdmin,
    });
  const markFeedbackRead = trpc.admin.markFeedbackRead.useMutation({
    onSuccess: () => refetchFeedback(),
  });
  const [questionPage, setQuestionPage] = useState(1);
  const [showAddQuestion, setShowAddQuestion] = useState(false);

  const { data: adminStats, isLoading } = trpc.admin.stats.useQuery(undefined, {
    enabled: isAdmin,
  });
  const { data: mlOverview } = trpc.dashboard.mlOverview.useQuery(undefined, {
    enabled: isAdmin,
  });
  const [retrainJobId, setRetrainJobId] = useState<number | null>(null);
  const [isRetraining, setIsRetraining] = useState(false);
  const triggerRetrain = trpc.admin.triggerRetrain.useMutation({
    onSuccess: data => {
      setRetrainJobId(data.jobId);
      setIsRetraining(true);
      toast.success("Retraining started! Model will update automatically.");
    },
    onError: () => toast.error("Failed to start retraining"),
  });
  const { data: retrainStatus, refetch: refetchStatus } =
    trpc.admin.retrainStatus.useQuery(
      { jobId: retrainJobId ?? undefined },
      { enabled: isAdmin, refetchInterval: isRetraining ? 2000 : false }
    );
  const { data: retrainHistory } = trpc.admin.retrainHistory.useQuery(
    undefined,
    {
      enabled: isAdmin,
    }
  );

  // Stop polling when job completes
  useEffect(() => {
    const job = retrainStatus?.job;
    if (job && (job.status === "completed" || job.status === "failed")) {
      setIsRetraining(false);
      if (job.status === "completed") {
        toast.success(
          `Model retrained! New accuracy: ${job.testAccuracy?.toFixed(1)}%`
        );
      } else {
        toast.error(
          `Retraining failed: ${job.errorMessage || "Unknown error"}`
        );
      }
    }
  }, [retrainStatus?.job?.status]);

  // Category filter for questions
  const [categoryFilter, setCategoryFilter] = useState<number | undefined>(
    undefined
  );
  const { data: questionsData, refetch: refetchQuestions } =
    trpc.questions.listAll.useQuery(
      { page: questionPage, pageSize: 20, categoryId: categoryFilter },
      { enabled: isAdmin }
    );
  const { data: deletedQuestions, refetch: refetchDeleted } =
    trpc.questions.listDeleted.useQuery(undefined, {
      enabled: isAdmin,
    });
  const [showDeleted, setShowDeleted] = useState(false);
  const deleteQuestion = trpc.questions.delete.useMutation({
    onSuccess: async () => {
      await Promise.all([refetchQuestions(), utils.admin.stats.invalidate()]);
      toast.success("Question permanently deleted");
    },
  });
  const softDeleteQuestion = trpc.questions.softDelete.useMutation({
    onSuccess: async () => {
      await Promise.all([refetchQuestions(), refetchDeleted()]);
      toast.success("Question moved to trash (recoverable)");
    },
  });
  const restoreQuestion = trpc.questions.restore.useMutation({
    onSuccess: async () => {
      await Promise.all([refetchQuestions(), refetchDeleted()]);
      toast.success("Question restored!");
    },
  });
  const createQuestion = trpc.questions.create.useMutation({
    onSuccess: async () => {
      await Promise.all([refetchQuestions(), utils.admin.stats.invalidate()]);
      setShowAddQuestion(false);
      toast.success("Question created");
    },
  });
  const updateQuestion = trpc.questions.update.useMutation({
    onSuccess: async () => {
      await refetchQuestions();
      setEditingQuestion(null);
      toast.success("Question updated!");
    },
  });
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const setUserBlocked = trpc.admin.setUserBlocked.useMutation({
    onSuccess: async () => {
      await utils.admin.stats.invalidate();
      toast.success("User status updated");
    },
  });
  const updateUserRole = trpc.admin.updateUserRole.useMutation({
    onSuccess: async () => {
      await utils.admin.stats.invalidate();
      toast.success("User role updated");
    },
  });

  // New question form state
  const [newQ, setNewQ] = useState({
    categoryId: 1,
    challengeId: 1,
    level: 1,
    title: "",
    question: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctAnswer: "A",
    points: 10,
    difficulty: 30,
    hint: "",
  });

  const categoryNameById = useMemo(() => {
    const entries = (adminStats?.categories ?? []).map((category: any) => [
      category.id,
      category.name,
    ]);
    return Object.fromEntries(entries) as Record<number, string>;
  }, [adminStats?.categories]);

  const activeStudentsCount =
    adminStats?.allUsers?.filter((entry: any) => entry.role === "user")
      .length ?? 0;
  const adminUsersCount =
    adminStats?.allUsers?.filter((entry: any) => entry.role === "admin")
      .length ?? 0;
  const mlMetaCards = [
    {
      label: "Trees",
      value: mlOverview?.nEstimators ? String(mlOverview.nEstimators) : "-",
      sub: mlOverview?.model || "Model",
      color: "#00F5FF",
    },
    {
      label: "Samples",
      value: mlOverview?.totalSamples
        ? mlOverview.totalSamples.toLocaleString()
        : "-",
      sub: "Training rows",
      color: "#A855F7",
    },
    {
      label: "CV Score",
      value: mlOverview ? `${mlOverview.cvMeanAccuracy.toFixed(2)}%` : "-",
      sub: "Cross-validation",
      color: "#4ECDC4",
    },
    {
      label: "Updated",
      value: mlOverview?.retrainedAt
        ? new Date(mlOverview.retrainedAt).toLocaleDateString()
        : "-",
      sub: mlOverview?.version || "Version unavailable",
      color: "#22C55E",
    },
  ];
  const mlAccuracyCards = [
    {
      label: "Training Accuracy",
      value: mlOverview?.trainAccuracy ?? 0,
      color: "#00F5FF",
      bg: "rgba(0,245,255,0.1)",
      border: "rgba(0,245,255,0.3)",
    },
    {
      label: "Test Accuracy",
      value: mlOverview?.testAccuracy ?? 0,
      color: "#4ECDC4",
      bg: "rgba(78,205,196,0.1)",
      border: "rgba(78,205,196,0.3)",
    },
    {
      label: "Unseen Accuracy",
      value: mlOverview?.unseenAccuracy ?? 0,
      color: "#22C55E",
      bg: "rgba(34,197,94,0.1)",
      border: "rgba(34,197,94,0.3)",
    },
  ];
  const mlClassificationRows = mlOverview?.classificationReport ?? [];

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background:
            "linear-gradient(135deg, #0B1F3A 0%, #142C4F 40%, #1a1a4e 70%, #6B1FB5 100%)",
        }}
      >
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#00F5FF] border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = "/login";
    return null;
  }

  if (!isAdmin) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background:
            "linear-gradient(135deg, #0B1F3A 0%, #142C4F 40%, #1a1a4e 70%, #6B1FB5 100%)",
        }}
      >
        <div className="cyber-card p-10 text-center">
          <Shield className="w-16 h-16 text-[#FF6B6B] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
          <p style={{ color: "#C9D4E2" }}>
            You need admin privileges to access this page.
          </p>
          <button className="cyber-btn mt-6" onClick={() => navigate("/")}>
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (isLoading && !adminStats) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background:
            "linear-gradient(135deg, #0B1F3A 0%, #142C4F 40%, #1a1a4e 70%, #6B1FB5 100%)",
        }}
      >
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#00F5FF] border-t-transparent" />
      </div>
    );
  }

  const tabs = [
    {
      id: "overview" as const,
      label: "Overview",
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: "questions" as const,
      label: "Questions",
      icon: <Database className="w-4 h-4" />,
    },
    {
      id: "students" as const,
      label: "Students",
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: "reports" as const,
      label: "Reports",
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: "ml" as const,
      label: "ML Evaluation",
      icon: <Brain className="w-4 h-4" />,
    },
    {
      id: "feedback" as const,
      label: "Feedback",
      icon: <FileText className="w-4 h-4" />,
    },
  ];

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(135deg, #0B1F3A 0%, #142C4F 40%, #1a1a4e 70%, #6B1FB5 100%)",
      }}
    >
      {/* Header */}
      <div
        className="sticky top-0 z-50 animate-slideDown"
        style={{
          background: "rgba(11,31,58,0.9)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(0,245,255,0.1)",
        }}
      >
        <div className="container flex items-center h-16 gap-4">
          <button
            onClick={() => navigate("/")}
            className="text-gray-400 hover:text-[#00F5FF] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #FF6B6B, #A855F7)",
              }}
            >
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span
              className="text-lg font-bold text-white"
              style={{ fontFamily: "Orbitron" }}
            >
              Admin Panel
            </span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button
              className="text-gray-300 hover:text-[#00F5FF] text-sm px-3 py-2"
              onClick={() => navigate("/dashboard")}
            >
              Student View
            </button>
            <button
              className="text-gray-400 hover:text-[#FF6B6B] text-sm px-3 py-2"
              onClick={() => logout()}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto animate-fadeInUp">
          {tabs.map((tab, tabIdx) => (
            <button
              key={tab.id}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap hover:scale-105 delay-${tabIdx}`}
              style={{
                background:
                  activeTab === tab.id
                    ? "rgba(0,245,255,0.15)"
                    : "rgba(0,245,255,0.03)",
                border:
                  activeTab === tab.id
                    ? "1px solid rgba(0,245,255,0.4)"
                    : "1px solid rgba(0,245,255,0.1)",
                color: activeTab === tab.id ? "#00F5FF" : "#C9D4E2",
              }}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && adminStats && (
          <div className="space-y-8 tab-content-enter">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {
                  label: "Total Users",
                  value: adminStats.totalUsers,
                  icon: <Users className="w-6 h-6" />,
                  color: "#00F5FF",
                },
                {
                  label: "Total Questions",
                  value: adminStats.totalQuestions,
                  icon: <Database className="w-6 h-6" />,
                  color: "#4ECDC4",
                },
                {
                  label: "Total Attempts",
                  value: adminStats.totalAttempts,
                  icon: <BarChart3 className="w-6 h-6" />,
                  color: "#FFC107",
                },
                {
                  label: "Categories",
                  value: adminStats.categories?.length || 3,
                  icon: <FileText className="w-6 h-6" />,
                  color: "#A855F7",
                },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className={`cyber-card p-6 text-center animate-fadeInUp delay-${i} hover:scale-105 transition-transform cursor-default`}
                >
                  <div
                    className="flex justify-center mb-3 animate-popIn"
                    style={{
                      color: stat.color,
                      animationDelay: `${200 + i * 100}ms`,
                    }}
                  >
                    {stat.icon}
                  </div>
                  <div
                    className="text-3xl font-bold text-white"
                    style={{ fontFamily: "Orbitron" }}
                  >
                    {stat.value?.toLocaleString?.() || stat.value}
                  </div>
                  <div className="text-sm" style={{ color: "#C9D4E2" }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Recent attempts */}
            <div className="cyber-card p-6 animate-fadeInUp delay-4">
              <h3 className="text-lg font-bold text-white mb-4">
                Recent Challenge Attempts
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr
                      style={{ borderBottom: "1px solid rgba(0,245,255,0.1)" }}
                    >
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        User ID
                      </th>
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        Category
                      </th>
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        Level
                      </th>
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        Accuracy
                      </th>
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminStats.recentAttempts?.map(
                      (a: any, rowIdx: number) => (
                        <tr
                          key={a.id}
                          className="animate-fadeInUp"
                          style={{
                            borderBottom: "1px solid rgba(0,245,255,0.05)",
                            animationDelay: `${500 + rowIdx * 60}ms`,
                          }}
                        >
                          <td className="py-2.5 px-2 text-white">
                            #{a.userId}
                          </td>
                          <td
                            className="py-2.5 px-2"
                            style={{ color: "#C9D4E2" }}
                          >
                            {categoryNameById[a.categoryId] ||
                              `Cat ${a.categoryId}`}
                          </td>
                          <td
                            className="py-2.5 px-2"
                            style={{ color: "#C9D4E2" }}
                          >
                            {["", "Easy", "Medium", "Hard"][a.level]}
                          </td>
                          <td className="py-2.5 px-2 text-white font-medium">
                            {(a.accuracy * 100).toFixed(0)}%
                          </td>
                          <td className="py-2.5 px-2">
                            <span
                              className="px-2 py-0.5 rounded-full text-xs"
                              style={{
                                background: a.passed
                                  ? "rgba(76,205,196,0.15)"
                                  : "rgba(255,107,107,0.15)",
                                color: a.passed ? "#4ECDC4" : "#FF6B6B",
                              }}
                            >
                              {a.passed ? "Passed" : "Failed"}
                            </span>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Questions Tab */}
        {activeTab === "questions" && (
          <div className="space-y-6 tab-content-enter">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                Question Management
              </h3>
              <button
                className="cyber-btn text-sm py-2 px-4 flex items-center gap-2"
                onClick={() => setShowAddQuestion(!showAddQuestion)}
              >
                <Plus className="w-4 h-4" /> Add Question
              </button>
            </div>

            {/* Add question form */}
            {showAddQuestion && (
              <div className="cyber-card p-6 animate-fadeInScale">
                <h4 className="text-white font-semibold mb-4">New Question</h4>
                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="text-xs text-[#C9D4E2] block mb-1">
                      Category
                    </label>
                    <select
                      className="w-full p-2 rounded-lg text-white text-sm"
                      style={{
                        background: "rgba(0,245,255,0.05)",
                        border: "1px solid rgba(0,245,255,0.2)",
                      }}
                      value={newQ.categoryId}
                      onChange={e =>
                        setNewQ({
                          ...newQ,
                          categoryId: Number(e.target.value),
                          challengeId: Number(e.target.value),
                        })
                      }
                    >
                      {(adminStats?.categories ?? []).map((category: any) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#C9D4E2] block mb-1">
                      Level
                    </label>
                    <select
                      className="w-full p-2 rounded-lg text-white text-sm"
                      style={{
                        background: "rgba(0,245,255,0.05)",
                        border: "1px solid rgba(0,245,255,0.2)",
                      }}
                      value={newQ.level}
                      onChange={e =>
                        setNewQ({ ...newQ, level: Number(e.target.value) })
                      }
                    >
                      <option value={1}>Easy</option>
                      <option value={2}>Medium</option>
                      <option value={3}>Hard</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#C9D4E2] block mb-1">
                      Correct Answer
                    </label>
                    <select
                      className="w-full p-2 rounded-lg text-white text-sm"
                      style={{
                        background: "rgba(0,245,255,0.05)",
                        border: "1px solid rgba(0,245,255,0.2)",
                      }}
                      value={newQ.correctAnswer}
                      onChange={e =>
                        setNewQ({ ...newQ, correctAnswer: e.target.value })
                      }
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-3 mb-4">
                  <input
                    className="w-full p-2.5 rounded-lg text-white text-sm"
                    style={{
                      background: "rgba(0,245,255,0.05)",
                      border: "1px solid rgba(0,245,255,0.2)",
                    }}
                    placeholder="Title"
                    value={newQ.title}
                    onChange={e => setNewQ({ ...newQ, title: e.target.value })}
                  />
                  <textarea
                    className="w-full p-2.5 rounded-lg text-white text-sm"
                    style={{
                      background: "rgba(0,245,255,0.05)",
                      border: "1px solid rgba(0,245,255,0.2)",
                    }}
                    placeholder="Question text"
                    rows={3}
                    value={newQ.question}
                    onChange={e =>
                      setNewQ({ ...newQ, question: e.target.value })
                    }
                  />
                  <div className="grid md:grid-cols-2 gap-3">
                    {(["A", "B", "C", "D"] as const).map(opt => (
                      <input
                        key={opt}
                        className="w-full p-2.5 rounded-lg text-white text-sm"
                        style={{
                          background: "rgba(0,245,255,0.05)",
                          border: "1px solid rgba(0,245,255,0.2)",
                        }}
                        placeholder={`Option ${opt}`}
                        value={
                          newQ[`option${opt}` as keyof typeof newQ] as string
                        }
                        onChange={e =>
                          setNewQ({ ...newQ, [`option${opt}`]: e.target.value })
                        }
                      />
                    ))}
                  </div>
                  {/* Hint field */}
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-1">
                      <label
                        className="text-xs font-semibold"
                        style={{ color: "#A855F7" }}
                      >
                        💡 Hint (shown to student when they ask for help)
                      </label>
                      {newQ.hint && (
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{
                            background: "rgba(168,85,247,0.15)",
                            color: "#A855F7",
                            border: "1px solid rgba(168,85,247,0.3)",
                          }}
                        >
                          Preview active
                        </span>
                      )}
                    </div>
                    <textarea
                      className="w-full p-2.5 rounded-lg text-white text-sm"
                      style={{
                        background: "rgba(168,85,247,0.06)",
                        border: "1px solid rgba(168,85,247,0.3)",
                        resize: "vertical",
                      }}
                      placeholder="Enter a helpful hint for students (e.g. Think about how SQL WHERE clauses evaluate conditions...)"
                      rows={2}
                      value={newQ.hint}
                      onChange={e => setNewQ({ ...newQ, hint: e.target.value })}
                    />
                    {newQ.hint && (
                      <div
                        className="mt-2 p-3 rounded-lg"
                        style={{
                          background: "rgba(168,85,247,0.08)",
                          border: "1px solid rgba(168,85,247,0.2)",
                        }}
                      >
                        <div
                          className="text-xs font-semibold mb-1"
                          style={{ color: "#A855F7" }}
                        >
                          💡 Hint Preview (as seen by student):
                        </div>
                        <div className="text-sm" style={{ color: "#C9D4E2" }}>
                          {newQ.hint}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    className="cyber-btn text-sm py-2 px-4"
                    onClick={() => createQuestion.mutate(newQ)}
                  >
                    Save Question
                  </button>
                  <button
                    className="text-gray-400 hover:text-white text-sm px-4"
                    onClick={() => setShowAddQuestion(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Category Filter + Trash Toggle */}
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <select
                className="px-3 py-2 rounded-lg text-white text-sm"
                style={{
                  background: "rgba(0,245,255,0.07)",
                  border: "1px solid rgba(0,245,255,0.25)",
                }}
                value={categoryFilter ?? ""}
                onChange={e => {
                  setCategoryFilter(
                    e.target.value ? Number(e.target.value) : undefined
                  );
                  setQuestionPage(1);
                }}
              >
                <option value="">All Categories</option>
                {(adminStats?.categories ?? []).map((category: any) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <button
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all"
                style={{
                  background: showDeleted
                    ? "rgba(255,107,107,0.15)"
                    : "rgba(0,245,255,0.07)",
                  border: `1px solid ${showDeleted ? "rgba(255,107,107,0.4)" : "rgba(0,245,255,0.25)"}`,
                  color: showDeleted ? "#FF6B6B" : "#C9D4E2",
                }}
                onClick={() => setShowDeleted(!showDeleted)}
              >
                <Trash2 className="w-4 h-4" />{" "}
                {showDeleted
                  ? `Trash (${deletedQuestions?.length ?? 0})`
                  : "Show Trash"}
              </button>
            </div>
            {/* Deleted questions restore panel */}
            {showDeleted && (
              <div
                className="cyber-card p-4 animate-fadeInScale mb-2"
                style={{ border: "1px solid rgba(255,107,107,0.3)" }}
              >
                <h4 className="text-[#FF6B6B] font-semibold mb-3 text-sm">
                  Deleted Questions (Rollback)
                </h4>
                {deletedQuestions?.length === 0 && (
                  <p className="text-sm" style={{ color: "#C9D4E2" }}>
                    No deleted questions.
                  </p>
                )}
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {deletedQuestions?.map((q: any) => (
                    <div
                      key={q.id}
                      className="flex items-center justify-between p-2 rounded-lg"
                      style={{ background: "rgba(255,107,107,0.07)" }}
                    >
                      <div>
                        <span className="text-white text-sm">
                          #{q.id} - {q.title}
                        </span>
                        <span
                          className="text-xs ml-2"
                          style={{ color: "#C9D4E2" }}
                        >
                          Deleted: {new Date(q.deletedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <button
                        className="px-3 py-1 rounded text-xs font-semibold"
                        style={{
                          background: "rgba(76,205,196,0.15)",
                          color: "#4ECDC4",
                          border: "1px solid rgba(76,205,196,0.3)",
                        }}
                        onClick={() => restoreQuestion.mutate({ id: q.id })}
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Edit Question Modal */}
            {editingQuestion && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center"
                style={{ background: "rgba(0,0,0,0.7)" }}
              >
                <div className="cyber-card p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto animate-fadeInScale">
                  <h4 className="text-white font-semibold mb-4">
                    Edit Question #{editingQuestion.id}
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="text-xs text-[#C9D4E2] block mb-1">
                        Title
                      </label>
                      <input
                        className="w-full p-2 rounded-lg text-white text-sm"
                        style={{
                          background: "rgba(0,245,255,0.05)",
                          border: "1px solid rgba(0,245,255,0.2)",
                        }}
                        value={editingQuestion.title}
                        onChange={e =>
                          setEditingQuestion({
                            ...editingQuestion,
                            title: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#C9D4E2] block mb-1">
                        Level
                      </label>
                      <select
                        className="w-full p-2 rounded-lg text-white text-sm"
                        style={{
                          background: "rgba(0,245,255,0.05)",
                          border: "1px solid rgba(0,245,255,0.2)",
                        }}
                        value={editingQuestion.level}
                        onChange={e =>
                          setEditingQuestion({
                            ...editingQuestion,
                            level: Number(e.target.value),
                          })
                        }
                      >
                        <option value={1}>Easy</option>
                        <option value={2}>Medium</option>
                        <option value={3}>Hard</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="text-xs text-[#C9D4E2] block mb-1">
                      Question
                    </label>
                    <textarea
                      className="w-full p-2 rounded-lg text-white text-sm"
                      rows={3}
                      style={{
                        background: "rgba(0,245,255,0.05)",
                        border: "1px solid rgba(0,245,255,0.2)",
                      }}
                      value={editingQuestion.question}
                      onChange={e =>
                        setEditingQuestion({
                          ...editingQuestion,
                          question: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {["A", "B", "C", "D"].map(opt => (
                      <div key={opt}>
                        <label className="text-xs text-[#C9D4E2] block mb-1">
                          Option {opt}
                        </label>
                        <input
                          className="w-full p-2 rounded-lg text-white text-sm"
                          style={{
                            background: "rgba(0,245,255,0.05)",
                            border: "1px solid rgba(0,245,255,0.2)",
                          }}
                          value={editingQuestion["option" + opt]}
                          onChange={e =>
                            setEditingQuestion({
                              ...editingQuestion,
                              ["option" + opt]: e.target.value,
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <label className="text-xs text-[#C9D4E2] block mb-1">
                        Correct Answer
                      </label>
                      <select
                        className="w-full p-2 rounded-lg text-white text-sm"
                        style={{
                          background: "rgba(0,245,255,0.05)",
                          border: "1px solid rgba(0,245,255,0.2)",
                        }}
                        value={editingQuestion.correctAnswer}
                        onChange={e =>
                          setEditingQuestion({
                            ...editingQuestion,
                            correctAnswer: e.target.value,
                          })
                        }
                      >
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-[#C9D4E2] block mb-1">
                        Hint
                      </label>
                      <input
                        className="w-full p-2 rounded-lg text-white text-sm"
                        style={{
                          background: "rgba(0,245,255,0.05)",
                          border: "1px solid rgba(0,245,255,0.2)",
                        }}
                        value={editingQuestion.hint ?? ""}
                        onChange={e =>
                          setEditingQuestion({
                            ...editingQuestion,
                            hint: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      className="cyber-btn text-sm py-2 px-4"
                      onClick={() =>
                        updateQuestion.mutate({
                          id: editingQuestion.id,
                          data: {
                            title: editingQuestion.title,
                            question: editingQuestion.question,
                            optionA: editingQuestion.optionA,
                            optionB: editingQuestion.optionB,
                            optionC: editingQuestion.optionC,
                            optionD: editingQuestion.optionD,
                            correctAnswer: editingQuestion.correctAnswer,
                            level: editingQuestion.level,
                            hint: editingQuestion.hint || null,
                          },
                        })
                      }
                    >
                      Save Changes
                    </button>
                    <button
                      className="px-4 py-2 rounded-lg text-sm"
                      style={{
                        background: "rgba(255,107,107,0.1)",
                        color: "#FF6B6B",
                        border: "1px solid rgba(255,107,107,0.3)",
                      }}
                      onClick={() => setEditingQuestion(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
            {/* Questions table */}
            <div className="cyber-card p-6 animate-fadeInUp delay-1">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr
                      style={{ borderBottom: "1px solid rgba(0,245,255,0.1)" }}
                    >
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        ID
                      </th>
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        Title
                      </th>
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        Category
                      </th>
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        Level
                      </th>
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        Answer
                      </th>
                      <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {questionsData?.questions?.map((q: any, qIdx: number) => (
                      <tr
                        key={q.id}
                        className="animate-fadeInUp"
                        style={{
                          borderBottom: "1px solid rgba(0,245,255,0.05)",
                          animationDelay: `${200 + qIdx * 40}ms`,
                        }}
                      >
                        <td className="py-2.5 px-2 text-white">#{q.id}</td>
                        <td className="py-2.5 px-2 text-white max-w-xs truncate">
                          {q.title}
                        </td>
                        <td
                          className="py-2.5 px-2"
                          style={{ color: "#C9D4E2" }}
                        >
                          {categoryNameById[q.categoryId] ||
                            `Category ${q.categoryId}`}
                        </td>
                        <td className="py-2.5 px-2">
                          <span
                            className="px-2 py-0.5 rounded-full text-xs"
                            style={{
                              background:
                                q.level === 1
                                  ? "rgba(76,205,196,0.15)"
                                  : q.level === 2
                                    ? "rgba(255,193,7,0.15)"
                                    : "rgba(255,107,107,0.15)",
                              color:
                                q.level === 1
                                  ? "#4ECDC4"
                                  : q.level === 2
                                    ? "#FFC107"
                                    : "#FF6B6B",
                            }}
                          >
                            {["", "Easy", "Medium", "Hard"][q.level]}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-[#00F5FF] font-bold">
                          {q.correctAnswer}
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="flex items-center gap-1">
                            <button
                              className="text-[#00F5FF] hover:text-cyan-300 p-1"
                              title="Edit Question"
                              onClick={() => setEditingQuestion({ ...q })}
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              className="text-[#FF6B6B] hover:text-red-400 p-1"
                              title="Move to Trash (recoverable)"
                              onClick={() => {
                                if (
                                  confirm(
                                    "Move to trash? You can restore it later."
                                  )
                                ) {
                                  softDeleteQuestion.mutate({ id: q.id });
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {questionsData && (
                <div
                  className="flex items-center justify-between mt-4 pt-4"
                  style={{ borderTop: "1px solid rgba(0,245,255,0.1)" }}
                >
                  <span className="text-sm" style={{ color: "#C9D4E2" }}>
                    Total: {questionsData.total} questions
                  </span>
                  <div className="flex gap-2">
                    <button
                      className="px-3 py-1 rounded text-sm"
                      style={{
                        background: "rgba(0,245,255,0.05)",
                        color: "#00F5FF",
                        border: "1px solid rgba(0,245,255,0.2)",
                      }}
                      onClick={() =>
                        setQuestionPage(Math.max(1, questionPage - 1))
                      }
                      disabled={questionPage === 1}
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1 text-sm text-white">
                      Page {questionPage}
                    </span>
                    <button
                      className="px-3 py-1 rounded text-sm"
                      style={{
                        background: "rgba(0,245,255,0.05)",
                        color: "#00F5FF",
                        border: "1px solid rgba(0,245,255,0.2)",
                      }}
                      onClick={() => setQuestionPage(questionPage + 1)}
                      disabled={questionsData.questions.length < 20}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Students Tab */}
        {activeTab === "students" && adminStats && (
          <div className="cyber-card p-6 tab-content-enter">
            <h3 className="text-lg font-bold text-white mb-4">
              Student Management
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(0,245,255,0.1)" }}>
                    <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                      ID
                    </th>
                    <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                      Name
                    </th>
                    <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                      Email
                    </th>
                    <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                      Role
                    </th>
                    <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                      Points
                    </th>
                    <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                      Level
                    </th>
                    <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                      Challenges
                    </th>
                    <th className="text-left py-3 px-2 text-[#00F5FF] font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {adminStats.allUsers?.map((u: any, uIdx: number) => (
                    <tr
                      key={u.id}
                      className="animate-fadeInUp"
                      style={{
                        borderBottom: "1px solid rgba(0,245,255,0.05)",
                        animationDelay: `${100 + uIdx * 30}ms`,
                      }}
                    >
                      <td className="py-2.5 px-2 text-white">#{u.id}</td>
                      <td className="py-2.5 px-2 text-white">
                        {u.name || "—"}
                      </td>
                      <td className="py-2.5 px-2" style={{ color: "#C9D4E2" }}>
                        {u.email || "—"}
                      </td>
                      <td className="py-2.5 px-2">
                        <span
                          className="px-2 py-0.5 rounded-full text-xs"
                          style={{
                            background:
                              u.role === "admin"
                                ? "rgba(168,85,247,0.15)"
                                : "rgba(0,245,255,0.1)",
                            color: u.role === "admin" ? "#A855F7" : "#00F5FF",
                          }}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-[#FFC107] font-medium">
                        {u.totalPoints}
                      </td>
                      <td className="py-2.5 px-2 text-white">
                        Lv.{u.currentLevel}
                      </td>
                      <td className="py-2.5 px-2 text-white">
                        {u.completedChallenges}
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-1 flex-wrap">
                          <button
                            className="px-2 py-0.5 rounded text-xs font-semibold transition-all"
                            style={{
                              background: u.isBlocked
                                ? "rgba(76,205,196,0.15)"
                                : "rgba(255,107,107,0.15)",
                              color: u.isBlocked ? "#4ECDC4" : "#FF6B6B",
                              border: `1px solid ${u.isBlocked ? "rgba(76,205,196,0.3)" : "rgba(255,107,107,0.3)"}`,
                            }}
                            onClick={() =>
                              setUserBlocked.mutate({
                                userId: u.id,
                                isBlocked: !u.isBlocked,
                              })
                            }
                          >
                            {u.isBlocked ? "Unblock" : "Block"}
                          </button>
                          <button
                            className="px-2 py-0.5 rounded text-xs font-semibold transition-all"
                            style={{
                              background: "rgba(168,85,247,0.12)",
                              color: "#A855F7",
                              border: "1px solid rgba(168,85,247,0.3)",
                            }}
                            onClick={() =>
                              updateUserRole.mutate({
                                userId: u.id,
                                role: u.role === "admin" ? "user" : "admin",
                              })
                            }
                          >
                            {u.role === "admin" ? "Demote" : "Promote"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === "reports" && adminStats && (
          <div className="space-y-6 tab-content-enter">
            {/* PDF Export Actions */}
            <div className="cyber-card p-5 animate-fadeInUp">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white mb-1">
                    Export Reports
                  </h3>
                  <p className="text-xs" style={{ color: "#C9D4E2" }}>
                    Download comprehensive reports as PDF or print directly
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                    style={{
                      background: "rgba(0,245,255,0.12)",
                      border: "1px solid rgba(0,245,255,0.3)",
                      color: "#00F5FF",
                    }}
                    onClick={() => {
                      const printContent =
                        document.getElementById("pdf-report-content");
                      if (!printContent) return;
                      const win = window.open(
                        "",
                        "_blank",
                        "width=900,height=700"
                      );
                      if (!win) return;
                      win.document.write(`
                        <html><head><title>Adaptive Cyber Lab - Platform Report</title>
                        <style>
                          body { font-family: Arial, sans-serif; background: #fff; color: #111; padding: 32px; }
                          h1 { color: #0a0e1a; font-size: 24px; margin-bottom: 4px; }
                          h2 { color: #1a1a4e; font-size: 16px; margin-top: 24px; margin-bottom: 10px; border-bottom: 2px solid #00c8d4; padding-bottom: 4px; }
                          .meta { color: #666; font-size: 12px; margin-bottom: 24px; }
                          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                          th { background: #0a0e1a; color: #00c8d4; padding: 8px 12px; text-align: left; font-size: 12px; }
                          td { padding: 7px 12px; border-bottom: 1px solid #e5e7eb; font-size: 12px; }
                          tr:nth-child(even) td { background: #f9fafb; }
                          .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
                          .stat-box { border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px; text-align: center; }
                          .stat-val { font-size: 28px; font-weight: bold; color: #0a0e1a; }
                          .stat-lbl { font-size: 11px; color: #666; margin-top: 4px; }
                          .bar-row { margin-bottom: 10px; }
                          .bar-label { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 3px; }
                          .bar-bg { background: #e5e7eb; border-radius: 4px; height: 8px; }
                          .bar-fill { height: 8px; border-radius: 4px; }
                          @media print { body { padding: 16px; } }
                        </style></head><body>
                        <h1>Adaptive Cyber Lab</h1>
                        <div class="meta">Platform Summary Report &nbsp;|&nbsp; Generated: ${new Date().toLocaleString()} &nbsp;|&nbsp; Admin: ${user?.name || "Administrator"}</div>
                        <div class="stat-grid">
                          <div class="stat-box"><div class="stat-val">${adminStats.totalUsers}</div><div class="stat-lbl">Total Users</div></div>
                          <div class="stat-box"><div class="stat-val">${adminStats.totalQuestions}</div><div class="stat-lbl">Questions</div></div>
                          <div class="stat-box"><div class="stat-val">${adminStats.totalAttempts}</div><div class="stat-lbl">Attempts</div></div>
                          <div class="stat-box"><div class="stat-val">${adminStats.categories?.length || 3}</div><div class="stat-lbl">Categories</div></div>
                        </div>
                        <h2>Category Distribution</h2>
                        ${adminStats.categories
                          ?.map(
                            (cat: any) => `
                          <div class="bar-row">
                            <div class="bar-label"><span>${cat.name}</span><span>${cat.totalQuestions} questions</span></div>
                            <div class="bar-bg"><div class="bar-fill" style="width:${((cat.totalQuestions / (adminStats.totalQuestions || 1)) * 100).toFixed(1)}%;background:${cat.color || "#00c8d4"}"></div></div>
                          </div>`
                          )
                          .join("")}
                        <h2>Platform Metrics</h2>
                        <table><thead><tr><th>Metric</th><th>Value</th></tr></thead><tbody>
                          <tr><td>Active Students</td><td>${activeStudentsCount}</td></tr>
                          <tr><td>Admin Users</td><td>${adminUsersCount}</td></tr>
                          <tr><td>Total Challenges Taken</td><td>${adminStats.totalAttempts}</td></tr>
                          <tr><td>Questions in Database</td><td>${adminStats.totalQuestions}</td></tr>
                        </tbody></table>
                        <h2>Top Students</h2>
                        <table><thead><tr><th>#</th><th>Name</th><th>Email</th><th>Points</th><th>Level</th><th>Challenges</th></tr></thead><tbody>
                          ${adminStats.allUsers
                            ?.slice(0, 20)
                            .map(
                              (u: any, idx: number) =>
                                `<tr><td>${idx + 1}</td><td>${u.name || "—"}</td><td>${u.email || "—"}</td><td>${u.totalPoints}</td><td>${u.currentLevel}</td><td>${u.completedChallenges}</td></tr>`
                            )
                            .join("")}
                        </tbody></table>
                        </body></html>`);
                      win.document.close();
                      win.focus();
                      setTimeout(() => win.print(), 500);
                    }}
                  >
                    <Printer className="w-4 h-4" /> Print / Save as PDF
                  </button>
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                    style={{
                      background: "rgba(168,85,247,0.12)",
                      border: "1px solid rgba(168,85,247,0.3)",
                      color: "#A855F7",
                    }}
                    onClick={() => {
                      // Export students as CSV
                      const headers = [
                        "ID",
                        "Name",
                        "Email",
                        "Role",
                        "Points",
                        "Level",
                        "Challenges",
                      ];
                      const rows =
                        adminStats.allUsers?.map((u: any) => [
                          u.id,
                          u.name || "",
                          u.email || "",
                          u.role,
                          u.totalPoints,
                          u.currentLevel,
                          u.completedChallenges,
                        ]) || [];
                      const csv = [headers, ...rows]
                        .map(r => r.join(","))
                        .join("\n");
                      const blob = new Blob([csv], { type: "text/csv" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `cyberlab-students-${new Date().toISOString().slice(0, 10)}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <FileDown className="w-4 h-4" /> Export Students CSV
                  </button>
                  <button
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                    style={{
                      background: "rgba(34,197,94,0.12)",
                      border: "1px solid rgba(34,197,94,0.3)",
                      color: "#22C55E",
                    }}
                    onClick={async () => {
                      try {
                        toast.info("Exporting all data with ML features...");
                        const resp = await fetch(
                          "/api/trpc/admin.exportAllData",
                          { credentials: "include" }
                        );
                        const json = await resp.json();
                        const result = json?.result?.data;
                        if (!result || !result.rows.length) {
                          toast.error("No challenge data to export");
                          return;
                        }
                        const headers = Object.keys(result.rows[0]);
                        const csvRows = result.rows.map((row: any) =>
                          headers
                            .map(h => {
                              const val = row[h];
                              if (
                                typeof val === "string" &&
                                (val.includes(",") || val.includes('"'))
                              ) {
                                return `"${val.replace(/"/g, '""')}"`;
                              }
                              return val;
                            })
                            .join(",")
                        );
                        const csv = [headers.join(","), ...csvRows].join("\n");
                        const blob = new Blob([csv], { type: "text/csv" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `cyberlab-full-data-17features-${new Date().toISOString().slice(0, 10)}.csv`;
                        a.click();
                        URL.revokeObjectURL(url);
                        toast.success(
                          `Exported ${result.total} records with 17 ML features`
                        );
                      } catch (err) {
                        toast.error("Export failed");
                        console.error(err);
                      }
                    }}
                  >
                    <Download className="w-4 h-4" /> Export Full Data + 17
                    Features CSV
                  </button>
                </div>
              </div>
            </div>

            <div
              id="pdf-report-content"
              className="cyber-card p-6 animate-fadeInUp delay-2"
            >
              <h3 className="text-lg font-bold text-white mb-4">
                Platform Summary Report
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-semibold text-[#00F5FF] mb-3">
                    Category Distribution
                  </h4>
                  {adminStats.categories?.map((cat: any) => (
                    <div key={cat.id} className="mb-3">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-white">{cat.name}</span>
                        <span className="text-sm text-[#00F5FF]">
                          {cat.totalQuestions} questions
                        </span>
                      </div>
                      <div
                        className="w-full h-2 rounded-full"
                        style={{ background: "rgba(0,245,255,0.1)" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(cat.totalQuestions / (adminStats.totalQuestions || 1)) * 100}%`,
                            background: cat.color || "#00F5FF",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#00F5FF] mb-3">
                    Platform Metrics
                  </h4>
                  <div className="space-y-3">
                    {[
                      { label: "Active Students", value: activeStudentsCount },
                      { label: "Admin Users", value: adminUsersCount },
                      {
                        label: "Total Challenges Taken",
                        value: adminStats.totalAttempts,
                      },
                      {
                        label: "Questions in Database",
                        value: adminStats.totalQuestions,
                      },
                    ].map(metric => (
                      <div
                        key={metric.label}
                        className="flex justify-between p-2 rounded-lg"
                        style={{ background: "rgba(0,245,255,0.03)" }}
                      >
                        <span className="text-sm" style={{ color: "#C9D4E2" }}>
                          {metric.label}
                        </span>
                        <span className="text-sm text-white font-bold">
                          {metric.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ML Evaluation Tab */}
        {activeTab === "ml" && (
          <div className="space-y-6 tab-content-enter">
            {/* ── Auto-Retraining Panel ── */}
            <div
              className="cyber-card p-6 animate-fadeInUp"
              style={{
                background:
                  "linear-gradient(135deg, rgba(107,31,181,0.08), rgba(0,245,255,0.05))",
                border: "1px solid rgba(107,31,181,0.3)",
              }}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background: "rgba(107,31,181,0.2)",
                      border: "1px solid rgba(107,31,181,0.4)",
                    }}
                  >
                    <RefreshCw
                      className="w-5 h-5"
                      style={{
                        color: "#A855F7",
                        animation: isRetraining
                          ? "spin 1.5s linear infinite"
                          : "none",
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Auto-Retraining System
                    </h3>
                    <p className="text-xs" style={{ color: "#C9D4E2" }}>
                      Model retrains automatically when 100+ new student
                      attempts arrive
                    </p>
                  </div>
                </div>
                <button
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all"
                  style={{
                    background: isRetraining
                      ? "rgba(107,31,181,0.3)"
                      : "linear-gradient(135deg, #6B1FB5, #A855F7)",
                    color: "white",
                    border: "1px solid rgba(168,85,247,0.4)",
                    cursor: isRetraining ? "not-allowed" : "pointer",
                    opacity: isRetraining ? 0.7 : 1,
                  }}
                  onClick={() => !isRetraining && triggerRetrain.mutate()}
                  disabled={isRetraining}
                >
                  <RefreshCw
                    className="w-4 h-4"
                    style={{
                      animation: isRetraining
                        ? "spin 1.5s linear infinite"
                        : "none",
                    }}
                  />
                  {isRetraining ? "Retraining..." : "Retrain Now"}
                </button>
              </div>

              {/* Auto-trigger status */}
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div
                  className="p-3 rounded-xl text-center"
                  style={{
                    background: "rgba(0,245,255,0.05)",
                    border: "1px solid rgba(0,245,255,0.1)",
                  }}
                >
                  <div
                    className="text-2xl font-bold"
                    style={{ color: "#00F5FF", fontFamily: "Orbitron" }}
                  >
                    {retrainStatus?.samplesInfo?.newSamples ?? 0}
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#C9D4E2" }}>
                    New Attempts
                  </div>
                  <div
                    className="text-xs"
                    style={{ color: "rgba(0,245,255,0.5)" }}
                  >
                    since last training
                  </div>
                </div>
                <div
                  className="p-3 rounded-xl text-center"
                  style={{
                    background: "rgba(107,31,181,0.05)",
                    border: "1px solid rgba(107,31,181,0.15)",
                  }}
                >
                  <div
                    className="text-2xl font-bold"
                    style={{ color: "#A855F7", fontFamily: "Orbitron" }}
                  >
                    {retrainStatus?.samplesInfo?.threshold ?? 100}
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#C9D4E2" }}>
                    Auto-Trigger At
                  </div>
                  <div
                    className="text-xs"
                    style={{ color: "rgba(168,85,247,0.5)" }}
                  >
                    new attempts
                  </div>
                </div>
                <div
                  className="p-3 rounded-xl text-center"
                  style={{
                    background: "rgba(34,197,94,0.05)",
                    border: "1px solid rgba(34,197,94,0.1)",
                  }}
                >
                  <div
                    className="text-xs font-bold mb-1"
                    style={{ color: "#22C55E" }}
                  >
                    Last Trained
                  </div>
                  <div className="text-xs" style={{ color: "#C9D4E2" }}>
                    {retrainStatus?.samplesInfo?.lastRetrained
                      ? new Date(
                          retrainStatus.samplesInfo.lastRetrained
                        ).toLocaleDateString()
                      : "Never"}
                  </div>
                </div>
              </div>

              {/* Auto-trigger progress bar */}
              {(() => {
                const newS = retrainStatus?.samplesInfo?.newSamples ?? 0;
                const thresh = retrainStatus?.samplesInfo?.threshold ?? 100;
                const pct = Math.min(100, Math.round((newS / thresh) * 100));
                return (
                  <div className="mb-5">
                    <div
                      className="flex justify-between text-xs mb-2"
                      style={{ color: "#C9D4E2" }}
                    >
                      <span>Auto-retrain progress</span>
                      <span
                        style={{ color: pct >= 100 ? "#22C55E" : "#A855F7" }}
                      >
                        {pct}% ({newS}/{thresh} attempts)
                      </span>
                    </div>
                    <div
                      className="h-3 rounded-full"
                      style={{ background: "rgba(107,31,181,0.15)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          background:
                            pct >= 100
                              ? "linear-gradient(90deg, #22C55E, #4ECDC4)"
                              : "linear-gradient(90deg, #6B1FB5, #A855F7)",
                          boxShadow: `0 0 8px ${pct >= 100 ? "rgba(34,197,94,0.5)" : "rgba(168,85,247,0.4)"}`,
                        }}
                      />
                    </div>
                    {pct >= 100 && (
                      <p className="text-xs mt-1" style={{ color: "#22C55E" }}>
                        ✅ Auto-retraining will trigger on next student
                        challenge submission
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* Current job progress */}
              {retrainStatus?.job && (
                <div
                  className="p-4 rounded-xl"
                  style={{
                    background: "rgba(0,0,0,0.3)",
                    border: "1px solid rgba(107,31,181,0.2)",
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-white">
                      Current Job #{retrainStatus.job.id}
                    </span>
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{
                        background:
                          retrainStatus.job.status === "completed"
                            ? "rgba(34,197,94,0.2)"
                            : retrainStatus.job.status === "failed"
                              ? "rgba(255,107,107,0.2)"
                              : retrainStatus.job.status === "running"
                                ? "rgba(0,245,255,0.2)"
                                : "rgba(255,193,7,0.2)",
                        color:
                          retrainStatus.job.status === "completed"
                            ? "#22C55E"
                            : retrainStatus.job.status === "failed"
                              ? "#FF6B6B"
                              : retrainStatus.job.status === "running"
                                ? "#00F5FF"
                                : "#FFC107",
                      }}
                    >
                      {retrainStatus.job.status === "running"
                        ? "⚡ Running"
                        : retrainStatus.job.status === "completed"
                          ? "✅ Completed"
                          : retrainStatus.job.status === "failed"
                            ? "❌ Failed"
                            : "⏳ Pending"}
                    </span>
                  </div>
                  <div
                    className="h-3 rounded-full mb-2"
                    style={{ background: "rgba(0,245,255,0.1)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${retrainStatus.job.progress}%`,
                        background:
                          retrainStatus.job.status === "completed"
                            ? "linear-gradient(90deg, #22C55E, #4ECDC4)"
                            : retrainStatus.job.status === "failed"
                              ? "linear-gradient(90deg, #FF6B6B, #FF8E8E)"
                              : "linear-gradient(90deg, #00F5FF, #A855F7)",
                        boxShadow: "0 0 10px rgba(0,245,255,0.4)",
                        transition: "width 0.5s ease",
                      }}
                    />
                  </div>
                  <div
                    className="flex justify-between text-xs"
                    style={{ color: "#C9D4E2" }}
                  >
                    <span>{retrainStatus.job.progress}% complete</span>
                    {retrainStatus.job.status === "completed" &&
                      retrainStatus.job.testAccuracy && (
                        <span style={{ color: "#22C55E" }}>
                          New Test Accuracy:{" "}
                          {retrainStatus.job.testAccuracy.toFixed(1)}%
                        </span>
                      )}
                    {retrainStatus.job.status === "failed" && (
                      <span style={{ color: "#FF6B6B" }}>
                        {retrainStatus.job.errorMessage?.slice(0, 60)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Retraining History */}
              {retrainHistory && retrainHistory.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-white mb-3">
                    Retraining History
                  </h4>
                  <div className="space-y-2">
                    {retrainHistory.slice(0, 5).map(job => (
                      <div
                        key={job.id}
                        className="flex items-center justify-between p-3 rounded-lg"
                        style={{
                          background: "rgba(0,0,0,0.2)",
                          border: "1px solid rgba(107,31,181,0.1)",
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="text-xs"
                            style={{
                              color:
                                job.status === "completed"
                                  ? "#22C55E"
                                  : job.status === "failed"
                                    ? "#FF6B6B"
                                    : "#FFC107",
                            }}
                          >
                            {job.status === "completed"
                              ? "✅"
                              : job.status === "failed"
                                ? "❌"
                                : "⏳"}
                          </span>
                          <div>
                            <span className="text-xs font-medium text-white">
                              Job #{job.id}
                            </span>
                            <span
                              className="text-xs ml-2"
                              style={{ color: "rgba(168,85,247,0.8)" }}
                            >
                              {job.trigger === "auto" ? "Auto" : "Manual"}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          {job.testAccuracy && (
                            <div
                              className="text-xs font-bold"
                              style={{ color: "#00F5FF" }}
                            >
                              {job.testAccuracy.toFixed(1)}% test acc
                            </div>
                          )}
                          <div className="text-xs" style={{ color: "#C9D4E2" }}>
                            {job.completedAt
                              ? new Date(job.completedAt).toLocaleDateString()
                              : "In progress"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Model Header */}
            <div
              className="cyber-card p-6 animate-fadeInUp"
              style={{
                background:
                  "linear-gradient(135deg, rgba(0,245,255,0.05), rgba(168,85,247,0.05))",
              }}
            >
              <div className="flex items-center gap-4 mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, #00F5FF22, #A855F722)",
                    border: "1px solid rgba(0,245,255,0.3)",
                  }}
                >
                  <Brain className="w-7 h-7" style={{ color: "#00F5FF" }} />
                </div>
                <div>
                  <h2
                    className="text-xl font-bold text-white"
                    style={{ fontFamily: "Orbitron" }}
                  >
                    {mlOverview?.model || "ML Model"}
                  </h2>
                  <p className="text-sm" style={{ color: "#C9D4E2" }}>
                    {mlOverview
                      ? `Loaded from the latest evaluation run with ${mlOverview.totalSamples.toLocaleString()} samples`
                      : "Live evaluation data is unavailable right now."}
                  </p>
                </div>
                <div
                  className="ml-auto px-4 py-2 rounded-xl text-sm font-bold"
                  style={{
                    background: "rgba(34,197,94,0.15)",
                    border: "1px solid rgba(34,197,94,0.4)",
                    color: "#22C55E",
                  }}
                >
                  ✅ Production Ready
                </div>
              </div>
              {/* Model Metadata */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {mlMetaCards.map((m, i) => (
                  <div
                    key={m.label}
                    className={`p-4 rounded-xl text-center animate-fadeInUp delay-${i}`}
                    style={{
                      background: "rgba(0,245,255,0.04)",
                      border: "1px solid rgba(0,245,255,0.1)",
                    }}
                  >
                    <div
                      className="text-2xl font-bold"
                      style={{ color: m.color, fontFamily: "Orbitron" }}
                    >
                      {m.value}
                    </div>
                    <div className="text-sm font-medium text-white mt-1">
                      {m.label}
                    </div>
                    <div
                      className="text-xs mt-0.5"
                      style={{ color: "#C9D4E2" }}
                    >
                      {m.sub}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Accuracy Comparison */}
            <div className="cyber-card p-6 animate-fadeInUp delay-1">
              <h3 className="text-base font-bold text-white mb-5 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" style={{ color: "#00F5FF" }} />{" "}
                Accuracy Comparison
              </h3>
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                {mlAccuracyCards.map((acc, i) => (
                  <div
                    key={acc.label}
                    className={`p-5 rounded-xl text-center animate-fadeInUp delay-${i}`}
                    style={{
                      background: acc.bg,
                      border: `1px solid ${acc.border}`,
                    }}
                  >
                    <div
                      className="text-4xl font-bold mb-2"
                      style={{ color: acc.color, fontFamily: "Orbitron" }}
                    >
                      {acc.value}%
                    </div>
                    <div className="text-sm font-medium text-white">
                      {acc.label}
                    </div>
                    <div
                      className="mt-3 h-2 rounded-full"
                      style={{ background: "rgba(255,255,255,0.1)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${acc.value}%`,
                          background: acc.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663159969357/cHIVMsZNamfydibB.png"
                alt="Accuracy Comparison Chart"
                className="w-full rounded-xl"
                style={{ border: "1px solid rgba(0,245,255,0.15)" }}
              />
            </div>

            {/* Confusion Matrix */}
            <div className="cyber-card p-6 animate-fadeInUp delay-2">
              <h3 className="text-base font-bold text-white mb-4">
                Confusion Matrix (Test Set — 150 samples)
              </h3>
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663159969357/XnvIgpqDwMXPLuVP.png"
                alt="Confusion Matrix"
                className="w-full rounded-xl"
                style={{ border: "1px solid rgba(0,245,255,0.15)" }}
              />
            </div>

            {/* Feature Importances */}
            <div className="cyber-card p-6 animate-fadeInUp delay-3">
              <h3 className="text-base font-bold text-white mb-4">
                Feature Importances (Top 19 Features)
              </h3>
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663159969357/XCrrHlhyoAsOsYnK.png"
                alt="Feature Importances"
                className="w-full rounded-xl"
                style={{ border: "1px solid rgba(0,245,255,0.15)" }}
              />
            </div>

            {/* Level Distribution */}
            <div className="cyber-card p-6 animate-fadeInUp delay-4">
              <h3 className="text-base font-bold text-white mb-4">
                Level Distribution (Training Data)
              </h3>
              <img
                src="https://files.manuscdn.com/user_upload_by_module/session_file/310519663159969357/StidDzFfZGpbVWag.png"
                alt="Level Distribution"
                className="w-full rounded-xl"
                style={{ border: "1px solid rgba(0,245,255,0.15)" }}
              />
            </div>

            {/* Classification Report Table */}
            <div className="cyber-card p-6 animate-fadeInUp delay-5">
              <h3 className="text-base font-bold text-white mb-4">
                Per-Level Classification Report
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr
                      style={{ borderBottom: "1px solid rgba(0,245,255,0.15)" }}
                    >
                      {[
                        "Level",
                        "Precision",
                        "Recall",
                        "F1-Score",
                        "Support",
                      ].map(h => (
                        <th
                          key={h}
                          className="text-left py-3 px-3 font-semibold"
                          style={{ color: "#00F5FF" }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {mlClassificationRows.map((row: any, i: number) => (
                      <tr
                        key={row.label}
                        className={`animate-fadeInUp delay-${i}`}
                        style={{
                          borderBottom: "1px solid rgba(0,245,255,0.05)",
                        }}
                      >
                        <td
                          className="py-3 px-3 font-semibold"
                          style={{ color: "#A855F7" }}
                        >
                          {row.label}
                        </td>
                        <td className="py-3 px-3 text-white">
                          {(row.precision * 100).toFixed(1)}%
                        </td>
                        <td className="py-3 px-3 text-white">
                          {(row.recall * 100).toFixed(1)}%
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className="px-2 py-1 rounded-lg text-xs font-bold"
                            style={{
                              background:
                                row.f1Score >= 0.95
                                  ? "rgba(34,197,94,0.2)"
                                  : "rgba(255,193,7,0.2)",
                              color:
                                row.f1Score >= 0.95 ? "#22C55E" : "#FFC107",
                            }}
                          >
                            {(row.f1Score * 100).toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-3 px-3" style={{ color: "#C9D4E2" }}>
                          {row.support}
                        </td>
                      </tr>
                    ))}
                    {mlClassificationRows.length === 0 && (
                      <tr>
                        <td
                          className="py-4 px-3"
                          colSpan={5}
                          style={{ color: "#C9D4E2" }}
                        >
                          No classification report is available for the current
                          model run.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="space-y-8">
            {/* Skeleton loading for admin */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`cyber-card p-6 text-center animate-fadeInUp delay-${i}`}
                >
                  <div className="skeleton skeleton-circle w-10 h-10 mx-auto mb-3" />
                  <div
                    className="skeleton skeleton-title mx-auto"
                    style={{ width: "50%" }}
                  />
                  <div
                    className="skeleton skeleton-text mx-auto"
                    style={{ width: "70%" }}
                  />
                </div>
              ))}
            </div>
            <div className="cyber-card p-6 animate-fadeInUp delay-4">
              <div
                className="skeleton skeleton-title"
                style={{ width: "35%" }}
              />
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className="flex items-center gap-3 mb-3">
                  <div className="skeleton" style={{ width: 60, height: 14 }} />
                  <div className="skeleton flex-1" style={{ height: 14 }} />
                  <div className="skeleton" style={{ width: 50, height: 14 }} />
                  <div className="skeleton" style={{ width: 40, height: 14 }} />
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Feedback Tab */}
        {activeTab === "feedback" && (
          <div className="space-y-6 tab-content-enter">
            <h3 className="text-lg font-bold text-white">Student Feedback</h3>
            {!feedbackList || feedbackList.length === 0 ? (
              <div className="cyber-card p-8 text-center">
                <p style={{ color: "#C9D4E2" }}>No feedback submitted yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {feedbackList.map((fb: any) => (
                  <div
                    key={fb.id}
                    className="cyber-card p-4 animate-fadeInUp"
                    style={{
                      border: fb.isRead
                        ? "1px solid rgba(0,245,255,0.1)"
                        : "1px solid rgba(0,245,255,0.4)",
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="px-2 py-0.5 rounded-full text-xs font-semibold capitalize"
                            style={{
                              background: "rgba(0,245,255,0.1)",
                              color: "#00F5FF",
                            }}
                          >
                            {fb.type}
                          </span>
                          {!fb.isRead && (
                            <span
                              className="px-2 py-0.5 rounded-full text-xs font-semibold"
                              style={{
                                background: "rgba(255,193,7,0.15)",
                                color: "#FFC107",
                              }}
                            >
                              New
                            </span>
                          )}
                          <span
                            className="text-xs"
                            style={{ color: "#C9D4E2" }}
                          >
                            {fb.userName || `User #${fb.userId}`} —{" "}
                            {new Date(fb.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-white text-sm">{fb.message}</p>
                      </div>
                      {!fb.isRead && (
                        <button
                          className="px-3 py-1 rounded text-xs font-semibold shrink-0"
                          style={{
                            background: "rgba(76,205,196,0.15)",
                            color: "#4ECDC4",
                            border: "1px solid rgba(76,205,196,0.3)",
                          }}
                          onClick={() => markFeedbackRead.mutate({ id: fb.id })}
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
