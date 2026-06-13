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
        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed transition-all ${
          isUser
            ? "bg-primary text-white rounded-br-none shadow-md shadow-primary/20"
            : "bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm whitespace-pre-line"
        }`}
      >
        {message === "" ? (
          <div className="flex items-center gap-1.5 py-1">
            <span className={`w-2 h-2 rounded-full animate-bounce ${isUser ? 'bg-white/50' : 'bg-slate-300'}`} style={{ animationDelay: "0ms" }} />
            <span className={`w-2 h-2 rounded-full animate-bounce ${isUser ? 'bg-white/50' : 'bg-slate-300'}`} style={{ animationDelay: "150ms" }} />
            <span className={`w-2 h-2 rounded-full animate-bounce ${isUser ? 'bg-white/50' : 'bg-slate-300'}`} style={{ animationDelay: "300ms" }} />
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
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-500 font-medium">Opening Saathi chatroom...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background text-foreground relative overflow-hidden h-[calc(100vh-64px)]">
      {/* Background gradients */}
      <div className="absolute top-[10%] left-[-10%] w-[35%] h-[35%] rounded-full bg-primary/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-10%] w-[35%] h-[35%] rounded-full bg-secondary/5 blur-[100px] pointer-events-none" />

      {/* Main chat workspace */}
      <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col p-4 z-10 overflow-hidden">
        
        {/* Active Context Bar */}
        <div className="bg-white/80 border border-slate-200/80 shadow-sm p-3.5 rounded-2xl flex items-center justify-between mb-4 backdrop-blur-md transition-all duration-300 hover:shadow-md">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-sm text-slate-600 font-medium">
              Connecting with <strong className="text-primary font-bold">ExamSaathi AI</strong>
            </span>
          </div>
          {profile && (
            <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-3 py-1 rounded-full">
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
          className="flex-1 overflow-y-auto space-y-5 pr-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent py-4"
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
              <div className="bg-white text-slate-800 border border-slate-200 rounded-2xl rounded-bl-none px-5 py-3.5 shadow-sm">
                <div className="flex items-center gap-1.5 py-1">
                  <span className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-primary/80 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input & Presets section */}
        <div className="mt-2 space-y-4 pb-2">
          
          {/* Quick replies */}
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2.5 py-1">
              {quickReplies.map((preset) => {
                const triggerText = getQuickReplyMessageText(preset);
                const testId = getQuickReplyTestId(preset);
                return (
                  <button
                    key={preset}
                    data-testid={testId}
                    aria-label={`Quick reply: ${preset}`}
                    onClick={() => handleSend(triggerText)}
                    className="text-xs font-semibold bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 hover:border-slate-300 px-4 py-2.5 rounded-full shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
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
            className="flex items-center gap-3 bg-white/90 border border-slate-200/80 p-2.5 rounded-3xl backdrop-blur-xl shadow-lg shadow-slate-200/50"
          >
            <input
              type="text"
              data-testid="chat-input"
              aria-label="Type your message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type in English or Hinglish..."
              className="flex-1 bg-transparent px-4 py-2 text-base text-slate-900 focus:outline-none placeholder:text-slate-400 font-medium"
            />
            <Button
              type="submit"
              data-testid="send-btn"
              aria-label="Send message to AI coach"
              disabled={!input.trim() || isTyping}
              className="bg-primary hover:bg-primary/90 text-white rounded-full px-6 py-6 font-semibold shadow-md shadow-primary/20 transition-all hover:scale-105 shrink-0 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:hover:scale-100"
            >
              Send
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
}
