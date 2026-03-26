"use client";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import {
  Users,
  Briefcase,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
} from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    adminApi.dashboard().then((res) => setStats(res.data));
  }, []);

  const statusCards = [
    {
      label: "Processing",
      key: "processing",
      icon: Clock,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    {
      label: "Shortlisted",
      key: "shortlisted",
      icon: CheckCircle,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Interview",
      key: "interview_scheduled",
      icon: Calendar,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      label: "Rejected",
      key: "rejected",
      icon: XCircle,
      color: "text-red-400",
      bg: "bg-red-500/10",
    },
    {
      label: "Selected",
      key: "selected",
      icon: CheckCircle,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
  ];

  const getStatusCount = (key: string) => {
    const found = stats?.applicationsByStatus?.find(
      (s: any) => s.status === key,
    );
    return found?.count || "0";
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-2">
          Dashboard
        </h1>
        <p className="text-gray-400">Platform overview and key metrics</p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: "Total Candidates",
            value: stats?.totalUsers,
            icon: Users,
            color: "text-brand-500",
            bg: "bg-brand-500/10",
          },
          {
            label: "Active Jobs",
            value: stats?.activeJobs,
            icon: Briefcase,
            color: "text-green-400",
            bg: "bg-green-500/10",
          },
          {
            label: "Total Jobs",
            value: stats?.totalJobs,
            icon: Briefcase,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
          },
          {
            label: "Total Applications",
            value: stats?.totalApplications,
            icon: FileText,
            color: "text-purple-400",
            bg: "bg-purple-500/10",
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card p-6 animate-fade-up">
            <div
              className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mb-4`}
            >
              <Icon size={20} className={color} />
            </div>
            <div className="font-display text-3xl font-bold text-white mb-1">
              {value ?? "—"}
            </div>
            <div className="text-gray-500 text-sm">{label}</div>
          </div>
        ))}
      </div>

      {/* Application status breakdown */}
      <div className="card p-6">
        <h2 className="font-display font-semibold text-white mb-6">
          Applications by Status
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {statusCards.map(({ label, key, icon: Icon, color, bg }) => (
            <div
              key={key}
              className="text-center p-4 bg-surface rounded-xl border border-border"
            >
              <div
                className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mx-auto mb-3`}
              >
                <Icon size={16} className={color} />
              </div>
              <div className={`font-display text-2xl font-bold mb-1 ${color}`}>
                {getStatusCount(key)}
              </div>
              <div className="text-gray-500 text-xs">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Python AI Note */}
      <div className="mt-6 p-4 bg-purple-500/5 border border-purple-500/20 rounded-xl">
        <p className="text-purple-400 text-sm font-mono">
          🐍 Python AI Service Integration Active
        </p>
        <p className="text-gray-500 text-xs mt-1">
          Applications in "Processing" state will be automatically screened by
          the Python AI service. Check applications page to view AI scores and
          update statuses.
        </p>
      </div>
    </div>
  );
}
