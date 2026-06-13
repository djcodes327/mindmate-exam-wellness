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
    <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent flex items-center gap-2">
            <span>🧠</span>
            <span className="hidden sm:inline">ExamSaathi AI</span>
          </Link>
          {profile && (
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium border transition-all ${
              daysLeft < 30 
                ? 'bg-amber-100 border-amber-200 text-amber-700 animate-pulse' 
                : 'bg-primary/10 border-primary/20 text-primary'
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
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-transparent"
                }`}
              >
                <span>{link.icon}</span>
                <span className="hidden md:inline">{link.label}</span>
              </Link>
            );
          })}
        </div>

        {profile && (
          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500 border-l border-slate-200 pl-4">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span>Aspirant: <strong className="text-slate-900 font-semibold">{profile.name}</strong></span>
          </div>
        )}
      </div>
    </nav>
  );
}
