import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/admin-auth";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

const generateSchema = z.object({
  commerceName: z.string().min(1).max(100),
  category: z.string().min(1).max(50),
  tone: z.enum(["friendly", "professional", "playful", "luxurious"]).optional(),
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
    const parsed = generateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { commerceName, category, tone = "friendly" } = parsed.data;

    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 512,
      messages: [
        {
          role: "user",
          content: `Tu es un expert en marketing pour commerces locaux en France. Génère un message de bienvenue et un message de récompense pour un commerce.

Commerce: ${commerceName}
Catégorie: ${category}
Ton: ${tone}

Réponds en JSON avec exactement ce format:
{
  "welcomeMessage": "...",
  "rewardMessage": "..."
}

- welcomeMessage: message affiché avant le jeu de cartes (max 150 caractères)
- rewardMessage: message affiché quand le client gagne (max 150 caractères)

Sois créatif, engageant et adapté à la catégorie. Réponds UNIQUEMENT avec le JSON, sans markdown.`,
        },
      ],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";

    try {
      const result = JSON.parse(text);
      return NextResponse.json(result);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error generating messages:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
