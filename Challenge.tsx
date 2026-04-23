import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation, useParams } from "wouter";
import {
  Shield,
  ArrowLeft,
  Clock,
  Lightbulb,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";

type QuestionResponse = {
  questionId: number;
  selectedAnswer: string;
  isCorrect: boolean;
  timeTaken: number;
  hintsUsed: number;
  attempts: number;
};

export default function Challenge() {
  const { isAuthenticated, loading } = useAuth();
  const params = useParams();
  const categoryId = parseInt(params["categoryId"] || "1");
  const level = parseInt(params["level"] || "1");
  const [, navigate] = useLocation();

  const { data: category } = trpc.categories.getById.useQuery({
    id: categoryId,
  });
  const { data: questions, isLoading } =
    trpc.questions.getForChallenge.useQuery({ categoryId, level });
  const checkAnswer = trpc.questions.checkAnswer.useMutation();
  const submitChallenge = trpc.challenge.submit.useMutation();

  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [responses, setResponses] = useState<QuestionResponse[]>([]);
  const [timer, setTimer] = useState(0);
  const [totalTimer, setTotalTimer] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0); // total hints for entire challenge
  const [showHint, setShowHint] = useState(false);
  const [questionHintsUsed, setQuestionHintsUsed] = useState(0); // hints used for current question
  const [attempts, setAttempts] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [correctAnswer, setCorrectAnswer] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const levelNames = ["", "Easy", "Medium", "Hard"];
  const levelColors = ["", "#4ECDC4", "#FFC107", "#FF6B6B"];

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimer(t => t + 1);
      setTotalTimer(t => t + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    setTimer(0);
    setSelectedAnswer(null);
    setAnswered(false);
    setIsCorrect(null);
    setCorrectAnswer(null);
    setShowHint(false);
    setQuestionHintsUsed(0); // reset per-question hint tracking only
    setAttempts(0);
  }, [currentQ]);

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer || !questions || answered) return;
    setAttempts(a => a + 1);

    const result = await checkAnswer.mutateAsync({
      questionId: questions[currentQ].id,
      answer: selectedAnswer,
    });

    setIsCorrect(result.isCorrect);
    setCorrectAnswer(result.correctAnswer);
    setAnswered(true);

    const response: QuestionResponse = {
      questionId: questions[currentQ].id,
      selectedAnswer,
      isCorrect: result.isCorrect,
      timeTaken: timer,
      hintsUsed: questionHintsUsed,
      attempts: attempts + 1,
    };

    setResponses(prev => [...prev, response]);
  };

  const handleNext = async () => {
    if (!questions) return;

    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      // Submit entire challenge
      setSubmitting(true);
      try {
        const result = await submitChallenge.mutateAsync({
          categoryId,
          level,
          responses,
        });
        // Navigate to result page with data in state
        navigate(`/result/${result.attemptId}`);
      } catch (err) {
        console.error("Submit error:", err);
        setSubmitting(false);
      }
    }
  };

  const MAX_HINTS = 3; // 3 hints total per entire challenge
  const hintsRemaining = MAX_HINTS - hintsUsed;

  const handleHint = () => {
    if (hintsUsed >= MAX_HINTS) return;
    setShowHint(true);
    setHintsUsed(h => h + 1); // global challenge hint counter
    setQuestionHintsUsed(h => h + 1); // per-question counter for saving
  };

  const getHintText = () => {
    if (!questions || !questions[currentQ]) return "";
    const q = questions[currentQ] as (typeof questions)[0] & {
      hint?: string | null;
    };
    // Use real hint from DB if available, otherwise fallback
    if (q.hint) return q.hint;
    return "Think carefully about the core concept. Try eliminating the least likely options first.";
  };

  if (!isAuthenticated && !loading) {
    window.location.href = "/login";
    return null;
  }

  if (isLoading || !questions) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[linear-gradient(135deg,_#0B1F3A_0%,_#142C4F_40%,_#1a1a4e_70%,_#6B1FB5_100%)]">
        <div className="w-12 h-12 border-4 border-[#00F5FF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-[linear-gradient(135deg,_#0B1F3A_0%,_#142C4F_40%,_#1a1a4e_70%,_#6B1FB5_100%)]">
        <div className="container py-20 max-w-3xl mx-auto">
          <div className="cyber-card p-10 text-center">
            <h2 className="text-2xl font-bold text-white mb-3">
              No Real Challenge Questions Available
            </h2>
            <p className="text-[#C9D4E2] mb-6">
              This category/level does not currently have valid question content
              in the dataset.
            </p>
            <button
              className="cyber-btn"
              onClick={() => navigate("/categories")}
            >
              Back to Categories
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];
  const progress = ((currentQ + (answered ? 1 : 0)) / questions.length) * 100;
  const levelBadgeClass =
    level === 1
      ? "border-[#4ECDC440] bg-[#4ECDC420] text-[#4ECDC4]"
      : level === 2
        ? "border-[#FFC10740] bg-[#FFC10720] text-[#FFC107]"
        : "border-[#FF6B6B40] bg-[#FF6B6B20] text-[#FF6B6B]";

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
            <span className="text-white font-semibold">{category?.name}</span>
            <span
              className={`rounded-full border px-2 py-0.5 text-xs font-bold ${levelBadgeClass}`}
            >
              {levelNames[level]}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-6">
            <span className="text-sm text-[#C9D4E2]">
              Q {currentQ + 1}/{questions.length}
            </span>
            <div className="flex items-center gap-1 text-[#00F5FF]">
              <Clock className="w-4 h-4" />
              <span className="font-mono text-sm">
                {Math.floor(totalTimer / 60)}:
                {(totalTimer % 60).toString().padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8 max-w-3xl mx-auto">
        {/* Intro Video for SQL Injection (categoryId=1) */}
        {categoryId === 1 && (
          <div className="mb-6 overflow-hidden rounded-xl border border-[rgba(0,245,255,0.3)] bg-[rgba(0,10,30,0.6)]">
            <div className="flex items-center gap-2 border-b border-[rgba(0,245,255,0.2)] px-4 py-3">
              <span className="w-2 h-2 rounded-full bg-[#00F5FF] animate-pulse" />
              <span className="text-sm font-semibold text-[#00F5FF]">
                SQL Injection — Intro Video
              </span>
            </div>
            <video
              controls
              className="max-h-[340px] w-full bg-black"
              preload="metadata"
            >
              <source src="/videos/sql-intro.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        )}

        {/* Intro Video for Network Security (categoryId=2) */}
        {categoryId === 2 && (
          <div className="mb-6 overflow-hidden rounded-xl border border-[rgba(0,245,255,0.2)] bg-[rgba(0,10,30,0.6)]">
            <div className="flex items-center gap-2 border-b border-[rgba(0,245,255,0.15)] px-4 py-3">
              <span className="w-2 h-2 rounded-full bg-[#00F5FF] animate-pulse" />
              <span className="text-sm font-semibold text-[#00F5FF]">
                Network Security — Intro Video
              </span>
            </div>
            <video
              controls
              className="max-h-[340px] w-full bg-black"
              preload="metadata"
            >
              <source src="/videos/network-intro.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        )}

        {/* Intro Video for Digital Forensics (categoryId=3) */}
        {categoryId === 3 && (
          <div className="mb-6 overflow-hidden rounded-xl border border-[rgba(107,31,181,0.4)] bg-[rgba(0,10,30,0.6)]">
            <div className="flex items-center gap-2 border-b border-[rgba(107,31,181,0.3)] px-4 py-3">
              <span className="w-2 h-2 rounded-full bg-[#B44FFF] animate-pulse" />
              <span className="text-sm font-semibold text-[#B44FFF]">
                Digital Forensics — Intro Video
              </span>
            </div>
            <video
              controls
              className="max-h-[340px] w-full bg-black"
              preload="metadata"
            >
              <source src="/videos/forensics-intro.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        )}

        {/* Progress bar */}
        <div className="mb-8 grid w-full grid-cols-10 gap-1 rounded-full bg-[rgba(0,245,255,0.1)] p-1">
          {Array.from({ length: 10 }).map((_, i) => {
            const fill = (progress / 100) * 10;
            const filledClass =
              i + 1 <= fill
                ? "bg-[linear-gradient(90deg,_#00F5FF,_#6B1FB5)] shadow-[0_0_10px_rgba(0,245,255,0.5)]"
                : "bg-transparent";
            return (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-500 ${filledClass}`}
              />
            );
          })}
        </div>

        {/* Question card */}
        <div className="cyber-card p-8 mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-[#00F5FF] font-medium">
              {q.title}
            </span>
            <div className="flex items-center gap-1 text-sm text-[#C9D4E2]">
              <Clock className="w-3.5 h-3.5" />
              <span className="font-mono">{timer}s</span>
            </div>
          </div>

          <h2 className="text-xl font-bold text-white mb-8 leading-relaxed">
            {q.question}
          </h2>

          <div className="space-y-3">
            {(["A", "B", "C", "D"] as const).map(opt => {
              const optionText =
                opt === "A"
                  ? q.optionA
                  : opt === "B"
                    ? q.optionB
                    : opt === "C"
                      ? q.optionC
                      : q.optionD;
              const isSelected = selectedAnswer === opt;
              const isCorrectOpt = answered && correctAnswer === opt;
              const isWrongSelected = answered && isSelected && !isCorrect;

              let bgColor = "rgba(0,245,255,0.03)";
              let borderColor = "rgba(0,245,255,0.1)";

              if (answered) {
                if (isCorrectOpt) {
                  bgColor = "rgba(76,205,196,0.15)";
                  borderColor = "rgba(76,205,196,0.5)";
                } else if (isWrongSelected) {
                  bgColor = "rgba(255,107,107,0.15)";
                  borderColor = "rgba(255,107,107,0.5)";
                }
              } else if (isSelected) {
                bgColor = "rgba(0,245,255,0.15)";
                borderColor = "rgba(0,245,255,0.5)";
              }

              return (
                <button
                  key={opt}
                  className={`w-full rounded-xl border p-4 text-left transition-all duration-200 ${
                    answered
                      ? isCorrectOpt
                        ? "border-[rgba(76,205,196,0.5)] bg-[rgba(76,205,196,0.15)]"
                        : isWrongSelected
                          ? "border-[rgba(255,107,107,0.5)] bg-[rgba(255,107,107,0.15)]"
                          : "border-[rgba(0,245,255,0.1)] bg-[rgba(0,245,255,0.03)]"
                      : isSelected
                        ? "border-[rgba(0,245,255,0.5)] bg-[rgba(0,245,255,0.15)]"
                        : "border-[rgba(0,245,255,0.1)] bg-[rgba(0,245,255,0.03)]"
                  }`}
                  onClick={() => !answered && setSelectedAnswer(opt)}
                  disabled={answered}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        isCorrectOpt
                          ? "bg-[rgba(76,205,196,0.3)] text-[#4ECDC4]"
                          : isWrongSelected
                            ? "bg-[rgba(255,107,107,0.3)] text-[#FF6B6B]"
                            : isSelected
                              ? "bg-[rgba(0,245,255,0.3)] text-[#00F5FF]"
                              : "bg-[rgba(0,245,255,0.1)] text-[#C9D4E2]"
                      }`}
                    >
                      {isCorrectOpt ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : isWrongSelected ? (
                        <XCircle className="w-4 h-4" />
                      ) : (
                        opt
                      )}
                    </div>
                    <span
                      className={
                        answered && isCorrectOpt
                          ? "text-[#4ECDC4] font-medium"
                          : answered && isWrongSelected
                            ? "text-[#FF6B6B]"
                            : isSelected
                              ? "text-white"
                              : "text-gray-300"
                      }
                    >
                      {optionText}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Hint section */}
          {!answered && (
            <div className="mt-6">
              {/* Hints counter bar — 3 hints total per challenge */}
              <div className="flex items-center gap-2 mb-3">
                {[1, 2, 3].map(i => (
                  <div
                    key={i}
                    className={
                      i <= hintsUsed
                        ? "h-1.5 w-8 rounded-full bg-[#FFC107] transition-all duration-300"
                        : "h-1.5 w-8 rounded-full bg-[rgba(255,193,7,0.2)] transition-all duration-300"
                    }
                  />
                ))}
                <span
                  className={
                    hintsRemaining === 0
                      ? "text-xs text-[#FF6B6B]"
                      : "text-xs text-[rgba(255,193,7,0.7)]"
                  }
                >
                  {hintsRemaining === 0
                    ? "No hints left for this challenge"
                    : `${hintsUsed}/3 hints used (challenge total)`}
                </span>
              </div>

              {!showHint ? (
                <button
                  className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-all ${
                    hintsRemaining === 0
                      ? "border-[rgba(255,107,107,0.2)] text-[rgba(255,107,107,0.5)] opacity-60"
                      : "border-[rgba(255,193,7,0.2)] text-[#FFC107]"
                  }`}
                  onClick={handleHint}
                  disabled={hintsRemaining === 0}
                >
                  <Lightbulb className="w-4 h-4" />
                  {hintsRemaining === 0
                    ? "No hints remaining"
                    : `Use Hint (${hintsUsed}/3 used)`}
                </button>
              ) : (
                <div className="rounded-xl border border-[rgba(255,193,7,0.15)] bg-[rgba(255,193,7,0.05)] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-[#FFC107]" />
                      <span className="text-sm font-medium text-[#FFC107]">
                        Hint {hintsUsed}/3
                      </span>
                    </div>
                    {hintsRemaining > 0 && (
                      <button
                        className="rounded border border-[rgba(255,193,7,0.2)] px-2 py-1 text-xs text-[rgba(255,193,7,0.7)]"
                        onClick={handleHint}
                      >
                        Next Hint
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-[#C9D4E2]">{getHintText()}</p>
                </div>
              )}
            </div>
          )}

          {/* Answer feedback */}
          {answered && (
            <div
              className={`mt-6 rounded-xl border p-4 ${isCorrect ? "border-[rgba(76,205,196,0.2)] bg-[rgba(76,205,196,0.08)]" : "border-[rgba(255,107,107,0.2)] bg-[rgba(255,107,107,0.08)]"}`}
            >
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-[#4ECDC4]" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#FF6B6B]" />
                )}
                <span
                  className={`font-semibold ${isCorrect ? "text-[#4ECDC4]" : "text-[#FF6B6B]"}`}
                >
                  {isCorrect ? "Correct!" : "Incorrect"}
                </span>
              </div>
              {!isCorrect && (
                <p className="text-sm mt-1 text-[#C9D4E2]">
                  The correct answer is{" "}
                  <strong className="text-[#4ECDC4]">{correctAnswer}</strong>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex justify-between items-center">
          <div className="text-sm text-[#C9D4E2]">
            Score:{" "}
            <span className="text-[#00F5FF] font-bold">
              {responses.filter(r => r.isCorrect).length}/{responses.length}
            </span>
          </div>

          {!answered ? (
            <button
              className={`cyber-btn ${selectedAnswer ? "opacity-100" : "opacity-50"}`}
              onClick={handleSubmitAnswer}
              disabled={!selectedAnswer || submitting}
            >
              Submit Answer
            </button>
          ) : (
            <button
              className="cyber-btn flex items-center gap-2"
              onClick={handleNext}
              disabled={submitting}
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-[#0B1F3A] border-t-transparent rounded-full animate-spin" />
              ) : currentQ < questions.length - 1 ? (
                <>
                  Next Question <ChevronRight className="w-5 h-5" />
                </>
              ) : (
                <>
                  Finish Challenge <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
