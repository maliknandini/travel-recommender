import Anthropic from "@anthropic-ai/sdk";
import { UserPreferences, LocationInfo } from "@/lib/types";

const client = new Anthropic();

export async function POST(req: Request) {
  const { preferences, location }: { preferences: UserPreferences; location: LocationInfo } =
    await req.json();

  const locationDescription = location.displayName ||
    [location.neighborhood, location.city, location.country]
      .filter(Boolean)
      .join(", ") ||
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
    const stream = await client.messages.stream({
      model: "claude-opus-4-6",
      max_tokens: 4000,
      thinking: { type: "adaptive" },
      messages: [{ role: "user", content: prompt }],
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        let fullText = "";
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            fullText += event.delta.text;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Claude API error:", error);
    return Response.json({ error: "Failed to generate recommendations" }, { status: 500 });
  }
}
