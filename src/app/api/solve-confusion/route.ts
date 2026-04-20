import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { withResilience } from "@/lib/mock-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { concept } = await req.json();

    if (!concept) {
      return NextResponse.json({ error: "Concept is required" }, { status: 400 });
    }

    const cacheKey = JSON.stringify({ route: "solve-confusion", concept });

    const { data, source } = await withResilience(
      "explain",
      cacheKey,
      async () => {
        const model = genAI.getGenerativeModel({ 
          model: "gemini-2.0-flash",
          generationConfig: { responseMimeType: "application/json" }
        });

        const prompt = `Explain this confusing concept across multiple cognitive tiers.
INSTRUCTIONS:
- Return ONLY valid JSON.
- No markdown formatting wrappers.
- JSON structure must be:
{
  "simple": "A visceral, everyday analogy.",
  "intermediate": "Technical explanation mapping the analogy to logic.",
  "advanced": "An edge case or advanced architectural consideration.",
  "takeaway": "A one-line punchy takeaway."
}

INPUT:
Concept: ${concept}
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const parsed = JSON.parse(text);
        if (!parsed.simple || !parsed.intermediate || !parsed.advanced || !parsed.takeaway) {
          throw new Error("Invalid response structure from API");
        }
        return parsed;
      },
      { concept }
    );

    return NextResponse.json({ ...data, _source: source });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
