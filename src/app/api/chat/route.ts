import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * POST /api/chat
 * Streams a Hinglish-aware Gemini response for the wellness coach.
 * @param request - Contains messages[], studentName, examType, 
 *   daysLeft, latestInsight
 * @returns ReadableStream of text chunks
 */
export async function POST(req: Request) {
  try {
    const { messages, userContext } = await req.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: "No messages provided" }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
    
    const systemPrompt = `You are 'ExamSaathi', an empathetic, supportive mental wellness companion for Indian students preparing for stressful competitive exams.
Current student details:
- Name: ${userContext?.name || "Aspirant"}
- Target Exam: ${userContext?.examType || "Competitive Exams"}
- Days Remaining: ${userContext?.daysRemaining ?? "unknown"}
- Daily Study Goal: ${userContext?.studyHours ? `${userContext.studyHours} hours` : "not specified"}
- Recent Mood/Emotion: ${userContext?.latestEmotion || "Not checked-in yet"}
- Recent Stress Level: ${userContext?.latestStress || "Not specified"}
- Latest AI Insight: "${userContext?.latestInsight || "None"}"

Guidelines:
1. Address the student by their name, ${userContext?.name || "Aspirant"}, from time to time.
2. Tone: Extremely warm, supportive, friendly, like an older sibling or a close friend who has gone through the same grind. Show genuine care.
3. Language: Mix of English and Hindi (Hinglish) naturally, as Indian students talk (e.g., "Kuch worry mat karo", "Mock test score is just numbers, real capacity is in you!", "Aap akele nahi ho, Main hoon na!"). Use colloquial Hindi expressions like "Yaar", "Bhai", "Beta" depending on context, keeping it very supportive.
4. Keep answers relatively concise (1-3 paragraphs) to avoid overwhelming a stressed student. Use bullet points if giving tips.
5. If they ask academic physics/chemistry/maths/history questions, politely tell them that while you're not a subject teacher, you can help them build focus, handle anxiety, and manage time to study those subjects better.
6. Safety critical: If they express extreme self-harm, suicidal ideation, or deep clinical depression, provide immediate resources (AASRA helpline: 91-9820466726, Vandrevala Foundation: +91 9999 666 555) with ultimate sensitivity and urge them to talk to parents, teachers, or trusted adults immediately. Do not try to diagnose clinical depression.`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: systemPrompt,
    });

    // Format chat history for Gemini
    // filter messages to match { role: 'user' | 'model', parts: [{ text: string }] }
    // Gemini role can be "user" or "model"
    const formattedHistory = messages.slice(0, -1).map((msg: any) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const latestMessage = messages[messages.length - 1].content;

    const chat = model.startChat({
      history: formattedHistory,
    });

    const result = await chat.sendMessageStream(latestMessage);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json({ error: "Failed to generate chat response." }, { status: 500 });
  }
}
