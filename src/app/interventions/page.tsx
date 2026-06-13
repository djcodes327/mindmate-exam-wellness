"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

type Tab = "breathing" | "grounding" | "pomodoro";
type BreathingState = "idle" | "inhale" | "hold-in" | "exhale" | "hold-out";

const GROUNDING_STEPS = [
  {
    step: 5,
    title: "5 Things You Can See",
    description: "Look around you. Identify 5 objects in your immediate environment (e.g., a book, a laptop, a coffee mug, a window, a pen).",
    emoji: "👁️",
    color: "from-blue-50 to-blue-100/50 border-blue-200 text-blue-900",
    sense: "see",
  },
  {
    step: 4,
    title: "4 Things You Can Feel",
    description: "Bring awareness to your physical body. Name 4 sensations (e.g., the texture of your desk, your feet resting on the ground, your shirt on your shoulders, the breeze from the fan).",
    emoji: "🖐️",
    color: "from-purple-50 to-purple-100/50 border-purple-200 text-purple-900",
    sense: "feel",
  },
  {
    step: 3,
    title: "3 Things You Can Hear",
    description: "Close your eyes and listen. Name 3 sounds you can hear in your room or outside (e.g., fan hum, keyboard clicks, distant birds).",
    emoji: "👂",
    color: "from-indigo-50 to-indigo-100/50 border-indigo-200 text-indigo-900",
    sense: "hear",
  },
  {
    step: 2,
    title: "2 Things You Can Smell",
    description: "Take a deep sniff. Identify 2 aromas in your workspace (e.g., book pages, coffee aroma, scent of soap, fresh air).",
    emoji: "👃",
    color: "from-amber-50 to-amber-100/50 border-amber-200 text-amber-900",
    sense: "smell",
  },
  {
    step: 1,
    title: "1 Thing You Can Taste",
    description: "Focus on your mouth. Name 1 taste (e.g., remaining taste of mint, a sip of water, or simply the neutral state of your tongue).",
    emoji: "👅",
    color: "from-emerald-50 to-emerald-100/50 border-emerald-200 text-emerald-900",
    sense: "taste",
  },
];

interface BreathingCircleProps {
  phase: string;
  ringVariants: any;
}

const BreathingCircle = React.memo(function BreathingCircle({ phase, ringVariants }: BreathingCircleProps) {
  return (
    <div 
      className="relative w-64 h-64 flex items-center justify-center my-6" 
      data-testid="breathing-circle"
      role="img"
      aria-label={`Animated breathing circle, currently in ${phase} phase`}
    >
      {/* Outer glowing pulsing border */}
      <div className="absolute inset-0 border-2 border-slate-100 rounded-full animate-[pulse_3s_ease-in-out_infinite] pointer-events-none" />
      
      {/* Inner dynamic breathing core */}
      <motion.div
        animate={phase}
        variants={ringVariants}
        className="w-40 h-40 rounded-full flex flex-col items-center justify-center shadow-lg border border-white/20 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        <span className={`text-lg font-extrabold uppercase tracking-wider ${phase === 'idle' ? 'text-primary' : 'text-white'}`}>
          {phase === "idle" && "Ready"}
          {phase === "inhale" && "Inhale"}
          {phase === "hold-in" && "Hold"}
          {phase === "exhale" && "Exhale"}
          {phase === "hold-out" && "Hold"}
        </span>
      </motion.div>
    </div>
  );
});

interface GroundingStepProps {
  stepNum: number;
  title: string;
  description: string;
  emoji: string;
  color: string;
  sense: string;
}

const GroundingStep = React.memo(function GroundingStep({ stepNum, title, description, emoji, color, sense }: GroundingStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      data-testid={`grounding-step-${stepNum}`}
      aria-label={`Grounding step ${stepNum}: name ${stepNum} things you can ${sense}`}
      className={`bg-gradient-to-br ${color} border p-8 rounded-3xl flex-1 flex flex-col justify-center items-center text-center space-y-5 shadow-sm`}
    >
      <span className="text-6xl drop-shadow-sm">{emoji}</span>
      <h4 className="text-3xl font-extrabold tracking-tight opacity-90">{title}</h4>
      <p className="text-sm leading-relaxed max-w-md font-medium opacity-80">
        {description}
      </p>
    </motion.div>
  );
});

export default function Interventions() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("breathing");
  
  // Breathing States
  const [bState, setBState] = useState<BreathingState>("idle");
  const [secondsLeft, setSecondsLeft] = useState(120); // 2 minutes
  const [cycleTime, setCycleTime] = useState(4); // 4 seconds per state
  
  // Grounding States
  const [groundingStep, setGroundingStep] = useState(0);

  // Pomodoro Focus Timer State
  const [pomodoroSeconds, setPomodoroSeconds] = useState(1500);
  const [pomodoroActive, setPomodoroActive] = useState(false);

  useEffect(() => {
    if (!pomodoroActive) return;
    if (pomodoroSeconds === 0) {
      setPomodoroActive(false);
      return;
    }
    const timer = setInterval(() => {
      setPomodoroSeconds((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [pomodoroActive, pomodoroSeconds]);

  // Breathing Cycle Logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    let timer: NodeJS.Timeout | null = null;

    if (bState !== "idle") {
      // Countdown Timer for exercise
      interval = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            setBState("idle");
            return 120;
          }
          return s - 1;
        });
      }, 1000);

      // Loop for box breathing stages: Inhale (4s) -> Hold (4s) -> Exhale (4s) -> Hold (4s)
      const runCycle = () => {
        setBState((current) => {
          if (current === "inhale") {
            setCycleTime(4);
            return "hold-in";
          } else if (current === "hold-in") {
            setCycleTime(4);
            return "exhale";
          } else if (current === "exhale") {
            setCycleTime(4);
            return "hold-out";
          } else {
            setCycleTime(4);
            return "inhale";
          }
        });
      };

      timer = setInterval(runCycle, 4000);
    } else {
      setSecondsLeft(120);
    }

    return () => {
      if (interval) clearInterval(interval);
      if (timer) clearInterval(timer);
    };
  }, [bState]);

  const startBreathing = () => {
    setBState("inhale");
    setSecondsLeft(120);
    setCycleTime(4);
  };

  const stopBreathing = () => {
    setBState("idle");
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // Breathing Ring variants
  const ringVariants = useMemo(() => ({
    idle: { scale: 1, backgroundColor: "rgba(79, 70, 229, 0.1)" }, // Very light primary
    inhale: { 
      scale: 1.5, 
      backgroundColor: "rgba(16, 185, 129, 0.9)", // Emerald
      transition: { duration: 4, ease: "easeInOut" as const }
    },
    "hold-in": { 
      scale: 1.5, 
      backgroundColor: "rgba(59, 130, 246, 0.9)", // Blue
      transition: { duration: 4 }
    },
    exhale: { 
      scale: 1.0, 
      backgroundColor: "rgba(79, 70, 229, 0.9)", // Indigo
      transition: { duration: 4, ease: "easeInOut" as const }
    },
    "hold-out": { 
      scale: 1.0, 
      backgroundColor: "rgba(14, 165, 233, 0.8)", // Sky
      transition: { duration: 4 }
    }
  }), []);

  return (
    <div className="min-h-screen bg-background text-foreground p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/5 blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto space-y-8 z-10 relative">
        {/* Header */}
        <header className="text-center space-y-2 pb-4">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Wellness Toolkit
          </h1>
          <p className="text-slate-500 font-medium max-w-lg mx-auto">
            Take a 2-minute mindful reset to lower anxiety, release study tension, and clear your thoughts.
          </p>
        </header>

        {/* Tab selection */}
        <div className="flex justify-center">
          <div className="bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60 flex gap-1 shadow-sm backdrop-blur-sm">
            <button
              onClick={() => { setActiveTab("breathing"); stopBreathing(); }}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${activeTab === "breathing" ? "bg-white text-primary shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"}`}
            >
              🧘 Box Breathing
            </button>
            <button
              onClick={() => { setActiveTab("grounding"); setGroundingStep(0); }}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${activeTab === "grounding" ? "bg-white text-primary shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"}`}
            >
              🖐️ 5-4-3-2-1 Grounding
            </button>
            <button
              onClick={() => { setActiveTab("pomodoro"); stopBreathing(); }}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${activeTab === "pomodoro" ? "bg-white text-primary shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"}`}
            >
              ⏱️ Pomodoro Focus
            </button>
          </div>
        </div>

        {/* Toolkit Workspace */}
        <div className="bg-white border border-slate-200 rounded-3xl p-10 shadow-xl shadow-slate-200/50 min-h-[460px] flex flex-col justify-center items-center transition-all duration-300">
          
          <AnimatePresence mode="wait">
            
            {/* Box Breathing Content */}
            {activeTab === "breathing" && (
              <motion.div
                key="breathing"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="w-full flex flex-col items-center justify-between min-h-[350px]"
              >
                <div className="text-center space-y-2 mb-6">
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Resonant Box Breathing</h3>
                  <p className="text-slate-500 text-sm font-medium max-w-sm">
                    Inhale (4s) → Hold (4s) → Exhale (4s) → Hold (4s). Used by navy seals to reset focus.
                  </p>
                </div>

                <BreathingCircle phase={bState} ringVariants={ringVariants} />

                <div className="w-full max-w-xs flex flex-col items-center gap-4 mt-6">
                  {bState !== "idle" && (
                    <div className="text-center space-y-1">
                      <span className="text-3xl font-black text-accent font-mono tracking-tighter drop-shadow-sm">
                        {formatTime(secondsLeft)}
                      </span>
                      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Remaining session time</p>
                    </div>
                  )}

                  {bState === "idle" ? (
                    <Button
                      data-testid="start-breathing-btn"
                      aria-label="Start 4-second box breathing exercise"
                      onClick={startBreathing}
                      className="w-full bg-primary hover:bg-primary/90 text-white rounded-full py-6 text-md font-bold shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    >
                      Start 2-Min Session
                    </Button>
                  ) : (
                    <Button
                      aria-label="Stop box breathing exercise"
                      onClick={stopBreathing}
                      variant="outline"
                      className="w-full bg-red-50 border border-red-200 text-red-600 hover:text-red-700 hover:bg-red-100 rounded-full py-6 text-md font-bold focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                    >
                      End Exercise
                    </Button>
                  )}
                </div>
              </motion.div>
            )}

            {/* Grounding Content */}
            {activeTab === "grounding" && (
              <motion.div
                key="grounding"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="w-full max-w-lg flex flex-col justify-between min-h-[350px]"
              >
                {groundingStep === 0 ? (
                  <div className="text-center space-y-6 flex-1 flex flex-col justify-center items-center">
                    <span className="text-6xl drop-shadow-sm">🖐️</span>
                    <div className="space-y-2">
                      <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">5-4-3-2-1 Grounding</h3>
                      <p className="text-slate-500 font-medium text-base max-w-sm mx-auto leading-relaxed">
                        This sensory awareness exercise helps ground your mind back into the present moment and pull you out of anxiety cycles.
                      </p>
                    </div>
                    <Button
                      onClick={() => setGroundingStep(1)}
                      className="bg-primary hover:bg-primary/90 text-white rounded-full px-12 py-6 text-lg font-bold shadow-lg shadow-primary/20 transition-all hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 mt-4"
                    >
                      Begin Grounding
                    </Button>
                  </div>
                ) : groundingStep <= 5 ? (
                  <div className="flex-1 flex flex-col justify-between h-full">
                    {/* Progress tracking */}
                    <div className="flex justify-between items-center text-xs text-slate-400 mb-6 font-bold uppercase tracking-wider">
                      <span>Step {groundingStep} of 5</span>
                      <span>{6 - groundingStep} senses remaining</span>
                    </div>

                    <GroundingStep 
                      stepNum={GROUNDING_STEPS[groundingStep - 1].step}
                      title={GROUNDING_STEPS[groundingStep - 1].title}
                      description={GROUNDING_STEPS[groundingStep - 1].description}
                      emoji={GROUNDING_STEPS[groundingStep - 1].emoji}
                      color={GROUNDING_STEPS[groundingStep - 1].color}
                      sense={GROUNDING_STEPS[groundingStep - 1].sense}
                    />

                    <div className="flex justify-between items-center gap-4 mt-8">
                      <Button
                        variant="outline"
                        onClick={() => setGroundingStep((s) => s - 1)}
                        className="bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-full px-6 font-semibold"
                      >
                        Back
                      </Button>
                      <Button
                        onClick={() => setGroundingStep((s) => s + 1)}
                        className="bg-primary hover:bg-primary/90 text-white rounded-full px-8 shadow-md shadow-primary/20 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 font-bold"
                      >
                        {groundingStep === 5 ? "Finish" : "Next Sense"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center space-y-6 flex-1 flex flex-col justify-center items-center"
                  >
                    <span className="text-6xl drop-shadow-sm">✨</span>
                    <div className="space-y-2">
                      <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">You are grounded.</h3>
                      <p className="text-slate-500 text-base font-medium max-w-md mx-auto leading-relaxed">
                        Your heart rate and cortisol levels have dropped. Bring this calm, focused energy back with you to your desk. You can do this!
                      </p>
                    </div>
                    <div className="flex gap-4 mt-4">
                      <Button
                        variant="outline"
                        onClick={() => setGroundingStep(0)}
                        className="bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-full font-semibold focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 shadow-sm"
                      >
                        Repeat Grounding
                      </Button>
                      <Button
                        onClick={() => router.push("/dashboard")}
                        className="bg-accent hover:bg-accent/90 text-white rounded-full shadow-md shadow-accent/20 font-bold focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                      >
                        Return to Dashboard
                      </Button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Pomodoro Focus Timer — Task 4D */}
            {activeTab === "pomodoro" && (
              <motion.div
                key="pomodoro"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="w-full flex flex-col items-center justify-between min-h-[350px]"
              >
                <div className="text-center space-y-2 mb-8">
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Pomodoro Focus Timer</h3>
                  <p className="text-slate-500 text-sm font-medium max-w-sm">
                    25 minutes of deep focus, then a well-earned break.
                  </p>
                </div>

                {/* Circular progress ring — pure CSS/SVG */}
                <div className="flex flex-col items-center gap-8" data-testid="pomodoro-timer">
                  <div className="relative w-48 h-48">
                    <svg className="w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="#F1F5F9" strokeWidth="6"/>
                      <circle 
                        cx="50" cy="50" r="45" fill="none"
                        stroke="#4F46E5" strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray="282.7"
                        strokeDashoffset={282.7 * (1 - pomodoroSeconds / 1500)}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span 
                        className={`text-4xl font-mono font-black tracking-tighter ${pomodoroActive ? 'text-primary' : 'text-slate-900'}`}
                        aria-live="polite"
                        aria-label={`${Math.floor(pomodoroSeconds/60)} minutes ${pomodoroSeconds%60} seconds remaining`}
                      >
                        {String(Math.floor(pomodoroSeconds / 60)).padStart(2,'0')}:
                        {String(pomodoroSeconds % 60).padStart(2,'0')}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                        {pomodoroActive ? 'Focus time' : 'Ready'}
                      </span>
                    </div>
                  </div>

                  {pomodoroSeconds === 0 ? (
                    <div 
                      role="alert"
                      className="text-center p-5 rounded-2xl bg-emerald-50 border border-emerald-200 shadow-sm"
                    >
                      <p className="text-emerald-700 font-bold text-base flex items-center justify-center gap-2">
                        <span>🎉</span> Great work! Take a 5-minute break.
                      </p>
                    </div>
                  ) : (
                    <button
                      data-testid="pomodoro-toggle-btn"
                      aria-label={pomodoroActive ? 'Pause Pomodoro timer' : 'Start 25-minute focus timer'}
                      onClick={() => setPomodoroActive(prev => !prev)}
                      className={`px-10 py-3.5 rounded-full text-base font-bold shadow-md transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${pomodoroActive ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 shadow-amber-200/50' : 'bg-primary text-white hover:bg-primary/90 shadow-primary/20'}`}
                    >
                      {pomodoroActive ? 'Pause' : 'Start Focus'}
                    </button>
                  )}
                </div>
              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>
    </div>
  );
}
