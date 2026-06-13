"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { getUserProfile, saveCheckin, getDaysRemaining } from "@/lib/storage";

const MOODS = [
  { emoji: "😀", label: "Great", value: 5 },
  { emoji: "🙂", label: "Good", value: 4 },
  { emoji: "😐", label: "Okay", value: 3 },
  { emoji: "😔", label: "Low", value: 2 },
  { emoji: "😞", label: "Stressed", value: 1 },
];

export default function DailyCheckin() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState<number | null>(null);
  const [stress, setStress] = useState<number>(5);
  const [journal, setJournal] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    const userProfile = getUserProfile();
    if (!userProfile) {
      router.push("/onboarding");
    } else {
      setProfile(userProfile);
    }
  }, [router]);

  const handleAnalyze = async () => {
    if (!profile) return;
    setIsAnalyzing(true);
    try {
      const days = getDaysRemaining(profile.examDate);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examType: profile.examType,
          daysRemaining: days,
          moodRating: mood,
          stressRating: stress,
          journalText: journal
        })
      });
      const data = await res.json();
      if (data.success) {
        saveCheckin({
          moodRating: mood!,
          stressRating: stress,
          journalText: journal,
          analysis: data.analysis
        });
        router.push("/dashboard");
      } else {
        alert("Failed to analyze. Please try again.");
      }
    } catch (error) {
      console.error(error);
      alert("Error connecting to ExamSaathi AI.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-900 text-slate-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-slate-900 pointer-events-none" />

      <div className="w-full max-w-lg z-10">
        <div className="bg-slate-800/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl min-h-[500px] flex flex-col relative overflow-hidden">
          
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 flex flex-col justify-center">
                <div className="text-center space-y-2 mb-10">
                  <h2 className="text-3xl font-bold">Daily Check-in</h2>
                  <p className="text-slate-400">Take 2 minutes for yourself.</p>
                </div>

                <div className="space-y-8">
                  <div>
                    <label className="block text-center font-medium text-slate-300 mb-4">How are you feeling?</label>
                    <div className="flex justify-between items-center gap-2">
                      {MOODS.map((m) => (
                        <button
                          key={m.value}
                          onClick={() => setMood(m.value)}
                          className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${mood === m.value ? "bg-violet-600/30 border border-violet-500 scale-110" : "hover:bg-slate-700/50 opacity-70 hover:opacity-100 border border-transparent"}`}
                        >
                          <span className="text-4xl">{m.emoji}</span>
                          <span className="text-xs text-slate-400">{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-700/50">
                    <label className="block text-center font-medium text-slate-300 mb-6">Current Stress Level (1-10)</label>
                    <div className="flex flex-col items-center gap-4">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={stress}
                        onChange={(e) => setStress(parseInt(e.target.value))}
                        className={`w-full h-2 rounded-lg appearance-none cursor-pointer transition-colors ${stress > 7 ? 'bg-red-500' : stress > 4 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{
                          background: `linear-gradient(to right, 
                            ${stress > 7 ? '#ef4444' : stress > 4 ? '#f59e0b' : '#10b981'} ${stress * 10}%, 
                            #334155 ${stress * 10}%)`
                        }}
                      />
                      <span className={`text-3xl font-bold ${stress > 7 ? 'text-red-400' : stress > 4 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {stress}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-12 flex justify-center">
                  <Button 
                    onClick={() => setStep(2)} 
                    disabled={!mood}
                    className="w-full sm:w-auto bg-violet-600 hover:bg-violet-500 text-white px-12 py-6 rounded-full text-lg"
                  >
                    Continue
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, y: -20 }} className="flex-1 flex flex-col h-full">
                <div className="mb-6">
                  <button onClick={() => setStep(1)} className="text-sm text-slate-400 hover:text-white flex items-center gap-1 mb-4">
                    ← Back
                  </button>
                  <h2 className="text-2xl font-bold">AI Journal</h2>
                  <p className="text-slate-400 text-sm mt-1">What's on your mind? (English or Hinglish)</p>
                </div>

                <div className="flex-1 mb-6 flex flex-col">
                  <textarea
                    autoFocus
                    value={journal}
                    onChange={(e) => setJournal(e.target.value)}
                    placeholder="e.g., Aaj mock test me marks nahi aaye, I am feeling scared about the exam..."
                    className="flex-1 w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none min-h-[200px]"
                  />
                </div>

                <Button 
                  onClick={handleAnalyze}
                  disabled={journal.length < 5 || isAnalyzing}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-6 rounded-full text-lg relative overflow-hidden"
                >
                  {isAnalyzing ? (
                    <motion.div 
                      animate={{ opacity: [0.5, 1, 0.5] }} 
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="flex items-center gap-2"
                    >
                      <span>✨ ExamSaathi is analyzing...</span>
                    </motion.div>
                  ) : (
                    "Analyze & Submit"
                  )}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
