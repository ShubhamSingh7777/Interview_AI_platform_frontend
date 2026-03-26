"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { applicationsApi, interviewApi } from "@/lib/api";
import {
  Bot,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  AlertTriangle,
  Loader2,
  BarChart2,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";

interface Message {
  id: string;
  role: "ai" | "user";
  text: string;
  category?: string;
}
interface FinalReport {
  finalScore: number;
  recommendation: string;
  report: string;
  strongAreas: string[];
  weakAreas: string[];
  transcript: any[];
}
type Phase =
  | "loading"
  | "intro"
  | "interviewing"
  | "complete"
  | "error"
  | "already_done";

const recConfig: Record<string, { label: string; color: string; icon: any }> = {
  selected: { label: "Selected", color: "text-green-400", icon: CheckCircle2 },
  on_hold: { label: "Under Review", color: "text-yellow-400", icon: Clock },
  rejected: { label: "Not Selected", color: "text-red-400", icon: XCircle },
};

export default function InterviewPage() {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>("loading");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [inputDisabled, setInputDisabled] = useState(false);
  const [finalReport, setFinalReport] = useState<FinalReport | null>(null);
  const [application, setApplication] = useState<any>(null);
  const [daysLeft, setDaysLeft] = useState(30); // 30-day lock

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, submitting]);
  useEffect(() => {
    if (applicationId) initInterview();
  }, [applicationId]);

  const initInterview = async () => {
    try {
      const appRes = await applicationsApi.getById(applicationId);
      const app = appRes.data;
      setApplication(app);

      if (app.interviewAttempted) {
        // Calculate days remaining in 30-day lock
        if (app.interviewAttemptedAt) {
          const daysSince =
            (Date.now() - new Date(app.interviewAttemptedAt).getTime()) /
            (1000 * 60 * 60 * 24);
          setDaysLeft(Math.max(0, Math.ceil(30 - daysSince)));
        }
        setPhase("already_done");
        return;
      }
      if (app.status !== "interview_scheduled") {
        setPhase("error");
        return;
      }
      setPhase("intro");
    } catch {
      setPhase("error");
    }
  };

  const startInterview = async () => {
    setPhase("loading");
    try {
      const res = await interviewApi.start({
        applicationId,
        jobId: application.jobId,
      });
      const d = res.data;
      setSessionId(d.sessionId);
      setJobTitle(d.jobTitle);
      setCandidateName(d.candidateName);
      setMessages([
        { id: "1", role: "ai", text: d.firstQuestion, category: d.category },
      ]);
      setPhase("interviewing");
      setTimeout(() => textareaRef.current?.focus(), 100);
    } catch {
      setPhase("error");
    }
  };

  const buildFinalReport = (d: any): FinalReport => ({
    finalScore: d.finalScore ?? d.final_score ?? 0,
    recommendation: d.recommendation ?? "on_hold",
    report: d.report ?? "",
    strongAreas: d.strongAreas ?? d.strong_areas ?? [],
    weakAreas: d.weakAreas ?? d.weak_areas ?? [],
    transcript: d.transcript ?? [],
  });

  const finishInterview = async (d: any) => {
    setInputDisabled(true);
    setMessages((prev) => [
      ...prev,
      {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: "Thank you for completing the interview. Generating your evaluation report...",
      },
    ]);
    setFinalReport(buildFinalReport(d));
    try {
      await applicationsApi.markInterviewDone(applicationId);
    } catch {}
    setTimeout(() => setPhase("complete"), 1500);
  };

  const submitAnswer = async () => {
    if (!answer.trim() || submitting || inputDisabled) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: answer.trim(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setAnswer("");
    setSubmitting(true);
    try {
      const res = await interviewApi.answer({
        sessionId,
        answer: answer.trim(),
      });
      const d = res.data;

      if (d.isComplete === true || typeof d.finalScore === "number") {
        await finishInterview(d);
        return;
      }

      const nextQ = d.nextQuestion ?? d.next_question ?? "";
      const nextCat = d.nextCategory ?? d.next_category ?? "";

      if (nextCat === "wrap_up") {
        setInputDisabled(true);
        if (nextQ)
          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "ai",
              text: nextQ,
              category: nextCat,
            },
          ]);
        setTimeout(async () => {
          try {
            const finalRes = await interviewApi.answer({
              sessionId,
              answer: "done",
            });
            await finishInterview(finalRes.data);
          } catch (e) {
            console.error("Auto-finalize failed:", e);
          }
        }, 1500);
        return;
      }

      if (nextQ)
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "ai",
            text: nextQ,
            category: nextCat,
          },
        ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "ai",
          text: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setSubmitting(false);
      if (!inputDisabled) setTimeout(() => textareaRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitAnswer();
    }
  };

  // ── LOADING ──
  if (phase === "loading")
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mx-auto mb-4">
            <Loader2 size={28} className="text-brand-500 animate-spin" />
          </div>
          <p className="text-gray-400">Preparing your interview...</p>
          <p className="text-gray-600 text-xs mt-2">
            This may take 10–20 seconds
          </p>
        </div>
      </div>
    );

  // ── ERROR ──
  if (phase === "error")
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertTriangle size={40} className="text-yellow-400 mx-auto mb-4" />
          <h2 className="font-display text-xl font-bold text-white mb-2">
            Interview Not Available
          </h2>
          <p className="text-gray-400 mb-6">
            Your interview hasn't been scheduled yet or is no longer available.
          </p>
          <button
            onClick={() => router.push("/user/applications")}
            className="px-6 py-2.5 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 transition-colors"
          >
            Back to Applications
          </button>
        </div>
      </div>
    );

  // ── ALREADY DONE — 30 day lock ──
  if (phase === "already_done")
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={28} className="text-green-400" />
          </div>
          <h2 className="font-display text-xl font-bold text-white mb-2">
            Interview Already Completed
          </h2>
          <p className="text-gray-400 mb-4">
            You have already completed this interview. Results are being
            reviewed.
          </p>

          {/* 30-day lock badge */}
          {daysLeft > 0 ? (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-yellow-500/10 border border-yellow-500/20 rounded-xl mb-6">
              <Clock size={15} className="text-yellow-400" />
              <span className="text-yellow-400 text-sm font-medium">
                Retake available in <strong>{daysLeft}</strong> day
                {daysLeft !== 1 ? "s" : ""}
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 bg-green-500/10 border border-green-500/20 rounded-xl mb-6">
              <CheckCircle2 size={15} className="text-green-400" />
              <span className="text-green-400 text-sm font-medium">
                Retake is now available
              </span>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              onClick={() => router.push("/user/applications")}
              className="px-6 py-2.5 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 transition-colors"
            >
              View Applications
            </button>
          </div>
        </div>
      </div>
    );

  // ── INTRO ──
  if (phase === "intro")
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <div className="max-w-lg w-full">
          <div className="card p-8 animate-fade-up">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-6">
              <Bot size={28} className="text-brand-500" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white mb-2">
              AI Interview
            </h1>
            <p className="text-brand-500 font-medium mb-6">
              {application?.job?.title}
            </p>
            <div className="space-y-3 mb-8">
              {[
                {
                  icon: "📋",
                  text: "10–15 questions + follow-ups based on your answers",
                },
                {
                  icon: "🤖",
                  text: "AI evaluates each answer and adapts in real-time",
                },

                { icon: "🔇", text: "Find a quiet place with stable internet" },
                { icon: "⏱️", text: "Takes approximately 20–30 minutes" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 text-sm text-gray-400"
                >
                  <span>{item.icon}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={startInterview}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition-all"
              >
                <Bot size={16} /> Start Interview
              </button>
              <button
                onClick={() => router.push("/user/applications")}
                className="px-6 py-3 border border-border hover:border-border/80 text-gray-400 hover:text-white rounded-xl transition-colors text-sm"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>
    );

  // ── COMPLETE ──
  if (phase === "complete" && finalReport) {
    const rec = recConfig[finalReport.recommendation] || recConfig.on_hold;
    const RecIcon = rec.icon;
    return (
      <div className="min-h-screen bg-surface p-6">
        <div className="max-w-2xl mx-auto">
          <div className="card p-8 mb-6 animate-fade-up text-center">
            <div
              className={`w-16 h-16 rounded-2xl border flex items-center justify-center mx-auto mb-4 ${finalReport.recommendation === "selected" ? "bg-green-500/10 border-green-500/20" : finalReport.recommendation === "rejected" ? "bg-red-500/10 border-red-500/20" : "bg-yellow-500/10 border-yellow-500/20"}`}
            >
              <RecIcon size={28} className={rec.color} />
            </div>
            <h1 className="font-display text-2xl font-bold text-white mb-1">
              Interview Complete
            </h1>
            <p className="text-gray-400 mb-6">
              {candidateName} · {jobTitle}
            </p>
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-brand-500/10 border border-brand-500/20 rounded-2xl mb-4">
              <BarChart2 size={20} className="text-brand-500" />
              <span className="font-display text-3xl font-bold text-white">
                {finalReport.finalScore}
              </span>
              <span className="text-gray-500 text-sm">/100</span>
            </div>
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium border ml-3 ${finalReport.recommendation === "selected" ? "bg-green-500/10 border-green-500/20 text-green-400" : finalReport.recommendation === "rejected" ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"}`}
            >
              <RecIcon size={13} />
              {rec.label}
            </div>
          </div>
          <div
            className="card p-6 mb-4 animate-fade-up"
            style={{ animationDelay: "60ms" }}
          >
            <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2">
              <Award size={16} className="text-brand-500" /> Evaluation Report
            </h2>
            <p className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap">
              {finalReport.report}
            </p>
          </div>
          <div
            className="grid grid-cols-2 gap-4 mb-6 animate-fade-up"
            style={{ animationDelay: "120ms" }}
          >
            <div className="card p-5">
              <h3 className="text-sm font-medium text-green-400 flex items-center gap-2 mb-3">
                <ThumbsUp size={14} /> Strong Areas
              </h3>
              {finalReport.strongAreas.length ? (
                <ul className="space-y-1.5">
                  {finalReport.strongAreas.map((a, i) => (
                    <li
                      key={i}
                      className="text-gray-400 text-xs flex items-start gap-2"
                    >
                      <span className="text-green-400 mt-0.5">✓</span>
                      {a}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-600 text-xs">None identified</p>
              )}
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-medium text-red-400 flex items-center gap-2 mb-3">
                <ThumbsDown size={14} /> Weak Areas
              </h3>
              {finalReport.weakAreas.length ? (
                <ul className="space-y-1.5">
                  {finalReport.weakAreas.map((a, i) => (
                    <li
                      key={i}
                      className="text-gray-400 text-xs flex items-start gap-2"
                    >
                      <span className="text-red-400 mt-0.5">✗</span>
                      {a}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-600 text-xs">None identified</p>
              )}
            </div>
          </div>
          <div
            className="text-center animate-fade-up"
            style={{ animationDelay: "180ms" }}
          >
            <button
              onClick={() => router.push("/user/applications")}
              className="px-8 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition-all"
            >
              Back to Applications
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── INTERVIEWING ──
  return (
    <div className="h-screen bg-surface flex flex-col">
      <div className="border-b border-border px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
            <Bot size={16} className="text-brand-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">{jobTitle}</p>
            <p className="text-xs text-gray-500">AI Interviewer</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Live Interview
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold ${msg.role === "ai" ? "bg-brand-500/10 border border-brand-500/20 text-brand-500" : "bg-white/5 border border-border text-gray-400"}`}
            >
              {msg.role === "ai" ? (
                <Bot size={14} />
              ) : (
                candidateName?.[0] || "U"
              )}
            </div>
            <div
              className={`flex-1 max-w-[75%] ${msg.role === "user" ? "flex flex-col items-end" : ""}`}
            >
              <div
                className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === "ai" ? "bg-card border border-border text-gray-200 rounded-tl-sm" : "bg-brand-500/20 border border-brand-500/30 text-white rounded-tr-sm"}`}
              >
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {submitting && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
              <Bot size={14} className="text-brand-500" />
            </div>
            <div className="px-4 py-3 bg-card border border-border rounded-2xl rounded-tl-sm">
              <div className="flex items-center gap-1.5">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        {inputDisabled && !submitting && phase === "interviewing" && (
          <div className="flex items-center justify-center gap-3 py-4">
            <Loader2 size={16} className="text-brand-500 animate-spin" />
            <span className="text-gray-400 text-sm">
              Generating your evaluation report...
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-border px-6 py-4 flex-shrink-0">
        {inputDisabled ? (
          <div className="text-center py-2">
            <p className="text-gray-500 text-sm flex items-center justify-center gap-2">
              <Loader2 size={14} className="animate-spin" />
              Interview complete — preparing your results...
            </p>
          </div>
        ) : (
          <>
            <div className="flex gap-3 items-end">
              <textarea
                ref={textareaRef}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={submitting || inputDisabled}
                placeholder="Type your answer... (Enter to send, Shift+Enter for new line)"
                rows={3}
                className="flex-1 bg-card border border-border rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-brand-500/50 resize-none transition-colors disabled:opacity-50"
              />
              <button
                onClick={submitAnswer}
                disabled={!answer.trim() || submitting || inputDisabled}
                className="w-11 h-11 bg-brand-500 hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all flex-shrink-0"
              >
                {submitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
              </button>
            </div>
            <p className="text-xs text-gray-600 mt-2 text-center">
              Press Enter to send · Shift+Enter for new line
            </p>
          </>
        )}
      </div>
    </div>
  );
}
