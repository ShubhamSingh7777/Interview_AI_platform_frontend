"use client";
import { useEffect, useState, useRef } from "react";
import { jobsApi } from "@/lib/api";
import toast from "react-hot-toast";
import { Plus, Upload, Trash2, Edit, FileText, X } from "lucide-react";

const EMPTY_FORM = {
  title: "",
  department: "",
  location: "",
  description: "",
  requirements: "",
  salary: "",
  experience: "",
  jobType: "Full-time",
  status: "active",
  lastDateToApply: "",
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editJob, setEditJob] = useState<any>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [gdJobId, setGdJobId] = useState<string | null>(null);
  const gdRef = useRef<HTMLInputElement>(null);

  const loadJobs = () => {
    jobsApi.adminGetAll().then((res) => setJobs(res.data));
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditJob(null);
    setShowForm(true);
  };
  const openEdit = (job: any) => {
    setForm({
      title: job.title,
      department: job.department,
      location: job.location,
      description: job.description,
      requirements: job.requirements,
      salary: job.salary || "",
      experience: job.experience || "",
      jobType: job.jobType || "Full-time",
      status: job.status,
      lastDateToApply: job.lastDateToApply
        ? job.lastDateToApply.split("T")[0]
        : "",
    });
    setEditJob(job);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editJob) {
        await jobsApi.update(editJob.id, form);
        toast.success("Job updated!");
      } else {
        await jobsApi.create(form);
        toast.success(
          "Job created! It is now visible on the candidate portal.",
        );
      }
      setShowForm(false);
      loadJobs();
    } catch {
      toast.error("Failed to save job");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this job?")) return;
    try {
      await jobsApi.delete(id);
      toast.success("Job deleted");
      loadJobs();
    } catch {
      toast.error("Failed to delete job");
    }
  };

  const handleGdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!gdJobId || !e.target.files?.[0]) return;
    try {
      await jobsApi.uploadGd(gdJobId, e.target.files[0]);
      toast.success(
        "GD document uploaded! Python AI will use this for candidate evaluation.",
      );
      loadJobs();
    } catch {
      toast.error("GD upload failed");
    }
    setGdJobId(null);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            Job Vacancies
          </h1>
          <p className="text-gray-400">Create and manage job openings</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition-colors"
        >
          <Plus size={16} /> Add Job
        </button>
      </div>

      {/* Jobs table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-4 text-gray-500 text-sm font-medium">
                Job
              </th>
              <th className="text-left px-6 py-4 text-gray-500 text-sm font-medium">
                Location
              </th>
              <th className="text-left px-6 py-4 text-gray-500 text-sm font-medium">
                Status
              </th>
              <th className="text-left px-6 py-4 text-gray-500 text-sm font-medium">
                JD Doc
              </th>
              <th className="text-left px-6 py-4 text-gray-500 text-sm font-medium">
                Applications
              </th>
              <th className="text-right px-6 py-4 text-gray-500 text-sm font-medium">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr
                key={job.id}
                className="border-b border-border last:border-0 hover:bg-white/2 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="font-medium text-white">{job.title}</div>
                  <div className="text-sm text-gray-500">{job.department}</div>
                </td>
                <td className="px-6 py-4 text-gray-400 text-sm">
                  {job.location}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      job.status === "active"
                        ? "bg-green-500/10 text-green-400 border border-green-500/20"
                        : job.status === "closed"
                          ? "bg-red-500/10 text-red-400 border border-red-500/20"
                          : "bg-gray-500/10 text-gray-400 border border-gray-500/20"
                    }`}
                  >
                    {job.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {job.gdDocumentName ? (
                    <span className="flex items-center gap-1.5 text-green-400 text-sm">
                      <FileText size={13} /> {job.gdDocumentName.slice(0, 20)}
                      ...
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        setGdJobId(job.id);
                        gdRef.current?.click();
                      }}
                      className="flex items-center gap-1.5 text-gray-500 hover:text-brand-500 text-sm transition-colors"
                    >
                      <Upload size={13} /> Upload GD
                    </button>
                  )}
                </td>
                <td className="px-6 py-4 text-gray-400 text-sm">
                  {job.totalApplications}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 justify-end">
                    {job.gdDocumentName && (
                      <button
                        onClick={() => {
                          setGdJobId(job.id);
                          gdRef.current?.click();
                        }}
                        className="p-2 text-gray-500 hover:text-brand-500 transition-colors"
                        title="Replace GD doc"
                      >
                        <Upload size={14} />
                      </button>
                    )}
                    <button
                      onClick={() => openEdit(job)}
                      className="p-2 text-gray-500 hover:text-white transition-colors"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(job.id)}
                      className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {jobs.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            No jobs yet. Create your first vacancy.
          </div>
        )}
      </div>

      {/* Hidden GD file input */}
      <input
        ref={gdRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={handleGdUpload}
      />

      {/* Job form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="font-display font-semibold text-white text-lg">
                {editJob ? "Edit Job" : "Create Job Vacancy"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {[
                  {
                    label: "Job Title *",
                    key: "title",
                    placeholder: "Software Engineer",
                  },
                  {
                    label: "Department *",
                    key: "department",
                    placeholder: "Engineering",
                  },
                  {
                    label: "Location *",
                    key: "location",
                    placeholder: "Mumbai / Remote",
                  },
                  { label: "Salary", key: "salary", placeholder: "5-8 LPA" },
                  {
                    label: "Experience",
                    key: "experience",
                    placeholder: "2-4 years",
                  },
                ].map(({ label, key, placeholder }) => (
                  <div key={key}>
                    <label className="block text-sm text-gray-400 mb-2">
                      {label}
                    </label>
                    <input
                      value={(form as any)[key]}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                      placeholder={placeholder}
                      required={label.includes("*")}
                      className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-colors text-sm"
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Job Type
                  </label>
                  <select
                    value={form.jobType}
                    onChange={(e) =>
                      setForm({ ...form, jobType: e.target.value })
                    }
                    className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-colors text-sm"
                  >
                    {["Full-time", "Part-time", "Contract", "Internship"].map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-colors text-sm"
                  >
                    {["active", "draft", "closed"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Last Date to Apply
                  </label>
                  <input
                    type="date"
                    value={form.lastDateToApply}
                    onChange={(e) =>
                      setForm({ ...form, lastDateToApply: e.target.value })
                    }
                    className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand-500 transition-colors text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  Job Description *
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the role, responsibilities..."
                  required
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-colors text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  Requirements *
                </label>
                <textarea
                  rows={4}
                  value={form.requirements}
                  onChange={(e) =>
                    setForm({ ...form, requirements: e.target.value })
                  }
                  placeholder="Skills, qualifications, certifications..."
                  required
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-colors text-sm resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
                >
                  {saving ? "Saving..." : editJob ? "Update Job" : "Create Job"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 border border-border text-gray-400 hover:text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
