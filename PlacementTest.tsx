import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation, useParams } from "wouter";
import {
  Shield,
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Brain,
} from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";

type Answer = { questionId: number; answer: string; timeTaken: number };

export default function PlacementTest() {
  const { isAuthenticated, loading } = useAuth();
  const params = useParams();
  const categoryId = parseInt(params["categoryId"] || "1");
  const [, navigate] = useLocation();

  const { data: category } = trpc.categories.getById.useQuery({
    id: categoryId,
  });
  const { data: questions, isLoading } =
    trpc.questions.getForPlacement.useQuery({ categoryId });
  const submitPlacement = trpc.placement.submit.useMutation();

  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [timer, setTimer] = useState(0);
  const [phase, setPhase] = useState<"intro" | "test" | "result" | "choose">(
    "intro"
  );
  const [result, setResult] = useState<{
    score: number;
    correctCount: number;
    totalQuestions: number;
    recommendedLevel: string;
  } | null>(null);
  const [chosenLevel, setChosenLevel] = useState<
    "Easy" | "Medium" | "Hard" | null
  >(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    if (phase === "test") {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [phase, currentQ]);

  const handleAnswer = useCallback(() => {
    if (!selectedAnswer || !questions) return;
    const newAnswers = [
      ...answers,
      {
        questionId: questions[currentQ].id,
        answer: selectedAnswer,
        timeTaken: timer,
      },
    ];
    setAnswers(newAnswers);

    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelectedAnswer(null);
      setTimer(0);
    } else {
      // Submit placement test
      clearInterval(timerRef.current);
      setPhase("result");
      submitPlacement.mutate(
        { categoryId, answers: newAnswers, chosenLevel: "Medium" },
        {
          onSuccess: data => {
            setResult(data);
            setChosenLevel(data.recommendedLevel as "Easy" | "Medium" | "Hard");
          },
        }
      );
    }
  }, [
    selectedAnswer,
    questions,
    currentQ,
    timer,
    answers,
    categoryId,
    submitPlacement,
  ]);

  const handleSkipPlacement = () => {
    setPhase("choose");
    setChosenLevel("Medium");
  };

  const startChallenge = () => {
    if (!chosenLevel) return;
    const levelMap: Record<string, number> = { Easy: 1, Medium: 2, Hard: 3 };
    navigate(`/challenge/${categoryId}/${levelMap[chosenLevel]}`);
  };

  if (!isAuthenticated && !loading) {
    window.location.href = "/login";
    return null;
  }

  if (!isLoading && questions && questions.length === 0) {
    return (
      <div className="min-h-screen bg-[linear-gradient(135deg,_#0B1F3A_0%,_#142C4F_40%,_#1a1a4e_70%,_#6B1FB5_100%)]">
        <div className="container py-20 max-w-3xl mx-auto">
          <div className="cyber-card p-10 text-center">
            <h2 className="text-2xl font-bold text-white mb-3">No Real Placement Questions Available</h2>
            <p className="text-[#C9D4E2] mb-6">
              This category currently has no valid placement questions in the dataset.
            </p>
            <button className="cyber-btn" onClick={() => navigate("/categories")}>
              Back to Categories
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,_#0B1F3A_0%,_#142C4F_40%,_#1a1a4e_70%,_#6B1FB5_100%)]">
      {/* Header */}
      <div className="sticky top-0 z-50 border-b border-[rgba(0,245,255,0.1)] bg-[rgba(11,31,58,0.9)] backdrop-blur-[20px]">
        <div className="container flex items-center h-16 gap-4">
          <button
            onClick={() => navigate("/categories")}
            className="text-gray-400 hover:text-[#00F5FF] transition-colors"
            aria-label="Back to categories"
            title="Back to categories"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-[#00F5FF]" />
            <span className="text-white font-semibold">
              {category?.name || "Loading..."}
            </span>
          </div>
          {phase === "test" && questions && (
            <div className="ml-auto flex items-center gap-4">
              <span className="text-sm text-[#C9D4E2]">
                Question {currentQ + 1}/{questions.length}
              </span>
              <div className="flex items-center gap-1 text-[#00F5FF]">
                <Clock className="w-4 h-4" />
                <span className="font-mono">{timer}s</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container py-12 max-w-3xl mx-auto">
        {/* Intro Phase */}
        {phase === "intro" && (
          <div className="cyber-card p-10 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[rgba(0,245,255,0.3)] bg-[rgba(0,245,255,0.1)]">
              <Brain className="w-10 h-10 text-[#00F5FF]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              Smart Placement Test
            </h1>
            <p className="mb-2 text-lg text-[#C9D4E2]">
              Category:{" "}
              <span className="text-[#00F5FF] font-semibold">
                {category?.name}
              </span>
            </p>
            <p className="mb-8 text-[#C9D4E2]">
              This test consists of{" "}
              <strong className="text-white">5 questions</strong> (Medium to
              Hard difficulty) to determine your optimal starting level. We'll
              measure your accuracy, speed, and problem-solving approach.
            </p>

            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "Questions", value: "5" },
                { label: "Difficulty", value: "Med-Hard" },
                { label: "Time", value: "No Limit" },
              ].map(item => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[rgba(0,245,255,0.1)] bg-[rgba(0,245,255,0.05)] p-4"
                >
                  <div className="text-xl font-bold text-[#00F5FF]">
                    {item.value}
                  </div>
                  <div className="text-xs text-[#C9D4E2]">{item.label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3">
              <button
                className="cyber-btn text-lg"
                onClick={() => setPhase("test")}
              >
                Start Placement Test
              </button>
              <button
                className="rounded-full border border-[rgba(0,245,255,0.2)] px-6 py-3 text-[#00F5FF] transition-all hover:bg-[rgba(0,245,255,0.1)]"
                onClick={handleSkipPlacement}
              >
                Skip & Choose Level Manually
              </button>
            </div>
          </div>
        )}

        {/* Test Phase */}
        {phase === "test" && questions && questions[currentQ] && (
          <div className="space-y-6">
            {/* Enhanced Progress Bar */}
            <div className="cyber-card p-4">
              {/* Header row: label + counter */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-[#C9D4E2]">
                  Placement Progress
                </span>
                <span className="text-sm font-bold text-[#00F5FF]">
                  Question{" "}
                  <span className="font-['Orbitron']">{currentQ + 1}</span> of{" "}
                  <span className="font-['Orbitron']">{questions.length}</span>
                </span>
              </div>

              {/* Step dots */}
              <div className="flex items-center gap-2 mb-3">
                {questions.map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center gap-1"
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-300 ${
                        i < currentQ
                          ? "border-[#00F5FF] bg-[linear-gradient(135deg,_#00F5FF,_#6B1FB5)] text-[#0B1F3A]"
                          : i === currentQ
                            ? "scale-110 border-[#00F5FF] bg-[rgba(0,245,255,0.25)] text-[#00F5FF] shadow-[0_0_12px_rgba(0,245,255,0.5)]"
                            : "border-[rgba(0,245,255,0.2)] bg-[rgba(0,245,255,0.05)] text-[#4B6280]"
                      }`}
                    >
                      {i < currentQ ? "✓" : i + 1}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bar */}
              <div className="grid w-full grid-cols-5 gap-1 rounded-full bg-[rgba(0,245,255,0.1)] p-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 rounded-full transition-all duration-500 ${
                      i <= currentQ
                        ? "bg-[linear-gradient(90deg,_#00F5FF,_#6B1FB5)] shadow-[0_0_10px_rgba(0,245,255,0.5)]"
                        : "bg-transparent"
                    }`}
                  />
                ))}
              </div>

              {/* Percentage */}
              <div className="flex justify-between mt-1">
                <span className="text-xs text-[rgba(0,245,255,0.5)]">0%</span>
                <span className="text-xs font-semibold text-[#00F5FF]">
                  {Math.round(((currentQ + 1) / questions.length) * 100)}%
                  Complete
                </span>
                <span className="text-xs text-[rgba(0,245,255,0.5)]">100%</span>
              </div>
            </div>

            <div className="cyber-card p-8">
              <div className="mb-2 text-sm text-[#00F5FF] font-medium">
                {questions[currentQ].title}
              </div>
              <h2 className="text-xl font-bold text-white mb-8">
                {questions[currentQ].question}
              </h2>

              <div className="space-y-3">
                {["A", "B", "C", "D"].map(opt => {
                  const q = questions[currentQ];
                  const optionText =
                    opt === "A"
                      ? q.optionA
                      : opt === "B"
                        ? q.optionB
                        : opt === "C"
                          ? q.optionC
                          : q.optionD;
                  const isSelected = selectedAnswer === opt;

                  return (
                    <button
                      key={opt}
                      className={`w-full rounded-xl border p-4 text-left transition-all duration-200 ${
                        isSelected
                          ? "border-[rgba(0,245,255,0.5)] bg-[rgba(0,245,255,0.15)] shadow-[0_0_15px_rgba(0,245,255,0.2)]"
                          : "border-[rgba(0,245,255,0.1)] bg-[rgba(0,245,255,0.03)]"
                      }`}
                      onClick={() => setSelectedAnswer(opt)}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                            isSelected
                              ? "bg-[rgba(0,245,255,0.3)] text-[#00F5FF]"
                              : "bg-[rgba(0,245,255,0.1)] text-[#C9D4E2]"
                          }`}
                        >
                          {opt}
                        </div>
                        <span
                          className={
                            isSelected ? "text-white" : "text-gray-300"
                          }
                        >
                          {optionText}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  onClick={handleAnswer}
                  disabled={!selectedAnswer}
                  className={`cyber-btn ${selectedAnswer ? "opacity-100" : "opacity-50"}`}
                >
                  {currentQ < questions.length - 1
                    ? "Next Question"
                    : "Submit Test"}{" "}
                  <ChevronRight className="w-5 h-5 inline ml-1" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Result Phase */}
        {phase === "result" && result && (
          <div className="cyber-card p-10 text-center">
            <div
              className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 ${
                result.score >= 70
                  ? "border-[rgba(76,205,196,0.4)] bg-[rgba(76,205,196,0.15)]"
                  : result.score >= 40
                    ? "border-[rgba(255,193,7,0.4)] bg-[rgba(255,193,7,0.15)]"
                    : "border-[rgba(255,107,107,0.4)] bg-[rgba(255,107,107,0.15)]"
              }`}
            >
              {result.score >= 40 ? (
                <CheckCircle2 className="w-10 h-10 text-[#4ECDC4]" />
              ) : (
                <XCircle className="w-10 h-10 text-[#FF6B6B]" />
              )}
            </div>

            <h2 className="text-3xl font-bold text-white mb-2">
              Placement Complete!
            </h2>
            <p className="mb-6 text-lg text-[#C9D4E2]">
              You scored{" "}
              <span className="text-[#00F5FF] font-bold">
                {result.correctCount}/{result.totalQuestions}
              </span>{" "}
              ({result.score.toFixed(0)}%)
            </p>

            <div className="mb-8 rounded-xl border border-[rgba(0,245,255,0.15)] bg-[rgba(0,245,255,0.05)] p-6">
              <p className="mb-2 text-sm text-[#C9D4E2]">
                Based on your placement result, we recommend:
              </p>
              <div className="cyber-glow-text text-3xl font-bold text-[#00F5FF] font-['Orbitron']">
                {result.recommendedLevel} Level
              </div>
            </div>

            <p className="mb-4 text-sm text-[#C9D4E2]">
              Choose your preferred level:
            </p>
            <div className="flex justify-center gap-4 mb-8">
              {(["Easy", "Medium", "Hard"] as const).map(level => (
                <button
                  key={level}
                  className={`rounded-xl px-6 py-3 font-semibold transition-all ${
                    chosenLevel === level
                      ? "border-2 border-[#00F5FF] bg-[rgba(0,245,255,0.2)] text-[#00F5FF] shadow-[0_0_15px_rgba(0,245,255,0.3)]"
                      : "border border-[rgba(0,245,255,0.15)] bg-[rgba(0,245,255,0.03)] text-[#C9D4E2]"
                  }`}
                  onClick={() => setChosenLevel(level)}
                >
                  {level}
                  {level === result.recommendedLevel && (
                    <span className="block text-xs mt-1 opacity-70">
                      Recommended
                    </span>
                  )}
                </button>
              ))}
            </div>

            <button className="cyber-btn text-lg" onClick={startChallenge}>
              Start Challenge <ChevronRight className="w-5 h-5 inline ml-1" />
            </button>
          </div>
        )}

        {/* Manual Choose Phase (skipped placement) */}
        {phase === "choose" && (
          <div className="cyber-card p-10 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Choose Your Level
            </h2>
            <p className="mb-8 text-[#C9D4E2]">
              Select the difficulty level for your challenge
            </p>

            <div className="flex justify-center gap-4 mb-8">
              {(["Easy", "Medium", "Hard"] as const).map(level => (
                <button
                  key={level}
                  className={`rounded-xl px-8 py-4 font-semibold transition-all ${
                    chosenLevel === level
                      ? "border-2 border-[#00F5FF] bg-[rgba(0,245,255,0.2)] text-[#00F5FF] shadow-[0_0_15px_rgba(0,245,255,0.3)]"
                      : "border border-[rgba(0,245,255,0.15)] bg-[rgba(0,245,255,0.03)] text-[#C9D4E2]"
                  }`}
                  onClick={() => setChosenLevel(level)}
                >
                  <div className="text-2xl mb-1">
                    {level === "Easy" ? "🟢" : level === "Medium" ? "🟡" : "🔴"}
                  </div>
                  {level}
                </button>
              ))}
            </div>

            <button
              className={`cyber-btn text-lg ${chosenLevel ? "opacity-100" : "opacity-50"}`}
              onClick={startChallenge}
              disabled={!chosenLevel}
            >
              Start Challenge <ChevronRight className="w-5 h-5 inline ml-1" />
            </button>
          </div>
        )}

        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#00F5FF] border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}
