
"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { jobsApi, applicationsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import toast from "react-hot-toast";
import {
  MapPin,
  Briefcase,
  Clock,
  DollarSign,
  Calendar,
  ArrowLeft,
  Send,
  AlertCircle,
} from "lucide-react";
import ResumeSelectModal from "@/lib/ResumeSelectModal";

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  // ── Modal state ────────────────────────────────────────────
  // showModal: true when user clicks "Apply Now"
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    jobsApi
      .getById(id as string)
      .then((res) => setJob(res.data))
      .catch(() => router.push("/user/jobs"))
      .finally(() => setLoading(false));
  }, [id]);

  // ── Called when user clicks "Apply Now" ───────────────────
  const handleApplyClick = () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }
    // Open resume selection modal
    setShowModal(true);
  };

  // ── Called from modal after user selects a resume ─────────
  // resumeId → the chosen resume from their saved list
  const handleConfirmApply = async (resumeId: string) => {
    setApplying(true);
    try {
      // POST /api/applications  { jobId, resumeId }
      await applicationsApi.apply(id as string, resumeId);
      toast.success("Application submitted! We'll review and get back to you.");
      setShowModal(false);
      router.push("/user/applications");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to apply";
      toast.error(msg);
      if (msg.toLowerCase().includes("resume")) {
        setShowModal(false);
        router.push("/user/profile");
      }
    } finally {
      setApplying(false);
    }
  };

  if (loading)
    return (
      <div className="p-8 animate-pulse space-y-4">
        <div className="h-8 bg-border rounded w-1/2" />
        <div className="h-4 bg-border rounded w-1/4" />
        <div className="h-32 bg-border rounded mt-6" />
      </div>
    );

  if (!job) return null;

  return (
    <div className="p-8 max-w-3xl">
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-gray-500 hover:text-white text-sm mb-6 transition-colors"
      >
        <ArrowLeft size={14} /> Back to jobs
      </button>

      {/* Header */}
      <div className="card p-8 mb-6 animate-fade-up">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-2">
              {job.title}
            </h1>
            <span className="text-brand-500 font-medium">{job.department}</span>
          </div>
          <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-xs border border-green-500/20">
            Active
          </span>
        </div>

        {/* Meta */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { icon: MapPin, label: "Location", value: job.location },
            { icon: Briefcase, label: "Type", value: job.jobType || "N/A" },
            {
              icon: Clock,
              label: "Experience",
              value: job.experience || "N/A",
            },
            {
              icon: DollarSign,
              label: "Salary",
              value: job.salary || "Competitive",
            },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-surface rounded-lg p-3">
              <div className="flex items-center gap-2 text-gray-500 text-xs mb-1">
                <Icon size={12} /> {label}
              </div>
              <div className="text-white text-sm font-medium">{value}</div>
            </div>
          ))}
        </div>

        {job.lastDateToApply && (
          <div className="flex items-center gap-2 text-yellow-400 text-sm bg-yellow-400/5 border border-yellow-400/20 rounded-lg p-3 mb-6">
            <Calendar size={14} />
            Last date to apply:{" "}
            {new Date(job.lastDateToApply).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        )}

        {/* Description */}
        <div className="mb-6">
          <h2 className="font-display font-semibold text-white mb-3">
            Job Description
          </h2>
          <p className="text-gray-400 leading-relaxed whitespace-pre-wrap">
            {job.description}
          </p>
        </div>

        {/* Requirements */}
        <div className="mb-6">
          <h2 className="font-display font-semibold text-white mb-3">
            Requirements
          </h2>
          <p className="text-gray-400 leading-relaxed whitespace-pre-wrap">
            {job.requirements}
          </p>
        </div>

        {/* Not logged in warning */}
        {!user && (
          <div className="flex items-start gap-3 bg-orange-500/5 border border-orange-500/20 rounded-lg p-4 mb-6">
            <AlertCircle
              size={16}
              className="text-orange-400 mt-0.5 flex-shrink-0"
            />
            <div>
              <div className="text-orange-400 text-sm font-medium">
                Login required
              </div>
              <div className="text-gray-500 text-xs mt-0.5">
                <a href="/auth/login" className="text-orange-400 underline">
                  Login
                </a>{" "}
                to apply for this position.
              </div>
            </div>
          </div>
        )}

        {/* Apply button */}
        <button
          onClick={handleApplyClick}
          disabled={!user}
          className="flex items-center gap-2 px-8 py-3.5 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-brand-500/20"
        >
          <Send size={16} />
          Apply Now
        </button>
      </div>

      {/* ── Resume Select Modal ─────────────────────────────── */}
      {showModal && (
        <ResumeSelectModal
          jobTitle={job.title}
          onConfirm={handleConfirmApply}
          onClose={() => setShowModal(false)}
          loading={applying}
        />
      )}
    </div>
  );
}
