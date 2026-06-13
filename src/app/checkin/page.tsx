"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { getUserProfile, saveCheckin, getDaysRemaining } from "@/lib/storage";

const MOODS = [
  { emoji: "Great", label: "Great", value: 5, char: "😀" },
  { emoji: "Good", label: "Good", value: 4, char: "🙂" },
  { emoji: "Okay", label: "Okay", value: 3, char: "😐" },
  { emoji: "Low", label: "Low", value: 2, char: "😔" },
  { emoji: "Stressed", label: "Stressed", value: 1, char: "😞" },
];

interface MoodSelectorProps {
  value: number | null;
  onChange: (v: number) => void;
}

const MoodSelector = React.memo(function MoodSelector({ value, onChange }: MoodSelectorProps) {
  return (
    <div className="flex justify-between items-center gap-2">
      {MOODS.map((m) => (
        <button
          key={m.value}
          type="button"
          data-testid={`mood-selector-${m.value}`}
          aria-label={`Mood: ${m.label}`}
          onClick={() => onChange(m.value)}
          className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/30 ${moodSelectorStyle(value, m.value)}`}
        >
          <span className="text-4xl transform transition-transform group-hover:scale-110">{m.char}</span>
          <span className="text-xs font-medium">{m.label}</span>
        </button>
      ))}
    </div>
  );
});

function moodSelectorStyle(value: number | null, moodVal: number) {
  return value === moodVal 
    ? "bg-primary/10 border border-primary/40 shadow-sm text-primary scale-110" 
    : "bg-white hover:bg-slate-50 border border-slate-100 text-slate-500 hover:text-slate-700 hover:border-slate-200";
}

export default function DailyCheckin() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState<number | null>(null);
  const [stress, setStress] = useState<number>(5);
  const [draftJournal, setDraftJournal] = useState("");
  const [journal, setJournal] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const debouncedJournalRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const userProfile = getUserProfile();
    if (!userProfile) {
      router.push("/onboarding");
    } else {
      setProfile(userProfile);
    }
  }, [router]);

  const handleMoodChange = useCallback((value: number) => {
    setMood(value);
  }, []);

  const handleStressChange = useCallback((value: number) => {
    setStress(value);
  }, []);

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
    <div className="min-h-screen flex items-center justify-center p-6 bg-background text-foreground relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none" />

      <div className="w-full max-w-lg z-10">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl shadow-slate-200/50 min-h-[500px] flex flex-col relative overflow-hidden transition-all duration-300">
          
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 flex flex-col justify-center">
                <div className="text-center space-y-2 mb-10">
                  <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Daily Check-in</h1>
                  <p className="text-slate-500 font-medium">Take 2 minutes for yourself.</p>
                </div>

                <div className="space-y-10">
                  <div>
                    <label className="block text-center font-semibold text-slate-700 mb-4">How are you feeling?</label>
                    <MoodSelector value={mood} onChange={handleMoodChange} />
                  </div>

                  <div className="pt-8 border-t border-slate-100">
                    <label className="block text-center font-semibold text-slate-700 mb-6">Current Stress Level</label>
                    <div className="flex flex-col items-center gap-4">
                      <input
                        type="range"
                        data-testid="stress-slider"
                        aria-label="Stress level from 1 to 10"
                        aria-valuemin={1}
                        aria-valuemax={10}
                        aria-valuenow={stress}
                        aria-describedby="stress-hint"
                        min="1"
                        max="10"
                        value={stress}
                        onChange={(e) => handleStressChange(parseInt(e.target.value))}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 bg-slate-200"
                        style={{
                          background: `linear-gradient(to right, 
                            ${stress > 7 ? '#EF4444' : stress > 4 ? '#F59E0B' : '#10B981'} ${stress * 10}%, 
                            #E2E8F0 ${stress * 10}%)`
                        }}
                      />
                      <span id="stress-hint" className="sr-only">
                        1 is very calm, 10 is extremely stressed
                      </span>
                      <span className={`text-4xl font-extrabold tracking-tight ${stress > 7 ? 'text-destructive' : stress > 4 ? 'text-amber-500' : 'text-accent'}`}>
                        {stress}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-12 flex justify-center">
                  <Button 
                    onClick={() => setStep(2)} 
                    disabled={!mood}
                    className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white px-12 py-6 rounded-full text-lg shadow-md shadow-primary/20 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all hover:-translate-y-0.5"
                  >
                    Continue
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, y: -20 }} className="flex-1 flex flex-col h-full">
                <div className="mb-6">
                  <button onClick={() => setStep(1)} className="text-sm text-slate-500 hover:text-slate-900 font-medium flex items-center gap-1 mb-4 focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-full px-3 py-1 -ml-3 transition-colors">
                    ← Back
                  </button>
                  <h2 className="text-2xl font-extrabold text-slate-900">AI Journal</h2>
                  <p className="text-slate-500 text-sm mt-1">What's on your mind? (English or Hinglish)</p>
                </div>

                <div className="flex-1 mb-6 flex flex-col">
                  <textarea
                    autoFocus
                    data-testid="journal-textarea"
                    aria-label="Daily journal entry"
                    aria-describedby="journal-hint"
                    value={draftJournal}
                    onChange={(e) => {
                      setDraftJournal(e.target.value);
                      clearTimeout(debouncedJournalRef.current);
                      debouncedJournalRef.current = setTimeout(() => {
                        setJournal(e.target.value);
                      }, 300);
                    }}
                    placeholder="e.g., Aaj mock test me marks nahi aaye, I am feeling scared about the exam..."
                    className="flex-1 w-full bg-slate-50 border border-slate-200 rounded-2xl p-5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none min-h-[160px] placeholder:text-slate-400"
                  />
                  <span id="journal-hint" className="sr-only">
                    Write about your day in English or Hinglish. Your entry will be analyzed by AI.
                  </span>

                  {/* Trigger Pills */}
                  <div className="flex flex-wrap gap-2 mt-4">
                    <p className="text-xs font-semibold text-slate-400 w-full uppercase tracking-wider mb-1">
                      Tap to add to journal:
                    </p>
                    {[
                      'Mock test results',
                      'Family pressure', 
                      'Syllabus overload',
                      'Sleep issues',
                      'Comparison with peers',
                      'Revision backlogs'
                    ].map((trigger) => (
                      <button
                        key={trigger}
                        type="button"
                        data-testid={`trigger-pill-${trigger.toLowerCase().replace(/\s/g,'-')}`}
                        aria-label={`Add "${trigger}" to journal`}
                        onClick={() => {
                          const newText = draftJournal ? `${draftJournal}, ${trigger}` : trigger;
                          setDraftJournal(newText);
                          setJournal(newText);
                        }}
                        className="text-xs px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/20 shadow-sm"
                      >
                        {trigger}
                      </button>
                    ))}
                  </div>
                </div>

                <div aria-live="polite" aria-atomic="true">
                  <Button 
                    data-testid="analyze-btn"
                    aria-label="Analyze my journal entry with AI"
                    onClick={handleAnalyze}
                    disabled={draftJournal.length < 5 || isAnalyzing}
                    className="w-full bg-accent hover:bg-accent/90 text-white py-6 rounded-full text-lg font-medium relative overflow-hidden shadow-md shadow-accent/20 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 transition-all hover:-translate-y-0.5"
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
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
