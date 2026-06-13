"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { getUserProfile, getCheckins, calculateWellnessScore, getDaysRemaining, UserProfile, CheckinLog } from "@/lib/storage";

interface ChartDataPoint {
  day: string;
  mood: number;
  stress: number;
}

const MoodTrendChart = React.memo(function MoodTrendChart({ data }: { data: ChartDataPoint[] }) {
  return (
    <div 
      className="h-[280px] w-full mt-auto" 
      data-testid="mood-trend-chart"
      role="img"
      aria-label="Mood and stress trend chart for the last 7 days"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
          <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '12px' }}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Line type="monotone" dataKey="mood" stroke="#8b5cf6" strokeWidth={3} activeDot={{ r: 6 }} name="Mood (1-5)" />
          <Line type="monotone" dataKey="stress" stroke="#ef4444" strokeWidth={3} activeDot={{ r: 6 }} name="Stress (1-10)" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

const BurnoutBanner = React.memo(function BurnoutBanner({ risk, onClick }: { risk: string; onClick: () => void }) {
  if (risk !== 'High') return null;
  return (
    <div 
      data-testid="burnout-banner"
      role="alert"
      aria-live="assertive"
      className="mt-6 p-4 bg-red-950/30 border border-red-500/30 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
    >
      <div>
        <h4 className="text-red-400 font-bold flex items-center gap-1.5">
          <span>⚠️</span> Early Burnout Warning
        </h4>
        <p className="text-sm text-red-300/80 mt-0.5">Your stress markers are elevated. Take a 2-minute mindful breathing break right now.</p>
      </div>
      <Button 
        onClick={onClick} 
        className="bg-red-500 hover:bg-red-600 text-white rounded-full shrink-0 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950"
      >
        Calm Down Now
      </Button>
    </div>
  );
});

interface InsightCardProps {
  insight: any;
  timestamp: string;
  onInterventionClick: () => void;
}

const InsightCard = React.memo(function InsightCard({ insight, timestamp, onInterventionClick }: InsightCardProps) {
  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      data-testid="ai-insight-card"
      className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-3xl p-8 relative overflow-hidden shadow-xl hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 blur-3xl rounded-full pointer-events-none" />
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <span>✨</span> Latest AI Insight
        </h2>
        <span className="text-xs text-slate-500 font-medium">
          Logged {new Date(timestamp).toLocaleDateString()}
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300">
          <p className="text-slate-400 text-sm mb-1">Primary Emotion</p>
          <p className="text-2xl font-semibold text-violet-300">{insight.primaryEmotion}</p>
        </div>
        <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300">
          <p className="text-slate-400 text-sm mb-1">Burnout Risk</p>
          <p className={`text-2xl font-semibold ${insight.burnoutRisk === 'High' ? 'text-red-400' : insight.burnoutRisk === 'Medium' ? 'text-amber-400' : 'text-emerald-400'}`}>
            {insight.burnoutRisk}
          </p>
        </div>
        <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300">
          <p className="text-slate-400 text-sm mb-1">Confidence Level</p>
          <p className="text-2xl font-semibold text-sky-400">{insight.confidenceScore} / 10</p>
        </div>
      </div>

      <div className="bg-violet-950/20 border border-violet-800/30 p-6 rounded-2xl mb-6">
        <p className="text-lg text-slate-200 italic leading-relaxed">
          "{insight.aiInsight}"
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {insight.triggers?.map((t: string) => (
          <span key={t} className="px-3 py-1 bg-slate-800/80 text-slate-300 rounded-full text-xs border border-slate-700">#{t}</span>
        ))}
        {insight.positiveSignals?.map((p: string) => (
          <span key={p} className="px-3 py-1 bg-emerald-950/30 text-emerald-400 border border-emerald-500/20 rounded-full text-xs">+{p}</span>
        ))}
      </div>
      
      <BurnoutBanner risk={insight.burnoutRisk} onClick={onInterventionClick} />
    </motion.section>
  );
});

export default function Dashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [checkins, setCheckins] = useState<CheckinLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userProfile = getUserProfile();
    if (!userProfile) {
      router.push("/onboarding");
      return;
    }
    setProfile(userProfile);
    setCheckins(getCheckins());
    setLoading(false);
  }, [router]);

  const handleInterventionRedirect = () => {
    router.push("/interventions");
  };

  const daysLeft = profile ? getDaysRemaining(profile.examDate) : 0;
  const latestCheckin = checkins[0]; // Sorted newest-first
  const wellnessScore = calculateWellnessScore(checkins);

  // Memoize 7-day data derived from storage
  const chartData = useMemo(() => {
    if (checkins.length > 0) {
      return checkins.slice(0, 7).reverse().map((c) => {
        const date = new Date(c.timestamp);
        const dayStr = date.toLocaleDateString("en-IN", { weekday: "short" });
        return {
          day: dayStr,
          mood: c.moodRating,
          stress: c.stressRating,
        };
      });
    }
    return [
      { day: "Mon", mood: 3, stress: 5 },
      { day: "Tue", mood: 3, stress: 6 },
      { day: "Wed", mood: 4, stress: 4 },
      { day: "Thu", mood: 3, stress: 7 },
      { day: "Fri", mood: 4, stress: 5 },
    ];
  }, [checkins]);

  // Trajectory Logic based on last 3 logs
  const trajectory = useMemo(() => {
    if (checkins.length < 2) return 'stable';
    const recent = checkins.slice(0, 3).map(l => l.moodRating).reverse();
    const avg = (a: number[]) => a.reduce((s,v) => s+v, 0) / a.length;
    const trend = recent[recent.length-1] - avg(recent.slice(0,-1));
    if (trend > 0.5) return 'improving';
    if (trend < -0.5) return 'watch-out';
    return 'stable';
  }, [checkins]);

  // Streak logic based on daily log logs
  const streak = useMemo(() => {
    let count = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < checkins.length; i++) {
      const logDate = new Date(checkins[i].timestamp);
      logDate.setHours(0, 0, 0, 0);
      const diff = Math.floor(
        (today.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diff === count) {
        count++;
      } else if (diff > count) {
        break; // Streak broken
      }
    }
    return count;
  }, [checkins]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400">Loading your wellness dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 p-6 relative overflow-hidden">
      {/* Glow effects */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-600/10 blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-8 z-10 relative">
        
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-emerald-400">
              Namaste, {profile?.name || "Aspirant"}
            </h1>
            <p className="text-slate-400 mt-1">
              Preparing for <span className="text-violet-300 font-semibold">{profile?.examType}</span> • {daysLeft} days left
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => router.push("/coach")} 
              variant="outline" 
              className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full px-6 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              💬 Talk to Saathi
            </Button>
            <Button 
              onClick={() => router.push("/checkin")} 
              className="bg-violet-600 hover:bg-violet-500 text-white rounded-full px-6 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              + New Check-in
            </Button>
          </div>
        </header>

        {/* AI Insights Card (Dynamic) */}
        <div aria-live="polite" aria-atomic="true">
          {latestCheckin?.analysis ? (
            <InsightCard 
              insight={latestCheckin.analysis} 
              timestamp={latestCheckin.timestamp} 
              onInterventionClick={handleInterventionRedirect} 
            />
          ) : (
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-slate-800/40 border border-slate-700/50 rounded-3xl p-8 text-center space-y-4 shadow-xl hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300"
            >
              <div className="w-16 h-16 bg-violet-600/10 rounded-full flex items-center justify-center mx-auto text-2xl">📝</div>
              <h2 className="text-2xl font-bold">Start Your Mental Journey</h2>
              <p className="text-slate-400 max-w-md mx-auto">
                Your dashboard is empty! Perform your first daily check-in to get AI-powered insights, emotion trends, and customized exam wellness scores.
              </p>
              <Button 
                onClick={() => router.push("/checkin")} 
                className="bg-violet-600 hover:bg-violet-500 text-white rounded-full px-8 py-6 text-md font-semibold transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950"
              >
                Complete First Check-in
              </Button>
            </motion.section>
          )}
        </div>

        {/* Charts & Wellness Scores */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-800/40 border border-slate-700/50 p-6 rounded-3xl flex flex-col hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300">
            <h3 className="text-xl font-bold mb-2">Mood & Stress Trend</h3>
            <p className="text-slate-400 text-xs mb-6">
              {checkins.length > 0 ? "Tracking your recent logs" : "Showing placeholder graph template"}
            </p>
            <MoodTrendChart data={chartData} />
          </div>

          <div className="bg-slate-800/40 border border-slate-700/50 p-6 rounded-3xl flex flex-col items-center justify-between text-center relative overflow-hidden min-h-[350px] hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300">
            <h3 className="text-xl font-bold self-start text-left mb-1">Exam Wellness Score</h3>
            
            <div 
              data-testid="wellness-score-gauge"
              role="img"
              aria-label={`Wellness score: ${wellnessScore} out of 100`}
              className="relative w-44 h-44 flex items-center justify-center my-4"
            >
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#1e293b" strokeWidth="8" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="42" 
                  fill="none" 
                  stroke={wellnessScore > 75 ? '#10b981' : wellnessScore > 50 ? '#f59e0b' : '#ef4444'} 
                  strokeWidth="8" 
                  strokeDasharray="264" 
                  strokeDashoffset={264 - (264 * wellnessScore) / 100} 
                  className="transition-all duration-1000 ease-out" 
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-5xl font-black text-white">{wellnessScore}</span>
                <span className="text-slate-500 text-xs mt-1">out of 100</span>
              </div>
            </div>

            <div className="w-full flex justify-center gap-4 my-2">
              {/* Burnout Trajectory Badge */}
              <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-3 hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300">
                <span className="text-xs text-slate-400">Trajectory</span>
                {trajectory === 'improving' && <span className="text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full">📈 Improving</span>}
                {trajectory === 'watch-out' && <span className="text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30 px-2.5 py-1 rounded-full">📉 Watch Out</span>}
                {trajectory === 'stable' && <span className="text-xs font-semibold bg-slate-500/20 text-slate-400 border border-slate-700 px-2.5 py-1 rounded-full">➡️ Stable</span>}
              </div>

              {/* Streak Counter Badge */}
              <div className="backdrop-blur-xl bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center gap-3 hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300">
                <span className="text-2xl">🔥</span>
                <div className="text-left">
                  <p className="text-md font-bold text-amber-400 leading-none">
                    {streak} day{streak !== 1 ? 's' : ''}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">Streak count</p>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-slate-300 font-semibold">
                {wellnessScore > 75 ? "Excellent Balance" : wellnessScore > 50 ? "Moderate Stress Load" : "Burnout Risk Alert"}
              </p>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">
                {checkins.length > 0 
                  ? `Based on your last ${Math.min(checkins.length, 5)} checks. Keep journaling to build emotional resilience.` 
                  : "Daily journaling will generate an accurate, real-time wellness evaluation score."}
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
