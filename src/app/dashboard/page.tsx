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
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis dataKey="day" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} dy={10} />
          <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} dx={-10} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            labelStyle={{ color: '#0F172A', fontWeight: 600, marginBottom: '4px' }}
            itemStyle={{ color: '#475569', fontSize: '14px' }}
          />
          <Line type="monotone" dataKey="mood" stroke="#4F46E5" strokeWidth={3} activeDot={{ r: 6, fill: '#4F46E5', stroke: '#FFFFFF', strokeWidth: 2 }} name="Mood (1-5)" dot={false} />
          <Line type="monotone" dataKey="stress" stroke="#EF4444" strokeWidth={3} activeDot={{ r: 6, fill: '#EF4444', stroke: '#FFFFFF', strokeWidth: 2 }} name="Stress (1-10)" dot={false} />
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
      className="mt-6 p-5 bg-red-50 border border-red-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
    >
      <div>
        <h4 className="text-red-700 font-extrabold flex items-center gap-1.5 text-lg">
          <span>⚠️</span> Early Burnout Warning
        </h4>
        <p className="text-sm text-red-600 font-medium mt-1">Your stress markers are elevated. Take a 2-minute mindful breathing break right now.</p>
      </div>
      <Button 
        onClick={onClick} 
        className="bg-red-600 hover:bg-red-700 text-white rounded-full shrink-0 shadow-md shadow-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-all hover:-translate-y-0.5"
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
      className="bg-white border border-slate-200 rounded-3xl p-8 relative overflow-hidden shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:border-primary/20 transition-all duration-300"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-3xl rounded-full pointer-events-none" />
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2 tracking-tight">
          <span>✨</span> Latest AI Insight
        </h2>
        <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-3 py-1 rounded-full">
          {new Date(timestamp).toLocaleDateString()}
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 hover:border-primary/30 transition-all duration-300 shadow-sm">
          <p className="text-slate-500 text-sm font-semibold mb-1 uppercase tracking-wider">Primary Emotion</p>
          <p className="text-2xl font-extrabold text-primary">{insight.primaryEmotion}</p>
        </div>
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 hover:border-primary/30 transition-all duration-300 shadow-sm">
          <p className="text-slate-500 text-sm font-semibold mb-1 uppercase tracking-wider">Burnout Risk</p>
          <p className={`text-2xl font-extrabold ${insight.burnoutRisk === 'High' ? 'text-destructive' : insight.burnoutRisk === 'Medium' ? 'text-amber-500' : 'text-accent'}`}>
            {insight.burnoutRisk}
          </p>
        </div>
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 hover:border-primary/30 transition-all duration-300 shadow-sm">
          <p className="text-slate-500 text-sm font-semibold mb-1 uppercase tracking-wider">Confidence Level</p>
          <p className="text-2xl font-extrabold text-sky-600">{insight.confidenceScore} / 10</p>
        </div>
      </div>

      <div className="bg-primary/5 border border-primary/20 p-6 rounded-2xl mb-6 shadow-sm">
        <p className="text-lg text-slate-800 italic leading-relaxed font-medium">
          "{insight.aiInsight}"
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {insight.triggers?.map((t: string) => (
          <span key={t} className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold border border-slate-200 shadow-sm">#{t}</span>
        ))}
        {insight.positiveSignals?.map((p: string) => (
          <span key={p} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold shadow-sm">+{p}</span>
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
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-medium">Loading your wellness dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-6 relative overflow-hidden">
      {/* Glow effects */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-10 z-10 relative">
        
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
              Namaste, {profile?.name || "Aspirant"}
            </h1>
            <p className="text-slate-500 mt-2 font-medium">
              Preparing for <span className="text-primary font-bold">{profile?.examType}</span> • {daysLeft} days left
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => router.push("/coach")} 
              variant="outline" 
              className="bg-white border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 hover:border-slate-300 rounded-full px-6 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all hover:-translate-y-0.5"
            >
              💬 Talk to Saathi
            </Button>
            <Button 
              onClick={() => router.push("/checkin")} 
              className="bg-primary hover:bg-primary/90 text-white rounded-full px-6 shadow-md shadow-primary/20 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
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
              className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-4 shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all duration-300"
            >
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-4xl mb-6">📝</div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Start Your Mental Journey</h2>
              <p className="text-slate-500 max-w-md mx-auto leading-relaxed font-medium">
                Your dashboard is empty! Perform your first daily check-in to get AI-powered insights, emotion trends, and customized exam wellness scores.
              </p>
              <Button 
                onClick={() => router.push("/checkin")} 
                className="bg-primary hover:bg-primary/90 text-white rounded-full px-10 py-7 text-lg font-bold shadow-lg shadow-primary/20 transition-all hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 mt-4"
              >
                Complete First Check-in
              </Button>
            </motion.section>
          )}
        </div>

        {/* Charts & Wellness Scores */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-slate-200 p-8 rounded-3xl flex flex-col shadow-lg shadow-slate-200/40 hover:shadow-xl transition-all duration-300">
            <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">Mood & Stress Trend</h3>
            <p className="text-slate-500 text-sm font-medium mb-8">
              {checkins.length > 0 ? "Tracking your recent logs" : "Showing placeholder graph template"}
            </p>
            <MoodTrendChart data={chartData} />
          </div>

          <div className="bg-white border border-slate-200 p-8 rounded-3xl flex flex-col items-center justify-between text-center relative overflow-hidden min-h-[350px] shadow-lg shadow-slate-200/40 hover:shadow-xl transition-all duration-300">
            <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight self-start text-left mb-2">Exam Wellness Score</h3>
            
            <div 
              data-testid="wellness-score-gauge"
              role="img"
              aria-label={`Wellness score: ${wellnessScore} out of 100`}
              className="relative w-48 h-48 flex items-center justify-center my-6"
            >
              <svg className="w-full h-full transform -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#F1F5F9" strokeWidth="10" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="42" 
                  fill="none" 
                  stroke={wellnessScore > 75 ? '#10B981' : wellnessScore > 50 ? '#F59E0B' : '#EF4444'} 
                  strokeWidth="10" 
                  strokeLinecap="round"
                  strokeDasharray="264" 
                  strokeDashoffset={264 - (264 * wellnessScore) / 100} 
                  className="transition-all duration-1500 ease-out" 
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-6xl font-black text-slate-900 tracking-tighter">{wellnessScore}</span>
                <span className="text-slate-400 font-semibold text-xs mt-1 uppercase tracking-wider">out of 100</span>
              </div>
            </div>

            <div className="w-full flex justify-center gap-4 my-4">
              {/* Burnout Trajectory Badge */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center gap-1.5 shadow-sm min-w-[120px]">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Trajectory</span>
                {trajectory === 'improving' && <span className="text-sm font-bold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">📈 Improving</span>}
                {trajectory === 'watch-out' && <span className="text-sm font-bold bg-red-100 text-red-700 px-3 py-1 rounded-full">📉 Watch Out</span>}
                {trajectory === 'stable' && <span className="text-sm font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">➡️ Stable</span>}
              </div>

              {/* Streak Counter Badge */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col items-center gap-1 shadow-sm min-w-[120px]">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Streak</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-2xl drop-shadow-sm">🔥</span>
                  <span className="text-xl font-black text-amber-600">
                    {streak} <span className="text-base font-bold text-amber-500">day{streak !== 1 ? 's' : ''}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 mt-2 bg-slate-50 p-4 rounded-xl w-full border border-slate-100">
              <p className="text-slate-900 font-bold text-lg">
                {wellnessScore > 75 ? "Excellent Balance" : wellnessScore > 50 ? "Moderate Stress Load" : "Burnout Risk Alert"}
              </p>
              <p className="text-slate-500 text-sm font-medium">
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
