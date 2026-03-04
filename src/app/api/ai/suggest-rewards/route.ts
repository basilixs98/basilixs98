import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/admin-auth";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

const suggestSchema = z.object({
  commerceName: z.string().min(1).max(100),
  category: z.string().min(1).max(50),
  existingRewards: z.array(z.string()).optional(),
  count: z.number().int().min(1).max(10).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI service not configured" },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = suggestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      commerceName,
      category,
      existingRewards = [],
      count = 5,
    } = parsed.data;

    const client = new Anthropic({ apiKey });

    const existingList =
      existingRewards.length > 0
        ? `\nRécompenses existantes (évite les doublons): ${existingRewards.join(", ")}`
        : "";

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `Tu es un expert en marketing pour commerces locaux en France. Suggère ${count} récompenses pour un jeu de cartes à gratter.

Commerce: ${commerceName}
Catégorie: ${category}${existingList}

Réponds en JSON avec exactement ce format (un tableau):
[
  {
    "emoji": "...",
    "title": "...",
    "description": "...",
    "rarity": "common|rare|legendary",
    "probability": 0.01 à 0.15
  }
]

Règles:
- Répartis les raretés: ~60% common, ~30% rare, ~10% legendary
- Les probabilités doivent être cohérentes avec la rareté
- Les titres doivent être courts (max 30 caractères)
- Les descriptions doivent être engageantes (max 100 caractères)
- Adapte les récompenses à la catégorie du commerce
- Utilise des emojis pertinents

Réponds UNIQUEMENT avec le JSON, sans markdown.`,
        },
      ],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";

    try {
      const rewards = JSON.parse(text);
      return NextResponse.json({ rewards });
    } catch {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error suggesting rewards:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
