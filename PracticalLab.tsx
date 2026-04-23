import { useParams, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Terminal, ArrowLeft, BookOpen } from "lucide-react";

export default function PracticalLab() {
  const { labId } = useParams<{ labId: string }>();
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const {
    data: lab,
    isLoading,
    isError,
  } = trpc.labs.getBySlug.useQuery(
    { slug: labId ?? "" },
    {
      enabled: isAuthenticated && !!labId,
      retry: false,
    }
  );

  if (!loading && !isAuthenticated) {
    window.location.href = "/login";
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[linear-gradient(135deg,#0B1F3A_0%,#142C4F_40%,#1a1a4e_70%,#6B1FB5_100%)] text-white flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#00F5FF] border-t-transparent" />
      </div>
    );
  }

  if (!lab || isError) {
    return (
      <div className="min-h-screen bg-[linear-gradient(135deg,#0B1F3A_0%,#142C4F_40%,#1a1a4e_70%,#6B1FB5_100%)] text-white">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <button
            onClick={() => navigate("/labs")}
            className="flex items-center gap-2 text-sm text-[#00F5FF] hover:underline mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Labs
          </button>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-[#C9D4E2]">
            This lab does not exist or is not available.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#0B1F3A_0%,#142C4F_40%,#1a1a4e_70%,#6B1FB5_100%)] text-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Back */}
        <button
          onClick={() => navigate("/labs")}
          className="flex items-center gap-2 text-sm text-[#00F5FF] hover:underline mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Labs
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <Terminal className="w-7 h-7 text-[#00F5FF]" />
          <h1 className="text-2xl font-black">{lab.title}</h1>
        </div>
        <p className="text-gray-400 mb-8">{lab.description}</p>

        {/* Instructions */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-[#00F5FF]" />
            <h2 className="font-bold text-lg">Instructions</h2>
          </div>
          <ol className="space-y-3">
            {lab.instructions.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm text-gray-300"
              >
                <span className="mt-0.5 w-6 h-6 rounded-full bg-[#00F5FF]/10 text-[#00F5FF] text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        {/* Coming Soon Notice */}
        <div className="rounded-2xl border border-[#00F5FF]/20 bg-[#00F5FF]/5 p-6 text-center">
          <Terminal className="w-10 h-10 text-[#00F5FF] mx-auto mb-3 opacity-60" />
          <p className="text-[#00F5FF] font-semibold">
            Interactive Environment Coming Soon
          </p>
          <p className="text-sm text-gray-400 mt-1">
            The hands-on lab environment is under development. Check back soon!
          </p>
        </div>
      </div>
    </div>
  );
}
