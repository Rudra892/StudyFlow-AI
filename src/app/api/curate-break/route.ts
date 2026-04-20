import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { withResilience } from "@/lib/mock-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { subject, minutes, fatigue, mood } = await req.json();

    const cacheKey = JSON.stringify({ route: "curate-break", subject, minutes, fatigue });

    const { data, source } = await withResilience(
      "break",
      cacheKey,
      async () => {
        const model = genAI.getGenerativeModel({ 
          model: "gemini-2.0-flash",
          generationConfig: { responseMimeType: "application/json" }
        });

        const prompt = `You are an elite cognitive recovery specialist.
INSTRUCTIONS:
- Return ONLY valid JSON. No markdown.
- Assess the user's fatigue and provide a psychological break intervention and a hyper-targeted non-educational YouTube query to induce diffuse thinking.
- JSON structure:
{
  "advice": "Tough love, precision advice on resetting. Example: 'You've been compiling heavy backend architecture for 75 minutes. Your working memory is saturated. Watch this 3-minute architectural tour to trigger diffuse thinking.'",
  "youtubeQuery": "A precise, aesthetic youtube search query (e.g. '4k drone tour pantheon rome')"
}

INPUT:
Subject: ${subject || "General Study"}
Minutes Studied: ${minutes}
Fatigue Score (0-100): ${fatigue}
Current Mood: ${mood || "exhausted"}
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const parsed = JSON.parse(text);
        if (!parsed.advice || !parsed.youtubeQuery) {
          throw new Error("Invalid response structure from API");
        }
        return parsed;
      },
      { subject, minutes, fatigue }
    );

    return NextResponse.json({ ...data, _source: source });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
