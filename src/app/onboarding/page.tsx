"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { saveUserProfile } from "@/lib/storage";

// Types for the onboarding flow
type OnboardingData = {
  name: string;
  examType: string;
  examDate: string;
  studyHours: number;
};

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    name: "",
    examType: "",
    examDate: "",
    studyHours: 6,
  });

  const nextStep = () => setStep((s) => Math.min(s + 1, 4));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleFinish = async () => {
    saveUserProfile(data);
    console.log("Saving user data:", data);
    router.push("/dashboard"); // Or redirect to daily check-in
  };

  const isNextDisabled = () => {
    if (step === 1 && !data.name.trim()) return true;
    if (step === 2 && !data.examType.trim()) return true;
    if (step === 3 && !data.examDate) return true;
    return false;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-900 text-slate-50">
      {/* Dynamic Background gradient based on step */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 to-slate-900 pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Progress bar */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-violet-500" : "bg-slate-700"}`} />
          ))}
        </div>

        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl relative overflow-hidden min-h-[400px] flex flex-col">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1">
                <h2 className="text-3xl font-bold mb-2">Welcome!</h2>
                <p className="text-slate-400 mb-8">Let's set up your safe space. What should ExamSaathi call you?</p>
                <input
                  type="text"
                  autoFocus
                  data-testid="name-input"
                  placeholder="Your first name"
                  value={data.name}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-4 text-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950 transition-all placeholder:text-slate-600"
                />
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1">
                <h2 className="text-3xl font-bold mb-2">Hey {data.name},</h2>
                <p className="text-slate-400 mb-8">Which exam are you currently preparing for?</p>
                <div className="grid grid-cols-2 gap-3">
                  {["JEE", "NEET", "UPSC", "CAT", "GATE", "Board Exams"].map((exam) => {
                    const testId = `exam-picker-${exam === "Board Exams" ? "board" : exam.toLowerCase()}`;
                    return (
                      <button
                        key={exam}
                        data-testid={testId}
                        onClick={() => setData({ ...data, examType: exam })}
                        className={`py-3 px-4 rounded-xl border text-left font-medium transition-all focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950 ${data.examType === exam ? "bg-violet-600/20 border-violet-500 text-violet-300" : "bg-slate-900/50 border-slate-700 text-slate-300 hover:border-slate-500"}`}
                      >
                        {exam}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1">
                <h2 className="text-3xl font-bold mb-2">The Timeline</h2>
                <p className="text-slate-400 mb-8">When is your target exam date? We'll help manage your pace.</p>
                <input
                  type="date"
                  data-testid="date-input"
                  value={data.examDate}
                  onChange={(e) => setData({ ...data, examDate: e.target.value })}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-4 text-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950 transition-all text-slate-200"
                />
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1">
                <h2 className="text-3xl font-bold mb-2">Almost Done!</h2>
                <p className="text-slate-400 mb-8">Roughly how many hours are you trying to study each day?</p>
                <div className="flex flex-col items-center gap-6">
                  <span className="text-5xl font-bold text-violet-400">{data.studyHours}h</span>
                  <input
                    type="range"
                    data-testid="study-hours-slider"
                    min="1"
                    max="16"
                    value={data.studyHours}
                    onChange={(e) => setData({ ...data, studyHours: parseInt(e.target.value) })}
                    className="w-full accent-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950 rounded-lg"
                  />
                  <div className="flex justify-between w-full text-slate-500 text-sm">
                    <span>1h</span>
                    <span>8h</span>
                    <span>16h</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 pt-4 border-t border-slate-700/50 flex justify-between">
            {step > 1 ? (
              <Button variant="ghost" onClick={prevStep} className="text-slate-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950">Back</Button>
            ) : (
              <div /> // Placeholder for spacing
            )}
            
            {step < 4 ? (
              <Button data-testid="next-step-btn" onClick={nextStep} disabled={isNextDisabled()} className="bg-violet-600 hover:bg-violet-500 text-white px-8 rounded-full focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950">
                Next
              </Button>
            ) : (
              <Button data-testid="next-step-btn" onClick={handleFinish} className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 rounded-full focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950">
                Complete Setup
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
