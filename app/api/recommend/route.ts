import Anthropic from "@anthropic-ai/sdk";
import { UserPreferences, LocationInfo } from "@/lib/types";
import { headers } from "next/headers";

const client = new Anthropic();

const rateLimitMap = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 5;

function isRateLimited(ip: string): { limited: boolean; retryAfterSecs: number } {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;
  const timestamps = (rateLimitMap.get(ip) ?? []).filter((t) => t > windowStart);

  if (timestamps.length >= MAX_REQUESTS) {
    const oldest = timestamps[0];
    const retryAfterSecs = Math.ceil((oldest + WINDOW_MS - now) / 1000);
    return { limited: true, retryAfterSecs };
  }

  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);

  if (rateLimitMap.size > 10_000) {
    const cutoff = now - WINDOW_MS * 2;
    for (const [key, times] of rateLimitMap) {
      if (times.every((t) => t < cutoff)) rateLimitMap.delete(key);
    }
  }

  return { limited: false, retryAfterSecs: 0 };
}

export async function POST(req: Request) {
  const headersList = await headers();
  const ip =
    headersList.get("x-forwarded-for")?.split(",")[0].trim() ||
    headersList.get("x-real-ip") ||
    "unknown";

  const { limited, retryAfterSecs } = isRateLimited(ip);
  if (limited) {
    return Response.json(
      { error: `Rate limit reached. Try again in ${Math.ceil(retryAfterSecs / 60)} minute(s).` },
      { status: 429, headers: { "Retry-After": String(retryAfterSecs) } }
    );
  }

  const { preferences, location }: { preferences: UserPreferences; location: LocationInfo } =
    await req.json();

  const locationDescription =
    location.displayName ||
    [location.neighborhood, location.city, location.country].filter(Boolean).join(", ") ||
    `coordinates ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;

  const traitSummary = [...new Set(preferences.traits)].join(", ");

  const prompt = `You are a local expert and travel guide. Based on a visitor's personality quiz, generate personalized recommendations for things to do near their current location.

**Location:** ${locationDescription}
**Coordinates:** ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}

**Visitor's personality traits (from quiz):** ${traitSummary}

**Quiz answers summary:**
${preferences.answers.map((a) => `- ${a.questionId}: chose option ${a.choice} (traits: ${a.traits.join(", ")})`).join("\n")}

Generate exactly 6 specific, real recommendations for things to do, eat, or visit near this location that match this person's personality. Focus on places that actually exist in or near ${locationDescription}.

For each recommendation, provide:
1. A specific place name
2. The type (restaurant, museum, park, market, bar, viewpoint, etc.)
3. A match score from 1-10 based on how well it fits their personality
4. A 1-2 sentence description of the place
5. A 1-2 sentence personalized reasoning explaining WHY this person specifically would love it based on their traits
6. 2-4 relevant tags

Respond ONLY with a valid JSON array. No other text. Example format:
[
  {
    "name": "Place Name",
    "type": "restaurant",
    "score": 9,
    "description": "A wonderful spot known for...",
    "reasoning": "Given your love of authentic local cuisine and hidden gems, you'll...",
    "tags": ["local", "authentic", "casual"]
  }
]

Order by score descending. Make recommendations specific to ${locationDescription} — use real local knowledge.`;

  try {
    const response = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 4000,
      thinking: { type: "adaptive" },
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text in response");
    }

    const jsonMatch = textBlock.text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("Could not parse JSON from response");

    const recommendations = JSON.parse(jsonMatch[0]);
    return Response.json({ recommendations });
  } catch (error) {
    console.error("Claude API error:", error);
    return Response.json({ error: "Failed to generate recommendations" }, { status: 500 });
  }
}
