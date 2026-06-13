"use client";

import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { getUserProfile, getCheckins, getDaysRemaining, UserProfile, CheckinLog } from "@/lib/storage";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const ChatBubble = React.memo(function ChatBubble({ 
  message, 
  isUser, 
  testId 
}: { message: string; isUser: boolean; testId?: string }) {
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        data-testid={testId}
        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "bg-violet-600 text-white rounded-br-none shadow-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950"
            : "bg-slate-800/80 text-slate-200 border border-slate-700/50 rounded-bl-none shadow-md whitespace-pre-line focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950"
        }`}
      >
        {message === "" ? (
          <div className="flex items-center gap-1 py-1">
            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        ) : (
          message
        )}
      </div>
    </div>
  );
});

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

  const handleSend = useCallback(async (textToSend: string) => {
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
  }, [messages, isTyping, profile, latestCheckin]);

  const quickReplies = useMemo(() => [
    'Mock test stress',
    'Focus issues', 
    'Family pressure',
    'Burnout recovery tips',
    `Motivate me for ${profile?.examType ?? 'my exam'}`,
    "I haven't slept well"
  ], [profile?.examType]);

  const getQuickReplyMessageText = (reply: string): string => {
    switch (reply) {
      case 'Mock test stress':
        return "Mock test markers low aaye, feeling low 😔";
      case 'Focus issues':
        return "I can't focus or concentrate for long study sessions ⏳";
      case 'Family pressure':
        return "Family keeps expecting a lot, cannot handle pressure 🏠";
      case 'Burnout recovery tips':
        return "Everything feels too heavy, feeling burnt out 😴";
      case "I haven't slept well":
        return "I haven't slept well because of exam pressure and I'm feeling exhausted.";
      default:
        return `Please motivate me for my ${profile?.examType ?? 'exam'} preparation!`;
    }
  };

  const getQuickReplyTestId = (reply: string): string => {
    switch (reply) {
      case 'Mock test stress':
        return "quick-reply-mock-test";
      case 'Focus issues':
        return "quick-reply-focus";
      case 'Family pressure':
        return "quick-reply-family";
      case 'Burnout recovery tips':
        return "quick-reply-burnout-recovery";
      case "I haven't slept well":
        return "quick-reply-insomnia";
      default:
        return "quick-reply-motivate";
    }
  };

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

  return (
    <div className="flex-1 flex flex-col bg-slate-900 text-slate-50 relative overflow-hidden h-[calc(100vh-64px)]">
      {/* Background gradients */}
      <div className="absolute top-[10%] left-[-10%] w-[35%] h-[35%] rounded-full bg-violet-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-10%] w-[35%] h-[35%] rounded-full bg-emerald-600/10 blur-[100px] pointer-events-none" />

      {/* Main chat workspace */}
      <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col p-4 z-10 overflow-hidden">
        
        {/* Active Context Bar */}
        <div className="bg-slate-800/40 border border-slate-700/30 p-3 rounded-2xl flex items-center justify-between mb-4 backdrop-blur-md hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10 transition-all duration-300">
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
        <div 
          aria-live="polite" 
          aria-atomic="false"
          aria-label="Chat conversation"
          role="log"
          className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent"
        >
          {messages.map((msg, index) => (
            <ChatBubble 
              key={msg.id} 
              message={msg.content} 
              isUser={msg.role === "user"} 
              testId={`chat-message-${index}`} 
            />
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
              {quickReplies.map((preset) => {
                const triggerText = getQuickReplyMessageText(preset);
                const testId = getQuickReplyTestId(preset);
                return (
                  <button
                    key={preset}
                    data-testid={testId}
                    aria-label={`Quick reply: ${preset}`}
                    onClick={() => handleSend(triggerText)}
                    className="text-xs bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/50 text-slate-300 hover:text-white px-3 py-2 rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950"
                  >
                    {preset}
                  </button>
                );
              })}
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
              data-testid="chat-input"
              aria-label="Type your message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type in English or Hinglish..."
              className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-200 focus:outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950 rounded-xl"
            />
            <Button
              type="submit"
              data-testid="send-btn"
              aria-label="Send message to AI coach"
              disabled={!input.trim() || isTyping}
              className="bg-violet-600 hover:bg-violet-500 text-white rounded-xl px-4 py-2 text-sm transition-transform hover:scale-105 shrink-0 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              Send
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
}
