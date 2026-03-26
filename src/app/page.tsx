import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-surface flex flex-col items-center justify-center px-4">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#1e3a8a20_0%,_transparent_60%)] pointer-events-none" />

      <div className="relative z-10 text-center max-w-2xl mx-auto animate-fade-up">
        {/* Logo/Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-500 text-sm font-mono mb-8">
          <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
          AI-Powered Hiring Platform
        </div>

        <h1 className="font-display text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
          Find Your Next
          <span className="gradient-text block">Opportunity</span>
        </h1>

        <p className="text-gray-400 text-lg mb-10 leading-relaxed">
          Apply for positions, upload your resume, and let our AI match you with the right role.
          Smart screening. Fair evaluation.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/user/jobs"
            className="px-8 py-3.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-brand-500/25"
          >
            Browse Openings
          </Link>
          <Link
            href="/auth/login"
            className="px-8 py-3.5 border border-border hover:border-brand-500/50 text-gray-300 hover:text-white font-semibold rounded-xl transition-all duration-200"
          >
            Login / Register
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 border-t border-border pt-10">
          {[
            { label: 'Active Openings', value: 'Live' },
            { label: 'AI Screening', value: '< 24hr' },
            { label: 'Fair Process', value: '100%' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-display text-2xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-gray-500 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
