// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// StudyFlow AI — Resilience Engine
// Mock Data · Retry Logic · Response Caching · Fallback System
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ──── Global Config ────
export const USE_MOCK = false; // Set to true to force mock mode (bypasses API entirely)

// ──── LRU Cache (last 10 responses) ────
const MAX_CACHE = 10;
const responseCache = new Map<string, { data: any; source: "live" | "mock" }>();

function getCached(key: string) {
  return responseCache.get(key) || null;
}

function setCache(key: string, data: any, source: "live" | "mock") {
  if (responseCache.size >= MAX_CACHE) {
    // Delete oldest entry
    const firstKey = responseCache.keys().next().value;
    if (firstKey) responseCache.delete(firstKey);
  }
  responseCache.set(key, { data, source });
}

// ──── Delay helper ────
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ──── Retry-safe API call wrapper ────
// 1. Check cache → 2. If USE_MOCK, return mock → 3. Try API → 4. Retry once → 5. Fallback to mock
export async function withResilience<T>(
  mode: MockMode,
  cacheKey: string,
  apiFn: () => Promise<T>,
  mockInput: Record<string, any>
): Promise<{ data: T; source: "live" | "mock" }> {
  // Step 1: Check cache
  const cached = getCached(cacheKey);
  if (cached) return cached;

  // Step 2: If mock mode is forced, skip API entirely
  if (USE_MOCK) {
    const mock = generateMockResponse(mode, mockInput) as T;
    setCache(cacheKey, mock, "mock");
    return { data: mock, source: "mock" };
  }

  // Step 3: Try real API
  try {
    const result = await apiFn();
    setCache(cacheKey, result, "live");
    return { data: result, source: "live" };
  } catch (firstError: any) {
    console.warn(`[StudyFlow] API attempt 1 failed (${mode}):`, firstError?.message || firstError);

    // Step 4: Retry once after 1s delay (only for 429 / network errors)
    const status = firstError?.status || firstError?.response?.status;
    const isRetryable = status === 429 || !status; // 429 or network error (no status)

    if (isRetryable) {
      try {
        await delay(1000);
        const retryResult = await apiFn();
        setCache(cacheKey, retryResult, "live");
        return { data: retryResult, source: "live" };
      } catch (retryError: any) {
        console.warn(`[StudyFlow] API retry failed (${mode}):`, retryError?.message || retryError);
      }
    }

    // Step 5: Fallback to mock
    console.info(`[StudyFlow] Falling back to mock for: ${mode}`);
    const mock = generateMockResponse(mode, mockInput) as T;
    setCache(cacheKey, mock, "mock");
    return { data: mock, source: "mock" };
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Mock Data Generator — 5 Modes
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export type MockMode = "resources" | "explain" | "break" | "quiz" | "burnout";

export function generateMockResponse(mode: MockMode, input: Record<string, any>): any {
  const topic = input.topic || input.subject || input.concept || "Computer Science";

  switch (mode) {
    // ──── 1. Resource Generation ────
    case "resources":
      return {
        summary: `${topic} is a foundational pillar of modern computing. This structured learning path is designed to take you from core principles through practical application, using a spaced-repetition-aware sequence that maximizes long-term retention and deep conceptual understanding.`,
        steps: [
          {
            title: "Foundational Mental Model",
            rationale: `Before diving into specifics, you need to build the correct mental model for ${topic}. This prevents common misconceptions that create compounding confusion later. Start with visual, intuition-building resources.`,
            search: `${topic} explained visually for beginners`,
          },
          {
            title: "Core Mechanism Deep Dive",
            rationale: `Now that you have the right mental model, explore the internal mechanics. Understanding how ${topic} works at a systems level is crucial for solving non-trivial problems.`,
            search: `how ${topic} works internally explained`,
          },
          {
            title: "Practical Implementation",
            rationale: `Theory without practice decays rapidly. Build something small that exercises the core concepts of ${topic}. This cements your understanding through active recall.`,
            search: `${topic} hands-on tutorial project`,
          },
          {
            title: "Edge Cases & Advanced Patterns",
            rationale: `The difference between intermediate and advanced understanding lies in edge cases. Study where ${topic} breaks down, fails, or behaves unexpectedly.`,
            search: `${topic} advanced concepts edge cases`,
          },
          {
            title: "Assessment & Synthesis",
            rationale: `Finally, test your understanding by explaining ${topic} to someone else or solving novel problems. This activates the generation effect for maximum retention.`,
            search: `${topic} interview questions deep dive`,
          },
        ],
      };

    // ──── 2. Confusion Solver ────
    case "explain":
      return {
        simple: `Think of ${topic} like a library system. When you check out a book, the librarian keeps a card with your name on it. When you return it, the card is removed. The library doesn't need to own infinite books — it just needs a smart system for tracking who has what. That's essentially what ${topic} does in computing.`,
        intermediate: `${topic} works by creating an abstraction layer between the logical view and the physical reality. It uses a mapping table (similar to a page table or hash map) to translate requests into actual locations. This indirection enables flexibility — resources can be moved, shared, or optimized without the requester ever knowing. The key insight is that indirection trades a small lookup cost for massive gains in flexibility and efficiency.`,
        advanced: `At scale, ${topic} introduces non-obvious tradeoffs: cache coherency issues in multi-processor systems, thundering herd problems under high concurrency, and the ABA problem in lock-free implementations. The real architectural challenge is not implementing ${topic} itself, but designing the eviction/replacement policy that balances hit rate against memory overhead. Modern systems often use adaptive algorithms (like ARC or LIRS) rather than simple LRU.`,
        takeaway: `${topic} is fundamentally about indirection — adding a translation layer that decouples what you ask for from where it actually lives, trading a tiny lookup cost for enormous system flexibility.`,
      };

    // ──── 3. Break Curation ────
    case "break":
      return {
        advice: `You've been deep in ${topic} for ${input.minutes || 45} minutes. Your cognitive load index is at ${input.fatigue || 65}%. Your prefrontal cortex is running hot — pattern recognition is declining and you're likely re-reading the same paragraphs. Step away completely. Don't switch to another "productive" task. Watch something visually rich and conceptually unrelated — it triggers diffuse-mode thinking, which is when your brain quietly consolidates what you just studied.`,
        youtubeQuery: "4K walking tour through ancient Japanese temples rain ambiance",
      };

    // ──── 4. Quiz Generation ────
    case "quiz":
      return {
        questions: [
          {
            text: `What is the primary purpose of abstraction in ${topic}?`,
            options: [
              "A) To make code run faster",
              "B) To hide complexity and expose only relevant interfaces",
              "C) To reduce file sizes",
              "D) To eliminate all runtime errors",
            ],
            answer: "B) To hide complexity and expose only relevant interfaces",
            rationale: `Abstraction in ${topic} is fundamentally about managing complexity by creating clean interfaces that hide implementation details.`,
          },
          {
            text: `Which of the following is a critical tradeoff when implementing ${topic} at scale?`,
            options: [
              "A) Code readability vs. performance",
              "B) Memory overhead vs. lookup speed",
              "C) Color scheme vs. font choice",
              "D) File naming vs. folder structure",
            ],
            answer: "B) Memory overhead vs. lookup speed",
            rationale: `Scaling ${topic} always involves balancing the memory cost of maintaining metadata structures against the speed of lookups and operations.`,
          },
          {
            text: `In the context of ${topic}, what does 'indirection' refer to?`,
            options: [
              "A) Writing code that is hard to read",
              "B) Adding a layer that translates logical references to physical locations",
              "C) Skipping steps in an algorithm",
              "D) Using global variables",
            ],
            answer: "B) Adding a layer that translates logical references to physical locations",
            rationale: `Indirection is the cornerstone principle — it enables decoupling between what a system requests and where it actually resides.`,
          },
        ],
      };

    // ──── 5. Burnout Detection ────
    case "burnout":
      return {
        level: "moderate",
        score: input.fatigue || 62,
        message: `After ${input.minutes || 40} minutes of focused study on ${topic}, your estimated cognitive fatigue is moderate. You're still productive but approaching diminishing returns. Consider a 5-minute diffuse-mode break within the next 10 minutes to maintain peak retention.`,
        recommendation: "Take a 5-minute break with non-verbal visual stimulation",
      };

    default:
      return { error: "Unknown mode", source: "mock" };
  }
}
