

"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { applicationsApi } from "@/lib/api";
import {
  FileText,
  Calendar,
  ChevronRight,
  Bot,
  CheckCircle2,
  Clock,
} from "lucide-react";

const STATUS_CONFIG: Record<
  string,
  { label: string; cls: string; desc: string }
> = {
  processing: {
    label: "Processing",
    cls: "status-processing",
    desc: "Your application is under review",
  },
  shortlisted: {
    label: "Shortlisted",
    cls: "status-shortlisted",
    desc: "You have been shortlisted!",
  },
  interview_scheduled: {
    label: "Interview Scheduled",
    cls: "status-interview_scheduled",
    desc: "Your AI interview is ready — click below to begin",
  },
  rejected: {
    label: "Not Selected",
    cls: "status-rejected",
    desc: "Better luck next time",
  },
  selected: {
    label: "Selected",
    cls: "status-selected",
    desc: "Congratulations! You have been selected!",
  },
  on_hold: {
    label: "Under Review",
    cls: "status-processing",
    desc: "Interview complete — result pending",
  },
};

export default function ApplicationsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ── Fetch function ────────────────────────────────────────────
  const loadApps = useCallback(() => {
    setLoading(true);
    applicationsApi
      .myApplications()
      .then((res) => setApps(res.data))
      .finally(() => setLoading(false));
  }, []);

  // Initial load
  useEffect(() => {
    loadApps();
  }, [loadApps]);

  // ── Listen for notification click refetch ─────────────────────
  useEffect(() => {
    window.addEventListener("refetch-applications", loadApps);
    return () => window.removeEventListener("refetch-applications", loadApps);
  }, [loadApps]);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-2">
          My Applications
        </h1>
        <p className="text-gray-400">
          Track your job applications and their status
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-5 bg-border rounded w-1/3 mb-3" />
              <div className="h-4 bg-border rounded w-1/5" />
            </div>
          ))}
        </div>
      ) : apps.length === 0 ? (
        <div className="text-center py-20">
          <FileText size={40} className="mx-auto mb-4 text-gray-600" />
          <p className="text-gray-500 mb-4">
            You haven't applied to any jobs yet
          </p>
          <Link
            href="/user/jobs"
            className="px-6 py-2.5 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 transition-colors"
          >
            Browse Openings
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map((app, i) => {
            const status =
              STATUS_CONFIG[app.status] || STATUS_CONFIG.processing;
            const canStartInterview =
              app.status === "interview_scheduled" && !app.interviewAttempted;
            const interviewDone = app.interviewAttempted;

            return (
              <div
                key={app.id}
                className="card p-6 animate-fade-up hover:border-border/80 transition-all"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="font-display font-semibold text-white text-lg">
                        {app.job?.title}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${status.cls}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    <p className="text-brand-500 text-sm mb-3">
                      {app.job?.department} · {app.job?.location}
                    </p>
                    <p className="text-gray-400 text-sm">{status.desc}</p>

                    {app.interviewScheduledAt && (
                      <div className="flex items-center gap-2 mt-3 text-purple-400 text-sm">
                        <Calendar size={14} />
                        Scheduled:{" "}
                        {new Date(app.interviewScheduledAt).toLocaleString()}
                      </div>
                    )}

                    {canStartInterview && (
                      <div className="mt-4 p-4 bg-brand-500/5 border border-brand-500/20 rounded-xl">
                        <p className="text-brand-400 text-sm font-medium mb-3 flex items-center gap-2">
                          <Bot size={15} />
                          AI Interview is ready for you
                        </p>
                        <p className="text-gray-500 text-xs mb-3">
                          This is a one-time interview. Once you start, you
                          cannot retake it. Make sure you are in a quiet place
                          with a stable internet connection.
                        </p>
                        <Link
                          href={`/user/interview/${app.id}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold rounded-lg transition-all hover:shadow-lg hover:shadow-brand-500/20"
                        >
                          <Bot size={15} />
                          Start AI Interview
                        </Link>
                      </div>
                    )}

                    {interviewDone &&
                      (() => {
                        const daysLeft = app.interviewAttemptedAt
                          ? Math.max(
                              0,
                              Math.ceil(
                                30 -
                                  (Date.now() -
                                    new Date(
                                      app.interviewAttemptedAt,
                                    ).getTime()) /
                                    (1000 * 60 * 60 * 24),
                              ),
                            )
                          : 30;
                        return (
                          <div className="mt-4 space-y-2">
                            <div className="flex items-center gap-2 px-4 py-2.5 bg-green-500/5 border border-green-500/20 rounded-lg w-fit">
                              <CheckCircle2
                                size={15}
                                className="text-green-400"
                              />
                              <span className="text-green-400 text-sm font-medium">
                                Interview Completed
                              </span>
                            </div>
                            {daysLeft > 0 ? (
                              <div className="flex items-center gap-2 px-4 py-2.5 bg-yellow-500/5 border border-yellow-500/20 rounded-lg w-fit">
                                <Clock size={15} className="text-yellow-400" />
                                <span className="text-yellow-400 text-sm">
                                  Retake available in{" "}
                                  <strong>{daysLeft}</strong> day
                                  {daysLeft !== 1 ? "s" : ""}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 px-4 py-2.5 bg-brand-500/5 border border-brand-500/20 rounded-lg w-fit">
                                <CheckCircle2
                                  size={15}
                                  className="text-brand-500"
                                />
                                <span className="text-brand-500 text-sm font-medium">
                                  Retake is now available
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                    {app.status === "shortlisted" &&
                      !app.interviewAttempted && (
                        <div className="mt-4 flex items-center gap-2 px-4 py-2.5 bg-yellow-500/5 border border-yellow-500/20 rounded-lg w-fit">
                          <Clock size={15} className="text-yellow-400" />
                          <span className="text-yellow-400 text-sm">
                            Interview will be scheduled soon
                          </span>
                        </div>
                      )}

                    {app.aiEvaluationSummary && (
                      <div className="mt-3 p-3 bg-surface rounded-lg border border-border">
                        <p className="text-xs text-gray-500 mb-1 font-mono">
                          AI Evaluation
                        </p>
                        <p className="text-gray-400 text-sm">
                          {app.aiEvaluationSummary}
                        </p>
                        {app.aiScore && (
                          <p className="text-brand-500 text-sm font-mono mt-1">
                            Score: {app.aiScore}/100
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="text-right ml-4">
                    <p className="text-xs text-gray-600">Applied</p>
                    <p className="text-sm text-gray-400">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                    <Link
                      href={`/user/jobs/${app.jobId}`}
                      className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-light mt-2 transition-colors"
                    >
                      View job <ChevronRight size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
