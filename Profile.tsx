import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  User,
  Mail,
  Shield,
  Star,
  Trophy,
  Target,
  BarChart3,
  Clock,
  Camera,
  Edit3,
  Save,
  X,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Activity,
  Calendar,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

// ── helpers ──────────────────────────────────────────────────────────────────
const levelNames: Record<number, string> = {
  1: "Easy",
  2: "Medium",
  3: "Hard",
};

// ── Tailwind class maps for dynamic colors ────────────────────────────────────
const CARD_CLASSES: Record<
  string,
  { text: string; cardBg: string; cardBorder: string; barBg: string }
> = {
  "#00F5FF": {
    text: "text-[#00F5FF]",
    cardBg: "bg-[rgba(0,245,255,0.04)]",
    cardBorder: "border-[rgba(0,245,255,0.145)]",
    barBg: "bg-[#00F5FF]",
  },
  "#A855F7": {
    text: "text-[#A855F7]",
    cardBg: "bg-[rgba(168,85,247,0.04)]",
    cardBorder: "border-[rgba(168,85,247,0.145)]",
    barBg: "bg-[#A855F7]",
  },
  "#4ECDC4": {
    text: "text-[#4ECDC4]",
    cardBg: "bg-[rgba(78,205,196,0.04)]",
    cardBorder: "border-[rgba(78,205,196,0.145)]",
    barBg: "bg-[#4ECDC4]",
  },
  "#FF6B6B": {
    text: "text-[#FF6B6B]",
    cardBg: "bg-[rgba(255,107,107,0.04)]",
    cardBorder: "border-[rgba(255,107,107,0.145)]",
    barBg: "bg-[#FF6B6B]",
  },
  "#FFB800": {
    text: "text-[#FFB800]",
    cardBg: "bg-[rgba(255,184,0,0.04)]",
    cardBorder: "border-[rgba(255,184,0,0.145)]",
    barBg: "bg-[#FFB800]",
  },
};
const LEVEL_BADGE_CLASSES: Record<number, string> = {
  1: "bg-[rgba(78,205,196,0.094)] border-[rgba(78,205,196,0.251)] text-[#4ECDC4]",
  2: "bg-[rgba(255,193,7,0.094)] border-[rgba(255,193,7,0.251)] text-[#FFC107]",
  3: "bg-[rgba(255,107,107,0.094)] border-[rgba(255,107,107,0.251)] text-[#FF6B6B]",
};
const LEVEL_TEXT_CLASSES: Record<number, string> = {
  1: "text-[#4ECDC4]",
  2: "text-[#FFC107]",
  3: "text-[#FF6B6B]",
};

function pct(v: number) {
  return `${(v * 100).toFixed(1)}%`;
}

function formatDate(d: Date | string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ── Avatar component ──────────────────────────────────────────────────────────
function Avatar({ src, name }: { src?: string | null; name?: string | null }) {
  const initials = (name ?? "?")
    .split(" ")
    .map(w => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (src) {
    return (
      <img
        src={src}
        alt={name ?? "Profile"}
        className="w-24 h-24 rounded-full object-cover border-4 border-[rgba(0,245,255,0.3)]"
        onError={e => {
          (e.target as HTMLImageElement).style.display = "none";
        }}
      />
    );
  }
  return (
    <div className="w-24 h-24 rounded-full flex items-center justify-center font-bold text-[29px] text-white border-4 border-[rgba(0,245,255,0.3)] bg-[linear-gradient(135deg,rgba(0,245,255,0.13),rgba(107,31,181,0.13))] shadow-[0_0_30px_rgba(0,245,255,0.15)]">
      {initials}
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  color,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  sub?: string;
}) {
  const cls = CARD_CLASSES[color] ?? CARD_CLASSES["#00F5FF"];
  return (
    <div
      className={`rounded-2xl p-4 border flex flex-col gap-2 ${cls.cardBg} ${cls.cardBorder}`}
    >
      <div className={`flex items-center gap-2 ${cls.text}`}>
        {icon}
        <span className="text-xs font-semibold text-gray-400">{label}</span>
      </div>
      <div className="text-2xl font-black text-white">{value}</div>
      {sub && <div className="text-xs text-gray-500">{sub}</div>}
    </div>
  );
}

// ── ProgressBar ───────────────────────────────────────────────────────────────
function ProgressBar({
  label,
  value,
  color,
  max = 1,
}: {
  label: string;
  value: number;
  color: string;
  max?: number;
}) {
  const pctVal = Math.min((value / max) * 100, 100);
  const cls = CARD_CLASSES[color] ?? CARD_CLASSES["#00F5FF"];
  const totalSegments = 20;
  const activeSegments = Math.round((pctVal / 100) * totalSegments);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-gray-400">{label}</span>
        <span className={`font-bold ${cls.text}`}>
          {(value * 100).toFixed(1)}%
        </span>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden px-0.5 flex items-center gap-0.5">
        {Array.from({ length: totalSegments }, (_, i) => (
          <div
            key={`${label}-segment-${i}`}
            className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
              i < activeSegments ? cls.barBg : "bg-white/10"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Profile() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  const { data: profile, isLoading, refetch } = trpc.profile.get.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const updateProfile = trpc.profile.update.useMutation();
  const changePassword = trpc.profile.changePassword.useMutation();

  // Edit mode state
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editImage, setEditImage] = useState<string | null | undefined>(
    undefined
  );
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [saveMsg, setSaveMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Password change state
  const [showPwSection, setShowPwSection] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwMsg, setPwMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const categoryMap = Object.fromEntries(
    (categories ?? []).map((category: any) => [category.id, category.name])
  ) as Record<number, string>;

  if (!isAuthenticated && !loading) {
    window.location.href = "/login";
    return null;
  }

  if (isLoading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[linear-gradient(135deg,#0B1F3A_0%,#142C4F_40%,#1a1a4e_70%,#6B1FB5_100%)]">
        <div className="w-12 h-12 border-4 border-[#00F5FF] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { stats } = profile;

  // ── handlers ────────────────────────────────────────────────────────────────
  function startEdit() {
    setEditName(profile?.name ?? "");
    setEditBio(profile?.bio ?? "");
    setEditImage(undefined);
    setImagePreview(null);
    setSaveMsg(null);
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setImagePreview(null);
    setSaveMsg(null);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setSaveMsg({
        type: "err",
        text: "Only JPG, PNG, or WEBP images are allowed.",
      });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setSaveMsg({ type: "err", text: "Image must be smaller than 2 MB." });
      return;
    }

    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target?.result as string;
      setImagePreview(dataUrl);
      setEditImage(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function handleSave() {
    setSaveMsg(null);
    try {
      await updateProfile.mutateAsync({
        name: editName.trim() || undefined,
        bio: editBio.trim() || null,
        profileImage: editImage,
      });
      await refetch();
      setEditing(false);
      setImagePreview(null);
      setSaveMsg({ type: "ok", text: "Profile updated successfully!" });
      setTimeout(() => setSaveMsg(null), 3000);
    } catch {
      setSaveMsg({
        type: "err",
        text: "Failed to save changes. Please try again.",
      });
    }
  }

  async function handleRemovePhoto() {
    setEditImage(null);
    setImagePreview(null);
  }

  async function handlePasswordChange() {
    setPwMsg(null);
    if (newPw !== confirmPw) {
      setPwMsg({ type: "err", text: "New passwords do not match." });
      return;
    }
    if (newPw.length < 8) {
      setPwMsg({
        type: "err",
        text: "New password must be at least 8 characters.",
      });
      return;
    }
    try {
      await changePassword.mutateAsync({
        currentPassword: currentPw,
        newPassword: newPw,
      });
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
      setShowPwSection(false);
      setPwMsg({ type: "ok", text: "Password changed successfully!" });
      setTimeout(() => setPwMsg(null), 3000);
    } catch (err: any) {
      setPwMsg({
        type: "err",
        text: err?.message ?? "Failed to change password.",
      });
    }
  }

  // ── render ──────────────────────────────────────────────────────────────────
  const displayImage = imagePreview ?? profile.profileImage;
  const currentLevel = Number(profile.currentLevel);
  const normalizedLevel =
    Number.isFinite(currentLevel) && currentLevel > 0 ? currentLevel : 1;
  const levelName = levelNames[normalizedLevel] ?? `Level ${normalizedLevel}`;

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#0B1F3A_0%,#142C4F_40%,#1a1a4e_70%,#6B1FB5_100%)]">
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-50 border-b border-[rgba(0,245,255,0.1)] bg-[rgba(11,31,58,0.92)] backdrop-blur-[24px]">
        <div className="container flex h-16 items-center gap-4 max-w-5xl mx-auto px-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-gray-400 hover:text-[#00F5FF] transition-colors"
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#00F5FF]" />
            <span className="text-white font-bold">Student Profile</span>
          </div>
          <div className="ml-auto">
            {!editing ? (
              <button
                onClick={startEdit}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-[rgba(0,245,255,0.3)] text-[#00F5FF] hover:bg-[rgba(0,245,255,0.08)] transition-all"
              >
                <Edit3 className="w-4 h-4" /> Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={cancelEdit}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-white/5 border border-white/10 transition-all"
                >
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={updateProfile.isPending}
                  className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-bold bg-[#00F5FF] text-[#0B1F3A] hover:brightness-110 transition-all disabled:opacity-60"
                >
                  {updateProfile.isPending ? (
                    <div className="w-4 h-4 border-2 border-[#0B1F3A] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* ── Global save message ── */}
        {saveMsg && (
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border ${
              saveMsg.type === "ok"
                ? "bg-[rgba(76,205,196,0.12)] border-[rgba(76,205,196,0.3)] text-[#4ECDC4]"
                : "bg-[rgba(255,107,107,0.12)] border-[rgba(255,107,107,0.3)] text-[#FF6B6B]"
            }`}
          >
            {saveMsg.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            {saveMsg.text}
          </div>
        )}

        {/* ══ SECTION 1: Profile Header ══ */}
        <div className="rounded-2xl p-6 border bg-white/[0.03] border-[rgba(0,245,255,0.12)]">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <Avatar
                src={displayImage}
                name={editing ? editName : profile.name}
              />
              {editing && (
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#00F5FF] text-[#0B1F3A] flex items-center justify-center hover:brightness-110 transition-all shadow-lg"
                  title="Change photo"
                >
                  <Camera className="w-4 h-4" />
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
                aria-hidden="true"
                title="Upload profile photo"
                onChange={handleFileChange}
              />
            </div>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left space-y-2 w-full">
              {editing ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">
                      Full Name
                    </label>
                    <input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      maxLength={100}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#00F5FF] transition-colors"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">
                      Bio{" "}
                      <span className="text-gray-600">
                        (optional, max 300 chars)
                      </span>
                    </label>
                    <textarea
                      value={editBio}
                      onChange={e => setEditBio(e.target.value)}
                      maxLength={300}
                      rows={2}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#00F5FF] transition-colors resize-none"
                      placeholder="A short description about yourself..."
                    />
                    <div className="text-right text-xs text-gray-600 mt-0.5">
                      {editBio.length}/300
                    </div>
                  </div>
                  {imagePreview && (
                    <button
                      onClick={handleRemovePhoto}
                      className="text-xs text-[#FF6B6B] hover:underline"
                    >
                      Remove photo
                    </button>
                  )}
                  {profile.profileImage && !imagePreview && (
                    <button
                      onClick={handleRemovePhoto}
                      className="text-xs text-[#FF6B6B] hover:underline"
                    >
                      Remove current photo
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <h1 className="text-2xl font-black text-white">
                    {profile.name ?? "Student"}
                  </h1>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {profile.email}
                    </span>
                  </div>
                  {profile.bio && (
                    <p className="text-sm text-gray-400 max-w-md">
                      {profile.bio}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${LEVEL_BADGE_CLASSES[normalizedLevel] ?? "bg-[rgba(0,245,255,0.094)] border-[rgba(0,245,255,0.251)] text-[#00F5FF]"}`}
                    >
                      Level: {levelName}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold border border-[rgba(168,85,247,0.4)] bg-[rgba(168,85,247,0.12)] text-[#A855F7]">
                      Rank #{profile.rank > 0 ? profile.rank : "—"}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold border border-[rgba(255,184,0,0.4)] bg-[rgba(255,184,0,0.12)] text-[#FFB800]">
                      {profile.totalPoints.toLocaleString()} pts
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Joined{" "}
                      {formatDate(profile.createdAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Activity className="w-3 h-3" /> Last active{" "}
                      {formatDate(profile.lastSignedIn)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ══ SECTION 2: Performance Overview ══ */}
        <div className="rounded-2xl p-6 border space-y-5 bg-white/[0.03] border-[rgba(0,245,255,0.12)]">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#00F5FF]" /> Performance
            Overview
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard
              icon={<Target className="w-4 h-4" />}
              label="Accuracy"
              value={pct(stats.avgAccuracy)}
              color="#00F5FF"
            />
            <StatCard
              icon={<TrendingUp className="w-4 h-4" />}
              label="Precision"
              value={pct(stats.precision)}
              color="#A855F7"
            />
            <StatCard
              icon={<BarChart3 className="w-4 h-4" />}
              label="F1-Score"
              value={pct(stats.f1Score)}
              color="#4ECDC4"
            />
            <StatCard
              icon={<Trophy className="w-4 h-4" />}
              label="Passed"
              value={stats.passedAttempts}
              color="#4ECDC4"
              sub="challenges"
            />
            <StatCard
              icon={<X className="w-4 h-4" />}
              label="Failed"
              value={stats.failedAttempts}
              color="#FF6B6B"
              sub="challenges"
            />
            <StatCard
              icon={<Star className="w-4 h-4" />}
              label="Total Score"
              value={profile.totalPoints.toLocaleString()}
              color="#FFB800"
              sub="points"
            />
          </div>

          <div className="space-y-3">
            <ProgressBar
              label="Accuracy"
              value={stats.avgAccuracy}
              color="#00F5FF"
            />
            <ProgressBar
              label="Precision"
              value={stats.precision}
              color="#A855F7"
            />
            <ProgressBar
              label="F1-Score"
              value={stats.f1Score}
              color="#4ECDC4"
            />
            <ProgressBar
              label="Success Rate"
              value={stats.successRate / 100}
              color="#FFB800"
            />
          </div>
        </div>

        {/* ══ SECTION 3: Learning Progress ══ */}
        <div className="rounded-2xl p-6 border space-y-4 bg-white/[0.03] border-[rgba(0,245,255,0.12)]">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#A855F7]" /> Learning Progress
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl p-4 border border-white/5 bg-white/[0.02] space-y-1">
              <div className="text-xs text-gray-400">Current Difficulty</div>
              <div
                className={`text-xl font-black ${LEVEL_TEXT_CLASSES[normalizedLevel] ?? "text-[#00F5FF]"}`}
              >
                {levelName}
              </div>
            </div>
            <div className="rounded-xl p-4 border border-white/5 bg-white/[0.02] space-y-1">
              <div className="text-xs text-gray-400">Completed Challenges</div>
              <div className="text-xl font-black text-white">
                {profile.completedChallenges}
              </div>
            </div>
            <div className="rounded-xl p-4 border border-white/5 bg-white/[0.02] space-y-1">
              <div className="text-xs text-gray-400">Total Attempts</div>
              <div className="text-xl font-black text-white">
                {stats.totalAttempts}
              </div>
            </div>
          </div>

          {/* Smart insight */}
          <div className="flex items-start gap-3 rounded-xl p-4 border border-[rgba(255,184,0,0.2)] bg-[rgba(255,184,0,0.06)]">
            <Lightbulb className="w-5 h-5 text-[#FFB800] flex-shrink-0 mt-0.5" />
            <p className="text-sm text-[#FFB800]">{profile.insight}</p>
          </div>
        </div>

        {/* ══ SECTION 4: Activity Summary ══ */}
        {profile.recentAttempts.length > 0 && (
          <div className="rounded-2xl p-6 border space-y-4 bg-white/[0.03] border-[rgba(0,245,255,0.12)]">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#4ECDC4]" /> Recent Activity
            </h2>
            <div className="space-y-2">
              {profile.recentAttempts.map((a: any) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl px-4 py-3 border border-white/5 bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${a.passed ? "bg-[#4ECDC4]" : "bg-[#FF6B6B]"}`}
                    />
                    <div>
                      <div className="text-sm text-white font-semibold">
                        {categoryMap[a.categoryId] ||
                          `Category ${a.categoryId}`}{" "}
                        {"—"} {levelNames[a.level] ?? `Level ${a.level}`}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatDate(a.completedAt)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-[#00F5FF]">
                      {(a.accuracy * 100).toFixed(0)}%
                    </div>
                    <div className="text-xs text-gray-500">
                      +{a.pointsEarned} pts
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-1 text-xs text-[#00F5FF] hover:underline"
            >
              View full history <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* ══ SECTION 5: Account Settings ══ */}
        <div className="rounded-2xl p-6 border space-y-5 bg-white/[0.03] border-[rgba(0,245,255,0.12)]">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#FF6B6B]" /> Account Settings
          </h2>

          {/* Password change toggle */}
          <div>
            <button
              onClick={() => {
                setShowPwSection(v => !v);
                setPwMsg(null);
                setCurrentPw("");
                setNewPw("");
                setConfirmPw("");
              }}
              className="flex items-center gap-2 text-sm font-semibold text-[#FF6B6B] hover:underline"
            >
              <Lock className="w-4 h-4" />
              {showPwSection ? "Cancel password change" : "Change Password"}
            </button>

            {showPwSection && (
              <div className="mt-4 space-y-3 max-w-md">
                {/* Current password */}
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrent ? "text" : "password"}
                      value={currentPw}
                      onChange={e => setCurrentPw(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 pr-10 text-white text-sm focus:outline-none focus:border-[#00F5FF] transition-colors"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    >
                      {showCurrent ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                {/* New password */}
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">
                    New Password{" "}
                    <span className="text-gray-600">(min 8 chars)</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showNew ? "text" : "password"}
                      value={newPw}
                      onChange={e => setNewPw(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 pr-10 text-white text-sm focus:outline-none focus:border-[#00F5FF] transition-colors"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    >
                      {showNew ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                {/* Confirm */}
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPw}
                    onChange={e => setConfirmPw(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#00F5FF] transition-colors"
                    placeholder="Confirm new password"
                  />
                </div>

                {pwMsg && (
                  <div
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold ${
                      pwMsg.type === "ok"
                        ? "bg-[rgba(76,205,196,0.12)] text-[#4ECDC4]"
                        : "bg-[rgba(255,107,107,0.12)] text-[#FF6B6B]"
                    }`}
                  >
                    {pwMsg.type === "ok" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <AlertCircle className="w-3 h-3" />
                    )}
                    {pwMsg.text}
                  </div>
                )}

                <button
                  onClick={handlePasswordChange}
                  disabled={
                    changePassword.isPending ||
                    !currentPw ||
                    !newPw ||
                    !confirmPw
                  }
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-[#FF6B6B] text-white hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {changePassword.isPending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                  Update Password
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
