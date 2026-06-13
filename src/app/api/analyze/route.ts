import { NextResponse } from "next/server";
import { GoogleGenerativeAI, SchemaType, Schema } from "@google/generative-ai";

/**
 * POST /api/analyze
 * Analyzes a student's journal entry using gemini-2.5-flash.
 * @param request - Contains moodScore, stressLevel, journalText, 
 *   examType, daysLeft
 * @returns JSON with primaryEmotion, burnoutRisk, confidenceScore,
 *   triggers[], positiveSignals[], aiInsight
 */
export async function POST(req: Request) {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
    const body = await req.json();
    const { examType = "a competitive exam", daysRemaining = "unknown", moodRating, stressRating, journalText } = body;

    const schema: Schema = {
      type: SchemaType.OBJECT,
      properties: {
        primaryEmotion: {
          type: SchemaType.STRING,
          description: "One descriptive word (e.g., Anxious, Overwhelmed, Determined)"
        },
        burnoutRisk: {
          type: SchemaType.STRING,
          description: "Low, Medium, or High. (Consider extreme stress, exhaustion, or cynicism as High)"
        },
        confidenceScore: {
          type: SchemaType.INTEGER,
          description: "Integer 1-10 estimating their belief in their ability"
        },
        triggers: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "Array of 1-3 specific triggers mentioned or implied (e.g., 'Mock test scores', 'Family expectations')"
        },
        positiveSignals: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "Array of any positive things noted, or empty array"
        },
        aiInsight: {
          type: SchemaType.STRING,
          description: "A 1-2 sentence empathetic observation directly addressing their core worry, offering a reframe."
        }
      },
      required: ["primaryEmotion", "burnoutRisk", "confidenceScore", "triggers", "positiveSignals", "aiInsight"]
    };

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: "You are 'ExamSaathi', an empathetic, expert mental wellness AI designed specifically for Indian students preparing for competitive exams. You understand cultural nuances, extreme family pressure, and Hinglish. Your tone must ALWAYS be: Warm, non-judgmental, encouraging, and empathetic.",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    const prompt = `Analyze the following journal entry from a student preparing for ${examType} with ${daysRemaining} days left.
They rated their mood as ${moodRating}/5 and stress as ${stressRating}/10.

Journal Text: "${journalText}"

Perform a deep psychological analysis based on the text and context.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const analysis = JSON.parse(responseText);

    return NextResponse.json({ success: true, analysis });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ success: false, error: "Failed to analyze journal entry." }, { status: 500 });
  }
}
