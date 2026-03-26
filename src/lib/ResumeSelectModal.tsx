"use client";
import { useEffect, useState, useRef } from "react";
import { usersApi } from "@/lib/api";
import toast from "react-hot-toast";
import {
  X,
  FileText,
  Star,
  Upload,
  Check,
  Plus,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────
interface Resume {
  id: string;
  originalName: string;
  resumePath: string;
  uploadedAt: string;
  isDefault: boolean;
  size?: number;
}

interface Props {
  jobTitle: string;
  onConfirm: (resumeId: string) => void; // called with selected resumeId
  onClose: () => void;
  loading?: boolean;
}

export default function ResumeSelectModal({
  jobTitle,
  onConfirm,
  onClose,
  loading,
}: Props) {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // ── Load saved resumes ─────────────────────────────────────
  useEffect(() => {
    usersApi
      .getResumes()
      .then((res: { data: Resume[] }) => {
        const data: Resume[] = res.data;
        setResumes(data);
        // Pre-select default resume
        const def: Resume | undefined =
          data.find((r) => r.isDefault) || data[0];
        if (def) setSelected(def.id);
      })
      .catch((): void => setResumes([]))
      .finally((): void => setFetching(false));
  }, []);

  // ── Upload a new resume right from here ───────────────────
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Max 5MB");
      return;
    }
    if (resumes.length >= 5) {
      toast.error("Max 5 resumes. Delete one first.");
      return;
    }

    setUploading(true);
    try {
      const res = await usersApi.uploadResume(file);
      const newResume: Resume = res.data;
      setResumes((prev) => [...prev, newResume]);
      setSelected(newResume.id); // auto-select newly uploaded
      toast.success("Resume uploaded!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const formatSize = (bytes?: number) => {
    if (!bytes) return "";
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(0)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl pointer-events-auto animate-fade-up"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between p-6 pb-4 border-b border-border">
            <div>
              <h2 className="font-display text-lg font-bold text-white mb-0.5">
                Choose Your Resume
              </h2>
              <p className="text-gray-500 text-sm">
                Applying for: <span className="text-brand-400">{jobTitle}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface text-gray-500 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6">
            {fetching ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-16 bg-surface rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : resumes.length === 0 ? (
              /* No resumes uploaded yet */
              <div className="text-center py-8">
                <div className="w-14 h-14 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle size={24} className="text-orange-400" />
                </div>
                <p className="text-white font-medium mb-1">
                  No resume uploaded
                </p>
                <p className="text-gray-500 text-sm mb-5">
                  Upload a resume to apply for this position.
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={handleUpload}
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-sm font-semibold rounded-lg transition-colors mx-auto disabled:opacity-50"
                >
                  <Upload size={15} />
                  {uploading ? "Uploading..." : "Upload Resume"}
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider font-medium">
                  Select resume to submit
                </p>

                {/* Resume list */}
                <div className="space-y-2 mb-4 max-h-60 overflow-y-auto pr-1">
                  {resumes.map((resume) => (
                    <button
                      key={resume.id}
                      onClick={() => setSelected(resume.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                        selected === resume.id
                          ? "border-brand-500/60 bg-brand-500/8 ring-1 ring-brand-500/20"
                          : "border-border bg-surface hover:border-border/70 hover:bg-surface/80"
                      }`}
                    >
                      {/* Radio indicator */}
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                          selected === resume.id
                            ? "border-brand-500 bg-brand-500"
                            : "border-gray-600"
                        }`}
                      >
                        {selected === resume.id && (
                          <Check
                            size={10}
                            className="text-white"
                            strokeWidth={3}
                          />
                        )}
                      </div>

                      {/* File icon */}
                      <div className="w-9 h-9 rounded-lg bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                        <FileText size={16} className="text-brand-500" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white text-sm font-medium truncate">
                            {resume.originalName}
                          </span>
                          {resume.isDefault && (
                            <span className="flex items-center gap-0.5 text-yellow-400 text-xs flex-shrink-0">
                              <Star size={10} fill="currentColor" /> Default
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 text-xs">
                          {formatDate(resume.uploadedAt)}
                          {resume.size ? ` · ${formatSize(resume.size)}` : ""}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Upload another */}
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={handleUpload}
                />
                {resumes.length < 5 && (
                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-brand-400 transition-colors w-full justify-center py-2 border border-dashed border-border rounded-xl hover:border-brand-500/30 mb-1 disabled:opacity-50"
                  >
                    {uploading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Plus size={14} /> Upload a different resume
                      </>
                    )}
                  </button>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          {resumes.length > 0 && (
            <div className="flex items-center gap-3 p-6 pt-0">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 border border-border text-gray-400 hover:text-white hover:border-border/70 rounded-xl text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => selected && onConfirm(selected)}
                disabled={!selected || loading}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-brand-500/20"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Application
                    <ChevronRight size={15} />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
