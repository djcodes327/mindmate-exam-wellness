"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

type Tab = "breathing" | "grounding";
type BreathingState = "idle" | "inhale" | "hold-in" | "exhale" | "hold-out";

const GROUNDING_STEPS = [
  {
    step: 5,
    title: "5 Things You Can See",
    description: "Look around you. Identify 5 objects in your immediate environment (e.g., a book, a laptop, a coffee mug, a window, a pen).",
    emoji: "👁️",
    color: "from-blue-500/20 to-blue-600/5",
  },
  {
    step: 4,
    title: "4 Things You Can Feel",
    description: "Bring awareness to your physical body. Name 4 sensations (e.g., the texture of your desk, your feet resting on the ground, your shirt on your shoulders, the breeze from the fan).",
    emoji: "🖐️",
    color: "from-purple-500/20 to-purple-600/5",
  },
  {
    step: 3,
    title: "3 Things You Can Hear",
    description: "Close your eyes and listen. Name 3 sounds you can hear in your room or outside (e.g., fan hum, keyboard clicks, distant birds).",
    emoji: "👂",
    color: "from-indigo-500/20 to-indigo-600/5",
  },
  {
    step: 2,
    title: "2 Things You Can Smell",
    description: "Take a deep sniff. Identify 2 aromas in your workspace (e.g., book pages, coffee aroma, scent of soap, fresh air).",
    emoji: "👃",
    color: "from-amber-500/20 to-amber-600/5",
  },
  {
    step: 1,
    title: "1 Thing You Can Taste",
    description: "Focus on your mouth. Name 1 taste (e.g., remaining taste of mint, a sip of water, or simply the neutral state of your tongue).",
    emoji: "👅",
    color: "from-emerald-500/20 to-emerald-600/5",
  },
];

export default function Interventions() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("breathing");
  
  // Breathing States
  const [bState, setBState] = useState<BreathingState>("idle");
  const [secondsLeft, setSecondsLeft] = useState(120); // 2 minutes
  const [cycleTime, setCycleTime] = useState(4); // 4 seconds per state
  
  // Grounding States
  const [groundingStep, setGroundingStep] = useState(0);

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
  const ringVariants = {
    idle: { scale: 1, backgroundColor: "rgba(139, 92, 246, 0.2)" },
    inhale: { 
      scale: 1.5, 
      backgroundColor: "rgba(16, 185, 129, 0.4)",
      transition: { duration: 4, ease: "easeInOut" as const }
    },
    "hold-in": { 
      scale: 1.5, 
      backgroundColor: "rgba(59, 130, 246, 0.4)",
      transition: { duration: 4 }
    },
    exhale: { 
      scale: 1.0, 
      backgroundColor: "rgba(139, 92, 246, 0.4)",
      transition: { duration: 4, ease: "easeInOut" as const }
    },
    "hold-out": { 
      scale: 1.0, 
      backgroundColor: "rgba(59, 130, 246, 0.2)",
      transition: { duration: 4 }
    }
  } as const;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-600/10 blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto space-y-8 z-10 relative">
        {/* Header */}
        <header className="text-center space-y-2 pb-4">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-emerald-400">
            Wellness Toolkit
          </h1>
          <p className="text-slate-400 max-w-lg mx-auto">
            Take a 2-minute mindful reset to lower anxiety, release study tension, and clear your thoughts.
          </p>
        </header>

        {/* Tab selection */}
        <div className="flex justify-center">
          <div className="bg-slate-800/80 p-1 rounded-2xl border border-slate-700/50 flex">
            <button
              onClick={() => { setActiveTab("breathing"); stopBreathing(); }}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === "breathing" ? "bg-violet-600 text-white shadow" : "text-slate-400 hover:text-white"}`}
            >
              🧘 Box Breathing
            </button>
            <button
              onClick={() => { setActiveTab("grounding"); setGroundingStep(0); }}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === "grounding" ? "bg-violet-600 text-white shadow" : "text-slate-400 hover:text-white"}`}
            >
              🖐️ 5-4-3-2-1 Grounding
            </button>
          </div>
        </div>

        {/* Toolkit Workspace */}
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-3xl p-8 backdrop-blur-md shadow-2xl min-h-[460px] flex flex-col justify-center items-center">
          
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
                <div className="text-center space-y-1 mb-6">
                  <h3 className="text-xl font-bold">Resonant Box Breathing</h3>
                  <p className="text-slate-400 text-xs max-w-sm">
                    Inhale (4s) → Hold (4s) → Exhale (4s) → Hold (4s). Used by navy seals to reset focus.
                  </p>
                </div>

                {/* Animated breathing circle */}
                <div className="relative w-64 h-64 flex items-center justify-center my-6">
                  {/* Outer glowing pulsing border */}
                  <div className="absolute inset-0 border border-slate-700/50 rounded-full animate-pulse pointer-events-none" />
                  
                  {/* Inner dynamic breathing core */}
                  <motion.div
                    animate={bState}
                    variants={ringVariants}
                    className="w-40 h-40 rounded-full flex flex-col items-center justify-center shadow-lg border border-white/10"
                  >
                    <span className="text-md font-bold text-white uppercase tracking-wider">
                      {bState === "idle" && "Ready"}
                      {bState === "inhale" && "Inhale"}
                      {bState === "hold-in" && "Hold"}
                      {bState === "exhale" && "Exhale"}
                      {bState === "hold-out" && "Hold"}
                    </span>
                  </motion.div>
                </div>

                <div className="w-full max-w-xs flex flex-col items-center gap-4 mt-4">
                  {bState !== "idle" && (
                    <div className="text-center space-y-1">
                      <span className="text-2xl font-bold text-emerald-400 font-mono">
                        {formatTime(secondsLeft)}
                      </span>
                      <p className="text-xs text-slate-500">Remaining session time</p>
                    </div>
                  )}

                  {bState === "idle" ? (
                    <Button
                      onClick={startBreathing}
                      className="w-full bg-violet-600 hover:bg-violet-500 text-white rounded-full py-6 text-md font-semibold transition-transform hover:scale-105"
                    >
                      Start 2-Min Session
                    </Button>
                  ) : (
                    <Button
                      onClick={stopBreathing}
                      variant="outline"
                      className="w-full border-red-500/50 text-red-400 hover:text-white hover:bg-red-900/40 rounded-full py-6 text-md font-semibold"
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
                    <span className="text-5xl">🖐️</span>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold">5-4-3-2-1 Grounding</h3>
                      <p className="text-slate-400 text-sm max-w-sm mx-auto">
                        This sensory awareness exercise helps ground your mind back into the present moment and pull you out of anxiety cycles.
                      </p>
                    </div>
                    <Button
                      onClick={() => setGroundingStep(1)}
                      className="bg-violet-600 hover:bg-violet-500 text-white rounded-full px-12 py-6 text-md transition-transform hover:scale-105"
                    >
                      Begin Grounding
                    </Button>
                  </div>
                ) : groundingStep <= 5 ? (
                  <div className="flex-1 flex flex-col justify-between h-full">
                    {/* Progress tracking */}
                    <div className="flex justify-between items-center text-xs text-slate-500 mb-6 font-medium">
                      <span>Step {groundingStep} of 5</span>
                      <span>{6 - groundingStep} senses remaining</span>
                    </div>

                    {/* Step Card */}
                    <motion.div
                      key={groundingStep}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className={`bg-gradient-to-br ${GROUNDING_STEPS[groundingStep - 1].color} border border-slate-700/30 p-6 rounded-2xl flex-1 flex flex-col justify-center items-center text-center space-y-4`}
                    >
                      <span className="text-5xl">{GROUNDING_STEPS[groundingStep - 1].emoji}</span>
                      <h4 className="text-2xl font-bold text-white">{GROUNDING_STEPS[groundingStep - 1].title}</h4>
                      <p className="text-slate-300 text-sm leading-relaxed max-w-md">
                        {GROUNDING_STEPS[groundingStep - 1].description}
                      </p>
                    </motion.div>

                    <div className="flex justify-between items-center gap-4 mt-8">
                      <Button
                        variant="ghost"
                        onClick={() => setGroundingStep((s) => s - 1)}
                        className="text-slate-400 hover:text-white"
                      >
                        Back
                      </Button>
                      <Button
                        onClick={() => setGroundingStep((s) => s + 1)}
                        className="bg-violet-600 hover:bg-violet-500 text-white rounded-full px-8"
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
                    <span className="text-5xl">✨</span>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold">You are grounded.</h3>
                      <p className="text-slate-400 text-sm max-w-md mx-auto">
                        Your heart rate and cortisol levels have dropped. Bring this calm, focused energy back with you to your desk. You can do this!
                      </p>
                    </div>
                    <div className="flex gap-4">
                      <Button
                        variant="outline"
                        onClick={() => setGroundingStep(0)}
                        className="border-slate-700 text-slate-300 hover:text-white rounded-full"
                      >
                        Repeat Grounding
                      </Button>
                      <Button
                        onClick={() => router.push("/dashboard")}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-full"
                      >
                        Return to Dashboard
                      </Button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>
    </div>
  );
}
