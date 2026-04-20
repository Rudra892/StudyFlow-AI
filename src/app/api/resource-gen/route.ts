import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { withResilience } from "@/lib/mock-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { topic, goal, level } = await req.json();

    if (!topic) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    const cacheKey = JSON.stringify({ route: "resource-gen", topic, goal, level });

    const { data, source } = await withResilience(
      "resources",
      cacheKey,
      async () => {
        const model = genAI.getGenerativeModel({ 
          model: "gemini-2.0-flash",
          generationConfig: { responseMimeType: "application/json" }
        });

        const prompt = `You are an elite academic curator. Generate a highly structured learning path.
INSTRUCTIONS:
- Return ONLY valid JSON.
- No markdown formatting wrappers like \`\`\`json.
- JSON structure must be:
{
  "summary": "2-3 sentences summarizing the core idea of the topic.",
  "steps": [
    {
      "title": "Step title",
      "rationale": "Why this step is critical.",
      "search": "Exact YouTube or Google search term"
    }
  ]
}

INPUT:
Topic: ${topic}
Goal: ${goal || "Master the fundamentals"}
Level: ${level || "Beginner"}
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const parsed = JSON.parse(text);
        // Validate structure
        if (!parsed.summary || !Array.isArray(parsed.steps)) {
          throw new Error("Invalid response structure from API");
        }
        return parsed;
      },
      { topic, goal, level }
    );

    return NextResponse.json({ ...data, _source: source });
  } catch (error: any) {
    console.error("Resource Gen Critical Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
