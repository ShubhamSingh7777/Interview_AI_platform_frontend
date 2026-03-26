"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  LogOut,
  Bot,
} from "lucide-react";
import { useEffect } from "react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/manage-jobs", label: "Job Vacancies", icon: Briefcase },
  { href: "/manage-applications", label: "Applications", icon: FileText },
  { href: "/manage-users", label: "Candidates", icon: Users },
];

// ─── Avatar Component ────────────────────────────────────────────────────────
function UserAvatar({
  name,
  size = 32,
}: {
  name?: string | null;
  size?: number;
}) {
  const initials = name
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("")
    : "?";

  // Generate a stable hue from the name string
  const hue = name
    ? name.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 360
    : 270;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={name ?? "User avatar"}
    >
      <defs>
        <linearGradient id="avatarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={`hsl(${hue},70%,55%)`} />
          <stop offset="100%" stopColor={`hsl(${(hue + 40) % 360},80%,40%)`} />
        </linearGradient>
        <clipPath id="avatarClip">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
      </defs>

      {/* Background circle */}
      <circle cx="20" cy="20" r="20" fill="url(#avatarGrad)" />

      {/* Subtle inner ring */}
      <circle
        cx="20"
        cy="20"
        r="19"
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1"
      />

      {/* Initials */}
      <text
        x="20"
        y="20"
        dominantBaseline="central"
        textAnchor="middle"
        fill="white"
        fontSize={initials.length > 1 ? "13" : "16"}
        fontWeight="600"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        letterSpacing="0.5"
        clipPath="url(#avatarClip)"
      >
        {initials}
      </text>
    </svg>
  );
}

// ─── Layout ──────────────────────────────────────────────────────────────────
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout, isAdmin, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) router.push("/auth/login");
    if (!isLoading && user && !isAdmin) router.push("/user/jobs");
  }, [user, isLoading]);

  if (isLoading)
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center text-gray-400">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border flex flex-col">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Bot size={18} className="text-purple-400" />
            </div>
            <div>
              <div className="font-display font-semibold text-white text-sm">
                AI Interview
              </div>
              <div className="text-xs text-purple-400">Admin Panel</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href ||
              (href !== "/admin" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                  active
                    ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User section with SVG Avatar */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-3">
            {/* ← Avatar replaces the old div with text initial */}
            <UserAvatar name={user?.fullName} size={32} />

            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">
                {user?.fullName}
              </div>
              <div className="text-xs text-purple-400">Administrator</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-gray-500 hover:text-red-400 text-sm w-full transition-colors"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
