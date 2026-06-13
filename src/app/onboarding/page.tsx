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
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-background text-foreground">
      {/* Dynamic Background gradient based on step */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Progress bar */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= step ? "bg-primary" : "bg-slate-200"}`} />
          ))}
        </div>

        <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-3xl p-8 shadow-xl shadow-slate-200/50 relative overflow-hidden min-h-[400px] flex flex-col">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1">
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Welcome!</h2>
                <p className="text-slate-500 mb-8 leading-relaxed">Let's set up your safe space. What should ExamSaathi call you?</p>
                <input
                  type="text"
                  autoFocus
                  data-testid="name-input"
                  placeholder="Your first name"
                  value={data.name}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-slate-400 text-slate-900"
                />
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1">
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Hey {data.name},</h2>
                <p className="text-slate-500 mb-8 leading-relaxed">Which exam are you currently preparing for?</p>
                <div className="grid grid-cols-2 gap-3">
                  {["JEE", "NEET", "UPSC", "CAT", "GATE", "Board Exams"].map((exam) => {
                    const testId = `exam-picker-${exam === "Board Exams" ? "board" : exam.toLowerCase()}`;
                    return (
                      <button
                        key={exam}
                        data-testid={testId}
                        onClick={() => setData({ ...data, examType: exam })}
                        className={`py-3 px-4 rounded-2xl border text-left font-medium transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 ${data.examType === exam ? "bg-primary/10 border-primary text-primary" : "bg-white border-slate-200 text-slate-600 hover:border-primary/40 hover:bg-slate-50"}`}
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
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2">The Timeline</h2>
                <p className="text-slate-500 mb-8 leading-relaxed">When is your target exam date? We'll help manage your pace.</p>
                <input
                  type="date"
                  data-testid="date-input"
                  value={data.examDate}
                  onChange={(e) => setData({ ...data, examDate: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-900"
                />
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1">
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Almost Done!</h2>
                <p className="text-slate-500 mb-8 leading-relaxed">Roughly how many hours are you trying to study each day?</p>
                <div className="flex flex-col items-center gap-6">
                  <span className="text-6xl font-bold text-primary tracking-tight">{data.studyHours}h</span>
                  <input
                    type="range"
                    data-testid="study-hours-slider"
                    min="1"
                    max="16"
                    value={data.studyHours}
                    onChange={(e) => setData({ ...data, studyHours: parseInt(e.target.value) })}
                    className="w-full accent-primary focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between w-full text-slate-400 text-sm font-medium">
                    <span>1h</span>
                    <span>8h</span>
                    <span>16h</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center">
            {step > 1 ? (
              <Button variant="ghost" onClick={prevStep} className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-full px-6 transition-colors">Back</Button>
            ) : (
              <div /> // Placeholder for spacing
            )}
            
            {step < 4 ? (
              <Button data-testid="next-step-btn" onClick={nextStep} disabled={isNextDisabled()} className="bg-primary hover:bg-primary/90 text-white px-8 py-5 rounded-full shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5">
                Continue
              </Button>
            ) : (
              <Button data-testid="next-step-btn" onClick={handleFinish} className="bg-accent hover:bg-accent/90 text-white px-8 py-5 rounded-full shadow-md shadow-accent/20 transition-all hover:-translate-y-0.5">
                Complete Setup
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
