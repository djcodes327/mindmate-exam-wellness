"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getUserProfile, getDaysRemaining, UserProfile } from "@/lib/storage";

export default function Navigation() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    // Read profile to display student name
    setProfile(getUserProfile());
    
    // Add event listener to listen to storage changes (e.g. after onboarding)
    const handleStorage = () => {
      setProfile(getUserProfile());
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [pathname]); // Refresh on navigation

  // Don't show navigation on landing page or onboarding
  if (pathname === "/" || pathname === "/onboarding") {
    return null;
  }

  const daysLeft = profile ? getDaysRemaining(profile.examDate) : 0;

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/checkin", label: "Daily Check-in", icon: "✏️" },
    { href: "/coach", label: "Wellness Coach", icon: "💬" },
    { href: "/interventions", label: "Toolkit", icon: "🧘" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full bg-slate-900/70 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="text-xl font-bold bg-gradient-to-r from-violet-400 to-emerald-400 bg-clip-text text-transparent flex items-center gap-2">
            <span>🧠</span>
            <span className="hidden sm:inline">ExamSaathi AI</span>
          </Link>
          {profile && (
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium border transition-all ${
              daysLeft < 30 
                ? 'bg-amber-500/20 border-amber-500/30 text-amber-400 animate-pulse' 
                : 'bg-violet-500/20 border-violet-500/30 text-violet-400'
            }`}>
              {profile.examType} ({daysLeft}d left)
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-4">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-violet-600/20 text-violet-300 border border-violet-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <span>{link.icon}</span>
                <span className="hidden md:inline">{link.label}</span>
              </Link>
            );
          })}
        </div>

        {profile && (
          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-300 border-l border-slate-800 pl-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Aspirant: <strong className="text-slate-100 font-semibold">{profile.name}</strong></span>
          </div>
        )}
      </div>
    </nav>
  );
}
