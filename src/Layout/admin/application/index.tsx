"use client";
import { useEffect, useState } from "react";
import { applicationsApi } from "@/lib/api";
import toast from "react-hot-toast";
import {
  ChevronDown,
  Bot,
  Calendar,
  X,
  TrendingUp,
  TrendingDown,
  BarChart2,
  FileText,
  ChevronRight,
  Award,
  Clock,
  Trash2,
} from "lucide-react";

const STATUSES = [
  { value: "processing", label: "Processing" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview_scheduled", label: "Interview Scheduled" },
  { value: "rejected", label: "Rejected" },
  { value: "selected", label: "Selected" },
];

const STATUS_COLORS: Record<string, string> = {
  processing: "status-processing",
  shortlisted: "status-shortlisted",
  interview_scheduled: "status-interview_scheduled",
  rejected: "status-rejected",
  selected: "status-selected",
};

const RECOMMENDATION_CONFIG: Record<
  string,
  { color: string; bg: string; border: string; label: string; icon: any }
> = {
  selected: {
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    label: "Selected",
    icon: Award,
  },
  on_hold: {
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    label: "On Hold",
    icon: Clock,
  },
  rejected: {
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    label: "Rejected",
    icon: X,
  },
};

const CATEGORY_COLORS: Record<string, string> = {
  technical: "#a78bfa",
  experience: "#60a5fa",
  behavioral: "#34d399",
  gd_topic: "#f59e0b",
  problem_solving: "#f472b6",
  situational: "#38bdf8",
  follow_up: "#94a3b8",
};

function ScoreBar({
  label,
  score,
  color,
}: {
  label: string;
  score: number;
  color: string;
}) {
  const pct = Math.min(100, Math.max(0, score));
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-gray-400 capitalize">
          {label.replace(/_/g, " ")}
        </span>
        <span className="text-xs font-bold" style={{ color }}>
          {score.toFixed(0)}/100
        </span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function RadarChart({
  categoryScores,
}: {
  categoryScores: Record<string, number>;
}) {
  const entries = Object.entries(categoryScores).filter(
    ([k]) => k !== "follow_up",
  );
  if (entries.length < 3) return null;
  const size = 160,
    cx = 80,
    cy = 80,
    r = 55,
    n = entries.length;
  const points = entries.map(([, val], i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const pct = val / 100;
    return {
      x: cx + r * pct * Math.cos(angle),
      y: cy + r * pct * Math.sin(angle),
    };
  });
  const gridPoints = (scale: number) =>
    entries
      .map((_, i) => {
        const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
        return `${cx + r * scale * Math.cos(angle)},${cy + r * scale * Math.sin(angle)}`;
      })
      .join(" ");
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0.25, 0.5, 0.75, 1].map((s) => (
        <polygon
          key={s}
          points={gridPoints(s)}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
      ))}
      {entries.map((_, i) => {
        const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + r * Math.cos(angle)}
            y2={cy + r * Math.sin(angle)}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />
        );
      })}
      <polygon
        points={points.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="rgba(167,139,250,0.15)"
        stroke="rgba(167,139,250,0.7)"
        strokeWidth="1.5"
      />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill="#a78bfa" />
      ))}
    </svg>
  );
}

function AIOverviewPanel({ app, onClose }: { app: any; onClose: () => void }) {
  const rec = app.recommendation || "on_hold";
  const rcfg = RECOMMENDATION_CONFIG[rec] || RECOMMENDATION_CONFIG.on_hold;
  const RIcon = rcfg.icon;
  const score = app.aiScore ?? 0;
  const categoryScores: Record<string, number> = {};
  if (app.notes) {
    const catMatch = app.notes.match(/Categories:\s*(.+)/);
    if (catMatch) {
      catMatch[1].split("|").forEach((part: string) => {
        const m = part.trim().match(/^(.+?):\s*([\d.]+)\/100$/);
        if (m) categoryScores[m[1].trim()] = parseFloat(m[2]);
      });
    }
  }
  const turns = app.notes?.match(/Turns:\s*(\d+)/)?.[1] ?? "—";
  const followUps = app.notes?.match(/Follow-ups:\s*(\d+)/)?.[1] ?? "—";
  const strongList = (app.notes?.match(/Strong:\s*([^|]+)/)?.[1]?.trim() ?? "")
    .split(",")
    .map((s: string) => s.trim())
    .filter(Boolean);
  const weakList = (app.notes?.match(/Weak:\s*([^|]+)/)?.[1]?.trim() ?? "")
    .split(",")
    .map((s: string) => s.trim())
    .filter(Boolean);
  const scoreColor =
    score >= 65 ? "#34d399" : score >= 45 ? "#f59e0b" : "#f87171";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#0f0f14] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-[#0f0f14] border-b border-white/5 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Bot size={15} className="text-purple-400" />
            </div>
            <div>
              <div className="text-white font-semibold text-sm">
                {app.user?.fullName}
              </div>
              <div className="text-purple-400 text-xs">{app.job?.title}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X size={14} className="text-gray-400" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1 bg-white/3 border border-white/5 rounded-xl p-4 flex flex-col items-center justify-center">
              <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">
                AI Score
              </div>
              <div className="font-bold text-4xl" style={{ color: scoreColor }}>
                {score.toFixed(0)}
              </div>
              <div className="text-gray-600 text-xs">/100</div>
            </div>
            <div
              className={`col-span-1 ${rcfg.bg} border ${rcfg.border} rounded-xl p-4 flex flex-col items-center justify-center`}
            >
              <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">
                Decision
              </div>
              <RIcon size={20} className={`${rcfg.color} mb-1`} />
              <div className={`font-semibold text-sm ${rcfg.color}`}>
                {rcfg.label}
              </div>
            </div>
            <div className="col-span-1 bg-white/3 border border-white/5 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Turns</span>
                <span className="text-xs font-semibold text-white">
                  {turns}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Follow-ups</span>
                <span className="text-xs font-semibold text-white">
                  {followUps}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Strong Areas</span>
                <span className="text-xs font-semibold text-emerald-400">
                  {strongList.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Weak Areas</span>
                <span className="text-xs font-semibold text-red-400">
                  {weakList.length}
                </span>
              </div>
            </div>
          </div>
          {Object.keys(categoryScores).length > 0 && (
            <div className="bg-white/3 border border-white/5 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BarChart2 size={14} className="text-purple-400" />
                  <span className="text-sm font-semibold text-white">
                    Category Performance
                  </span>
                </div>
                <RadarChart categoryScores={categoryScores} />
              </div>
              <div>
                {Object.entries(categoryScores)
                  .sort(([, a], [, b]) => b - a)
                  .map(([cat, sc]) => (
                    <ScoreBar
                      key={cat}
                      label={cat}
                      score={sc}
                      color={CATEGORY_COLORS[cat] || "#94a3b8"}
                    />
                  ))}
              </div>
            </div>
          )}
          {(strongList.length > 0 || weakList.length > 0) && (
            <div className="grid grid-cols-2 gap-3">
              {strongList.length > 0 && (
                <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-xl p-4">
                  <div className="flex items-center gap-1.5 mb-3">
                    <TrendingUp size={13} className="text-emerald-400" />
                    <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                      Strong
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {strongList.map((s: string) => (
                      <div key={s} className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-emerald-400" />
                        <span className="text-xs text-gray-300 capitalize">
                          {s.replace(/_/g, " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {weakList.length > 0 && (
                <div className="bg-red-500/5 border border-red-500/15 rounded-xl p-4">
                  <div className="flex items-center gap-1.5 mb-3">
                    <TrendingDown size={13} className="text-red-400" />
                    <span className="text-xs font-semibold text-red-400 uppercase tracking-wider">
                      Needs Work
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {weakList.map((s: string) => (
                      <div key={s} className="flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-red-400" />
                        <span className="text-xs text-gray-300 capitalize">
                          {s.replace(/_/g, " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {app.aiEvaluationSummary && (
            <div className="bg-white/3 border border-white/5 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText size={14} className="text-purple-400" />
                <span className="text-sm font-semibold text-white">
                  AI Evaluation
                </span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                {app.aiEvaluationSummary}
              </p>
            </div>
          )}
          {app.notes && (
            <details className="group">
              <summary className="flex items-center gap-2 text-xs text-gray-600 hover:text-gray-400 cursor-pointer select-none">
                <ChevronRight
                  size={12}
                  className="group-open:rotate-90 transition-transform"
                />
                Raw agent notes
              </summary>
              <div className="mt-2 p-3 bg-white/2 border border-white/5 rounded-lg">
                <p className="text-xs text-gray-600 font-mono break-all">
                  {app.notes}
                </p>
              </div>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminApplicationsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [scheduleModal, setScheduleModal] = useState<any>(null);
  const [scheduleDate, setScheduleDate] = useState("");
  const [aiPanel, setAiPanel] = useState<any>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const loadApps = () => {
    applicationsApi
      .adminAll()
      .then((res) => setApps(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadApps();
  }, []);

  const handleStatusChange = async (appId: string, status: string) => {
    if (status === "interview_scheduled") {
      setScheduleModal(appId);
      return;
    }
    setUpdating(appId);
    try {
      await applicationsApi.updateStatus(appId, { status });
      setApps((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status } : a)),
      );
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update");
    } finally {
      setUpdating(null);
    }
  };

  // ── DELETE ──────────────────────────────────────────────────
  const handleDelete = (appId: string, name: string) => {
    setDeleteConfirm({ id: appId, name });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(deleteConfirm.id);
    setDeleteConfirm(null);
    try {
      await applicationsApi.adminDelete(deleteConfirm.id);
      setApps((prev) => prev.filter((a) => a.id !== deleteConfirm.id));
      toast.success("Application deleted");
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleting(null);
    }
  };

  const handleScheduleInterview = async () => {
    if (!scheduleDate || !scheduleModal) return;
    setUpdating(scheduleModal);
    try {
      await applicationsApi.updateStatus(scheduleModal, {
        status: "interview_scheduled",
        interviewScheduledAt: new Date(scheduleDate).toISOString(),
      });
      setApps((prev) =>
        prev.map((a) =>
          a.id === scheduleModal
            ? {
                ...a,
                status: "interview_scheduled",
                interviewScheduledAt: scheduleDate,
              }
            : a,
        ),
      );
      toast.success("Interview scheduled!");
      setScheduleModal(null);
      setScheduleDate("");
    } catch {
      toast.error("Failed to schedule");
    } finally {
      setUpdating(null);
    }
  };

  const filtered =
    filter === "all" ? apps : apps.filter((a) => a.status === filter);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            Applications
          </h1>
          <p className="text-gray-400">
            Review and manage candidate applications
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-card border border-border rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500"
        >
          <option value="all">All Applications</option>
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {loading ? (
          Array(3)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-5 bg-border rounded w-1/3 mb-3" />
                <div className="h-4 bg-border rounded w-1/5" />
              </div>
            ))
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            No applications found
          </div>
        ) : (
          filtered.map((app) => (
            <div key={app.id} className="card p-6 animate-fade-up">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h2 className="font-display font-semibold text-white">
                      {app.user?.fullName}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[app.status]}`}
                    >
                      {app.status.replace("_", " ")}
                    </span>
                    {app.interviewAttempted && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">
                        ✓ Interview Done
                      </span>
                    )}
                    {app.aiScore != null && (
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-bold border"
                        style={{
                          color:
                            app.aiScore >= 65
                              ? "#34d399"
                              : app.aiScore >= 45
                                ? "#f59e0b"
                                : "#f87171",
                          background:
                            app.aiScore >= 65
                              ? "rgba(52,211,153,0.08)"
                              : app.aiScore >= 45
                                ? "rgba(245,158,11,0.08)"
                                : "rgba(248,113,113,0.08)",
                          borderColor:
                            app.aiScore >= 65
                              ? "rgba(52,211,153,0.25)"
                              : app.aiScore >= 45
                                ? "rgba(245,158,11,0.25)"
                                : "rgba(248,113,113,0.25)",
                        }}
                      >
                        AI {app.aiScore.toFixed(0)}/100
                      </span>
                    )}
                  </div>
                  <p className="text-gray-500 text-sm mb-1">
                    {app.user?.email} · {app.user?.phone}
                  </p>
                  <p className="text-brand-500 text-sm font-medium">
                    {app.job?.title} — {app.job?.department}
                  </p>
                  {app.aiEvaluationSummary && (
                    <div className="mt-3 p-3 bg-surface rounded-lg border border-border">
                      <p className="text-xs text-purple-400 mb-1 font-mono flex items-center gap-1">
                        <Bot size={10} /> AI Evaluation
                      </p>
                      <p className="text-gray-400 text-sm line-clamp-2">
                        {app.aiEvaluationSummary}
                      </p>
                      {app.interviewAttempted && (
                        <button
                          onClick={() => setAiPanel(app)}
                          className="mt-2 flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors"
                        >
                          <BarChart2 size={11} />
                          View full AI overview
                          <ChevronRight size={11} />
                        </button>
                      )}
                    </div>
                  )}
                  {app.interviewScheduledAt && (
                    <div className="flex items-center gap-2 mt-2 text-purple-400 text-sm">
                      <Calendar size={13} />
                      Interview:{" "}
                      {new Date(app.interviewScheduledAt).toLocaleString()}
                    </div>
                  )}
                  {app.resumePathSnapshot && (
                    <a
                      href={`${process.env.NEXT_PUBLIC_API_URL}/${app.resumePathSnapshot}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-3 text-xs text-brand-500 hover:text-brand-light transition-colors"
                    >
                      📄 View Resume
                    </a>
                  )}
                </div>

                {/* ── Actions ── */}
                <div className="flex items-center gap-2 ml-4">
                  <span className="text-xs text-gray-600">
                    {new Date(app.appliedAt).toLocaleDateString()}
                  </span>

                  {/* Status Select */}
                  <div className="relative">
                    <select
                      value={app.status}
                      onChange={(e) =>
                        handleStatusChange(app.id, e.target.value)
                      }
                      disabled={updating === app.id}
                      className="appearance-none bg-surface border border-border rounded-lg pl-3 pr-8 py-2 text-white text-sm focus:outline-none focus:border-brand-500 cursor-pointer disabled:opacity-50"
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={12}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                    />
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() =>
                      handleDelete(
                        app.id,
                        app.user?.fullName || "this candidate",
                      )
                    }
                    disabled={deleting === app.id}
                    className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-40"
                    title="Delete application"
                  >
                    {deleting === app.id ? (
                      <span className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Trash2 size={14} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Schedule Modal */}
      {scheduleModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-display font-semibold text-white mb-4">
              Schedule Interview
            </h3>
            <label className="block text-sm text-gray-400 mb-2">
              Interview Date & Time
            </label>
            <input
              type="datetime-local"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-500 mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={handleScheduleInterview}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors text-sm"
              >
                Confirm Schedule
              </button>
              <button
                onClick={() => {
                  setScheduleModal(null);
                  setScheduleDate("");
                }}
                className="px-5 py-2.5 border border-border text-gray-400 hover:text-white rounded-lg transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0">
                <Trash2 size={18} className="text-red-400" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-white">
                  Delete Application
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  This action cannot be undone
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-6">
              Are you sure you want to delete{" "}
              <span className="text-white font-medium">
                {deleteConfirm.name}
              </span>
              &apos;s application? All associated notifications will also be
              removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmDelete}
                className="flex-1 py-2.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 font-semibold rounded-lg transition-colors text-sm"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 border border-border text-gray-400 hover:text-white rounded-lg transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Overview Panel */}
      {aiPanel && (
        <AIOverviewPanel app={aiPanel} onClose={() => setAiPanel(null)} />
      )}
    </div>
  );
}
