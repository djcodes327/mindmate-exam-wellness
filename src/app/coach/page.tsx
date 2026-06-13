"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { getUserProfile, getCheckins, getDaysRemaining, UserProfile, CheckinLog } from "@/lib/storage";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const PRESETS = [
  { text: "Mock test markers low aaye, feeling low 😔", label: "Mock Test Stress" },
  { text: "Family keeps expecting a lot, cannot handle pressure 🏠", label: "Family Expectation" },
  { text: "I can't focus or concentrate for long study sessions ⏳", label: "Concentration Drop" },
  { text: "Everything feels too heavy, feeling burnt out 😴", label: "Burnout Relief" },
];

export default function WellnessCoach() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [latestCheckin, setLatestCheckin] = useState<CheckinLog | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const userProfile = getUserProfile();
    if (!userProfile) {
      router.push("/onboarding");
      return;
    }
    setProfile(userProfile);
    
    const logs = getCheckins();
    const latest = logs[0] || null;
    setLatestCheckin(latest);

    // Initial greeting message
    setMessages([
      {
        id: "greet-1",
        role: "assistant",
        content: `Namaste ${userProfile.name}! Main aapka ExamSaathi hoon. Main samajhta hoon ki ${userProfile.examType} ki preparation kitni demanding ho sakti hai. 

Aaj aap kaisa feel kar rahe ho? Agar koi tension hai, self-doubt hai ya bas study pressure ke baare me baat karni hai, toh bejijhak share karo. I am here to listen. ❤️`,
      },
    ]);
    setLoading(false);
  }, [router]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400">Opening Saathi chatroom...</p>
        </div>
      </div>
    );
  }

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isTyping) return;

    const userMsg: Message = {
      id: Math.random().toString(36).substring(2, 9),
      role: "user",
      content: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const assistantMsgId = Math.random().toString(36).substring(2, 9);
    
    // Create baseline context for system instructions
    const days = profile ? getDaysRemaining(profile.examDate) : 0;
    const userContext = {
      name: profile?.name,
      examType: profile?.examType,
      daysRemaining: days,
      studyHours: profile?.studyHours,
      latestEmotion: latestCheckin?.analysis?.primaryEmotion,
      latestStress: latestCheckin?.stressRating,
      latestInsight: latestCheckin?.analysis?.aiInsight,
    };

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          userContext,
        }),
      });

      if (!response.ok) {
        throw new Error("Chat response failed");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      if (!reader) {
        throw new Error("No reader available");
      }

      setMessages((prev) => [
        ...prev,
        { id: assistantMsgId, role: "assistant", content: "" },
      ]);

      let done = false;
      let streamedResponse = "";

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          streamedResponse += chunk;
          
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? { ...msg, content: streamedResponse }
                : msg
            )
          );
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substring(2, 9),
          role: "assistant",
          content: "Sorry yaar, network me thoda issue lag raha hai. Can you try typing again?",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-900 text-slate-50 relative overflow-hidden h-[calc(100vh-64px)]">
      {/* Background gradients */}
      <div className="absolute top-[10%] left-[-10%] w-[35%] h-[35%] rounded-full bg-violet-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-10%] w-[35%] h-[35%] rounded-full bg-emerald-600/10 blur-[100px] pointer-events-none" />

      {/* Main chat workspace */}
      <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col p-4 z-10 overflow-hidden">
        
        {/* Active Context Bar */}
        <div className="bg-slate-800/40 border border-slate-700/30 p-3 rounded-2xl flex items-center justify-between mb-4 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-xs text-slate-400 font-medium">
              Connecting with <strong className="text-violet-300">ExamSaathi AI</strong>
            </span>
          </div>
          {profile && (
            <span className="text-[11px] text-slate-500 font-medium">
              {profile.examType} Prep • {profile.studyHours}h goal
            </span>
          )}
        </div>

        {/* Message Area */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-violet-600 text-white rounded-br-none shadow-lg"
                    : "bg-slate-800/80 text-slate-200 border border-slate-700/50 rounded-bl-none shadow-md whitespace-pre-line"
                }`}
              >
                {msg.content === "" ? (
                  <div className="flex items-center gap-1 py-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          ))}
          {isTyping && messages[messages.length - 1]?.role === "user" && (
            <div className="flex justify-start">
              <div className="bg-slate-800/80 text-slate-200 border border-slate-700/50 rounded-2xl rounded-bl-none px-4 py-3 shadow-md">
                <div className="flex items-center gap-1 py-1">
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input & Presets section */}
        <div className="mt-4 space-y-4">
          
          {/* Quick replies */}
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 py-1">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => handleSend(preset.text)}
                  className="text-xs bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/50 text-slate-300 hover:text-white px-3 py-2 rounded-xl transition-all"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2 bg-slate-800/40 border border-slate-700/50 p-2 rounded-2xl backdrop-blur-md"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Saathi anything... (e.g. mock test tension, study burn out)"
              className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-200 focus:outline-none placeholder:text-slate-500"
            />
            <Button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="bg-violet-600 hover:bg-violet-500 text-white rounded-xl px-4 py-2 text-sm transition-transform hover:scale-105 shrink-0"
            >
              Send
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
}
