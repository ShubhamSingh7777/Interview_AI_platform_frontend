
"use client";
import { useEffect, useState, useRef, SetStateAction } from "react";
import { usersApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import toast from "react-hot-toast";
import {
  Upload,
  FileText,
  Check,
  User,
  Trash2,
  Star,
  StarOff,
  MoreVertical,
  Plus,
  File,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────
interface Resume {
  id: string;
  fileName: string;
  originalName: string;
  resumePath: string;
  uploadedAt: string;
  isDefault: boolean;
  size?: number;
}

// ── API helpers (add these to your usersApi) ───────────────────
// usersApi.getResumes()                 → GET  /users/resumes
// usersApi.uploadResume(file)           → POST /users/resumes (multipart)
// usersApi.setDefaultResume(resumeId)   → PUT  /users/resumes/:id/default
// usersApi.deleteResume(resumeId)       → DELETE /users/resumes/:id

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: "", phone: "", address: "" });
  const fileRef = useRef<HTMLInputElement>(null);

  // ── Load profile + resumes ─────────────────────────────────
  useEffect(() => {
    usersApi.getProfile().then((res) => {
      setProfile(res.data);
      setForm({
        fullName: res.data.fullName || "",
        phone: res.data.phone || "",
        address: res.data.address || "",
      });
    });

    loadResumes();
  }, []);

  const loadResumes = () => {
    usersApi
      .getResumes()
      .then((res: { data: SetStateAction<Resume[]> }) => setResumes(res.data))
      .catch(() => setResumes([]));
  };

  // ── Upload new resume ──────────────────────────────────────
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large. Max 5MB allowed.");
      return;
    }

    const allowed = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowed.includes(file.type)) {
      toast.error("Only PDF or DOC/DOCX files allowed.");
      return;
    }

    setUploading(true);
    try {
      await usersApi.uploadResume(file);
      toast.success("Resume uploaded!");
      loadResumes();
      // Reset input so same file can be re-uploaded
      if (fileRef.current) fileRef.current.value = "";
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // ── Set default resume ─────────────────────────────────────
  const handleSetDefault = async (resumeId: string) => {
    try {
      await usersApi.setDefaultResume(resumeId);
      setResumes((prev) =>
        prev.map((r) => ({ ...r, isDefault: r.id === resumeId })),
      );
      toast.success("Default resume updated");
    } catch {
      toast.error("Failed to update default");
    }
    setActiveMenu(null);
  };

  // ── Delete resume ──────────────────────────────────────────
  const handleDelete = async (resumeId: string) => {
    const resume = resumes.find((r) => r.id === resumeId);
    if (resume?.isDefault && resumes.length > 1) {
      toast.error("Set another resume as default before deleting this one.");
      return;
    }
    try {
      await usersApi.deleteResume(resumeId);
      setResumes((prev) => prev.filter((r) => r.id !== resumeId));
      toast.success("Resume deleted");
    } catch {
      toast.error("Failed to delete");
    }
    setActiveMenu(null);
  };

  // ── Save profile ───────────────────────────────────────────
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await usersApi.updateProfile(form);
      toast.success("Profile updated");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return "";
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(0)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-2">
          My Profile
        </h1>
        <p className="text-gray-400">Manage your profile and resumes</p>
      </div>

      {/* ── Personal Info ────────────────────────────────────── */}
      <div className="card p-8 mb-6 animate-fade-up">
        <h2 className="font-display font-semibold text-white mb-6 flex items-center gap-2">
          <User size={18} className="text-brand-500" /> Personal Information
        </h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Full Name
            </label>
            <input
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Email</label>
            <input
              value={profile?.email || ""}
              disabled
              className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-gray-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-colors"
              placeholder="+91-9876543210"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Address / City
            </label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-500 transition-colors"
              placeholder="Mumbai, Maharashtra"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      {/* ── Resumes Section ──────────────────────────────────── */}
      <div
        className="card p-8 animate-fade-up"
        style={{ animationDelay: "100ms" }}
      >
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display font-semibold text-white flex items-center gap-2">
            <FileText size={18} className="text-brand-500" /> My Resumes
          </h2>
          <span className="text-xs text-gray-500 bg-surface px-2.5 py-1 rounded-full border border-border">
            {resumes.length} / 5
          </span>
        </div>
        <p className="text-gray-500 text-sm mb-6">
          Save up to 5 resumes. When applying, you can choose which one to
          submit. The <span className="text-yellow-400">★ default</span> resume
          is pre-selected at apply time.
        </p>

        {/* Resume list */}
        <div className="space-y-3 mb-5">
          {resumes.length === 0 && (
            <div className="text-center py-10 border border-dashed border-border rounded-xl">
              <File size={28} className="mx-auto mb-3 text-gray-600" />
              <p className="text-gray-500 text-sm">
                No resumes yet. Upload your first one.
              </p>
            </div>
          )}

          {resumes.map((resume) => (
            <div
              key={resume.id}
              className={`relative flex items-center gap-4 p-4 rounded-xl border transition-all ${
                resume.isDefault
                  ? "border-yellow-500/30 bg-yellow-500/5"
                  : "border-border bg-surface hover:border-border/80"
              }`}
            >
              {/* File icon */}
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  resume.isDefault ? "bg-yellow-500/15" : "bg-brand-500/10"
                }`}
              >
                <FileText
                  size={18}
                  className={
                    resume.isDefault ? "text-yellow-400" : "text-brand-500"
                  }
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-white text-sm font-medium truncate">
                    {resume.originalName}
                  </p>
                  {resume.isDefault && (
                    <span className="flex items-center gap-1 text-yellow-400 text-xs bg-yellow-500/10 border border-yellow-500/20 px-2 py-0.5 rounded-full flex-shrink-0">
                      <Star size={10} fill="currentColor" /> Default
                    </span>
                  )}
                </div>
                <p className="text-gray-600 text-xs mt-0.5">
                  {formatDate(resume.uploadedAt)}
                  {resume.size ? ` · ${formatSize(resume.size)}` : ""}
                </p>
              </div>

              {/* Action menu */}
              <div className="relative flex-shrink-0">
                <button
                  onClick={() =>
                    setActiveMenu(activeMenu === resume.id ? null : resume.id)
                  }
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-border text-gray-500 hover:text-white transition-colors"
                >
                  <MoreVertical size={15} />
                </button>

                {activeMenu === resume.id && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setActiveMenu(null)}
                    />
                    <div className="absolute right-0 top-9 z-20 w-44 bg-card border border-border rounded-xl shadow-xl overflow-hidden">
                      {!resume.isDefault && (
                        <button
                          onClick={() => handleSetDefault(resume.id)}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 hover:bg-surface hover:text-yellow-400 transition-colors"
                        >
                          <Star size={14} /> Set as Default
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(resume.id)}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 hover:bg-surface hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Upload button */}
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.doc,.docx"
          className="hidden"
          onChange={handleUpload}
        />
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading || resumes.length >= 5}
          className="flex items-center gap-2 px-5 py-2.5 border border-dashed border-border hover:border-brand-500/50 hover:bg-brand-500/5 text-gray-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-all text-sm w-full justify-center"
        >
          {uploading ? (
            <>
              <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Plus size={15} />
              {resumes.length >= 5
                ? "Maximum 5 resumes reached"
                : "Upload New Resume"}
            </>
          )}
        </button>
        {resumes.length >= 5 && (
          <p className="text-xs text-gray-600 text-center mt-2">
            Delete an existing resume to upload a new one.
          </p>
        )}
      </div>
    </div>
  );
}
