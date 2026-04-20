import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { withResilience } from "@/lib/mock-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { topic } = await req.json();

    if (!topic) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    const cacheKey = JSON.stringify({ route: "generate-quiz", topic });

    const { data, source } = await withResilience(
      "quiz",
      cacheKey,
      async () => {
        const model = genAI.getGenerativeModel({ 
          model: "gemini-2.0-flash",
          generationConfig: { responseMimeType: "application/json" }
        });

        const prompt = `Generate a highly specific, challenging 3-question retention quiz.
INSTRUCTIONS:
- Return ONLY valid JSON. No markdown wrappers.
- The questions should test fundamental understanding, not trivia.
- JSON structure:
{
  "questions": [
    {
      "text": "The question body.",
      "options": ["A", "B", "C", "D"],
      "answer": "The exact string from options that is correct.",
      "rationale": "One brief sentence on why."
    }
  ]
}

INPUT:
Topic: ${topic}
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
          throw new Error("Invalid response structure from API");
        }
        return parsed;
      },
      { topic }
    );

    return NextResponse.json({ ...data, _source: source });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
