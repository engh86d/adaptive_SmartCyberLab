import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { FlaskConical, ArrowRight } from "lucide-react";

const DIFFICULTY_CLASSES: Record<string, string> = {
  Easy: "bg-[rgba(78,205,196,0.13)] text-[#4ECDC4]",
  Medium: "bg-[rgba(255,193,7,0.13)] text-[#FFC107]",
  Hard: "bg-[rgba(255,107,107,0.13)] text-[#FF6B6B]",
};

export default function Labs() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const { data: labs, isLoading } = trpc.labs.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (!loading && !isAuthenticated) {
    window.location.href = "/login";
    return null;
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#0B1F3A_0%,#142C4F_40%,#1a1a4e_70%,#6B1FB5_100%)] text-white">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="mb-10">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-sm text-[#00F5FF] hover:underline mb-4 flex items-center gap-1"
          >
            ← Back to Dashboard
          </button>
          <div className="flex items-center gap-3 mb-2">
            <FlaskConical className="w-8 h-8 text-[#00F5FF]" />
            <h1 className="text-3xl font-black">Practical Labs</h1>
          </div>
          <p className="text-gray-400">
            Hands-on cybersecurity labs to sharpen your practical skills.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <div className="col-span-full flex justify-center py-10">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#00F5FF] border-t-transparent" />
            </div>
          ) : labs && labs.length > 0 ? (
            labs.map(lab => (
              <div
                key={lab.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 flex flex-col gap-4 hover:border-[#00F5FF]/40 transition-all cursor-pointer group"
                onClick={() => navigate(`/labs/${lab.slug}`)}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${DIFFICULTY_CLASSES[lab.difficulty] ?? "bg-[rgba(0,245,255,0.13)] text-[#00F5FF]"}`}
                  >
                    {lab.difficulty}
                  </span>
                  <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-[#00F5FF] transition-colors" />
                </div>
                <h2 className="text-lg font-bold">{lab.title}</h2>
                <p className="text-sm text-gray-400 flex-1">
                  {lab.description}
                </p>
                <button className="mt-2 w-full py-2 rounded-xl text-sm font-semibold border border-[#00F5FF]/30 text-[#00F5FF] hover:bg-[#00F5FF]/10 transition-colors">
                  Start Lab
                </button>
              </div>
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-[#C9D4E2]">
              No labs are available yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
