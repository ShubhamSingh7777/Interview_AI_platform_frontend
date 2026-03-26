"use client";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { Search, FileText } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .allUsers()
      .then((res) => setUsers(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = users.filter(
    (u) =>
      u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-2">
          Candidates
        </h1>
        <p className="text-gray-400">All registered candidates</p>
      </div>

      <div className="relative mb-6">
        <Search
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full pl-11 pr-4 py-3 bg-card border border-border rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-colors"
        />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {["Name", "Email", "Phone", "Resume", "Joined"].map((h) => (
                <th
                  key={h}
                  className="text-left px-6 py-4 text-gray-500 text-sm font-medium"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i} className="border-b border-border">
                      {Array(5)
                        .fill(0)
                        .map((_, j) => (
                          <td key={j} className="px-6 py-4">
                            <div className="h-4 bg-border rounded animate-pulse" />
                          </td>
                        ))}
                    </tr>
                  ))
              : filtered.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-border last:border-0 hover:bg-white/2 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-500 text-sm font-semibold">
                          {user.fullName?.[0]?.toUpperCase()}
                        </div>
                        <span className="text-white font-medium">
                          {user.fullName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm">
                      {user.phone || "—"}
                    </td>
                    <td className="px-6 py-4">
                      {user.resumePath ? (
                        <a
                          href={`${process.env.NEXT_PUBLIC_API_URL}/${user.resumePath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-brand-500 hover:text-brand-light text-sm transition-colors"
                        >
                          <FileText size={13} /> View
                        </a>
                      ) : (
                        <span className="text-gray-600 text-sm">
                          Not uploaded
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No candidates found
          </div>
        )}
      </div>
    </div>
  );
}
