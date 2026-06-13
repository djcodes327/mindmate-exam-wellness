import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import * as motionReact from "framer-motion/client";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-900 text-slate-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-600/20 blur-[100px] pointer-events-none" />

      <motionReact.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-2xl w-full text-center space-y-8 z-10"
      >
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl text-transparent bg-clip-text bg-gradient-to-br from-violet-400 to-emerald-400">
            ExamSaathi AI
          </h1>
          <p className="text-xl text-slate-400 font-medium max-w-lg mx-auto leading-relaxed">
            Your 2-minute daily mental wellness companion. Built specifically for students facing JEE, NEET, and UPSC.
          </p>
        </div>

        <div className="space-y-6 pt-4">
          <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 p-6 rounded-2xl text-left">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center shrink-0">
                <span className="text-xl">🧠</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-200">Understand your stress</h3>
                <p className="text-slate-400 text-sm mt-1">Generative AI uncovers hidden emotional patterns and burnout risks from your daily journaling.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/onboarding" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto bg-violet-600 hover:bg-violet-500 text-white rounded-full px-8 py-6 text-lg transition-transform hover:scale-105">
                Get Started
              </Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-slate-600 text-slate-300 hover:text-white hover:bg-slate-800 rounded-full px-8 py-6 text-lg">
                I already have an account
              </Button>
            </Link>
          </div>
        </div>
      </motionReact.div>
    </main>
  );
}
