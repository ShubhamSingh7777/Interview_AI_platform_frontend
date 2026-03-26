'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { jobsApi } from '@/lib/api';
import { MapPin, Clock, Briefcase, ChevronRight, Search } from 'lucide-react';

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    jobsApi.getAll()
      .then((res) => setJobs(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = jobs.filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.department.toLowerCase().includes(search.toLowerCase()) ||
    j.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-2">Job Openings</h1>
        <p className="text-gray-400">Explore current vacancies and apply</p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, department, or location..."
          className="w-full pl-11 pr-4 py-3 bg-card border border-border rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-brand-500 transition-colors"
        />
      </div>

      {/* Jobs grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-5 bg-border rounded mb-3 w-2/3" />
              <div className="h-4 bg-border rounded mb-5 w-1/3" />
              <div className="h-4 bg-border rounded w-full" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Briefcase size={40} className="mx-auto mb-4 opacity-30" />
          <p>No openings found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((job, i) => (
            <Link
              key={job.id}
              href={`/user/jobs/${job.id}`}
              className="card p-6 hover:border-brand-500/30 transition-all duration-200 group animate-fade-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="font-display font-semibold text-white text-lg group-hover:text-brand-500 transition-colors">
                    {job.title}
                  </h2>
                  <span className="text-brand-500 text-sm font-medium">{job.department}</span>
                </div>
                <ChevronRight size={18} className="text-gray-600 group-hover:text-brand-500 group-hover:translate-x-1 transition-all mt-1" />
              </div>

              <div className="flex flex-wrap gap-3 text-sm text-gray-400">
                <span className="flex items-center gap-1.5">
                  <MapPin size={13} /> {job.location}
                </span>
                {job.jobType && (
                  <span className="flex items-center gap-1.5">
                    <Briefcase size={13} /> {job.jobType}
                  </span>
                )}
                {job.experience && (
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} /> {job.experience}
                  </span>
                )}
              </div>

              {job.salary && (
                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                  <span className="text-green-400 font-mono text-sm font-medium">{job.salary}</span>
                  {job.lastDateToApply && (
                    <span className="text-xs text-gray-600">
                      Last date: {new Date(job.lastDateToApply).toLocaleDateString()}
                    </span>
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
