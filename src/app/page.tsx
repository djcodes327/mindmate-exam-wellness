import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import * as motionReact from "framer-motion/client";

export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden" role="main">
      {/* Subtle Dot Grid Background Overlay */}
      <div 
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.05) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />

      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/5 blur-[100px] pointer-events-none" />

      <motionReact.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-3xl w-full text-center space-y-10 z-10"
      >
        <div className="space-y-6">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl text-slate-900 leading-tight">
            Clear your mind.<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Conquer your exams.</span>
          </h1>
          <p className="text-xl text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed">
            Your 2-minute daily mental wellness companion. Built specifically for students facing JEE, NEET, and UPSC.
          </p>
        </div>

        <div className="space-y-8 pt-4">
          <div className="bg-white/60 backdrop-blur-xl border border-slate-200/60 p-6 rounded-3xl text-left shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300 max-w-xl mx-auto">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-2xl">🧠</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 text-lg">Understand your stress</h3>
                <p className="text-slate-500 text-sm mt-1 leading-relaxed">Generative AI uncovers hidden emotional patterns and burnout risks from your daily journaling.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/onboarding" className="w-full sm:w-auto">
              <Button 
                size="lg" 
                className="w-full sm:w-auto bg-primary text-white rounded-2xl px-10 py-7 text-lg shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              >
                Get Started
              </Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button 
                size="lg" 
                variant="outline" 
                className="w-full sm:w-auto border-slate-200 text-slate-600 bg-white/50 hover:bg-slate-50 rounded-2xl px-10 py-7 text-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all hover:-translate-y-0.5"
              >
                I already have an account
              </Button>
            </Link>
          </div>
        </div>
      </motionReact.div>
    </main>
  );
}
