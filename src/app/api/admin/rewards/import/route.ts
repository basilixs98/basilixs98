import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser, verifyCommerceOwnership } from "@/lib/admin-auth";
import { REWARD_LIBRARY } from "@/lib/rewards-library";
import { z } from "zod";

const importSchema = z.object({
  commerceId: z.string().min(1),
  category: z.string().min(1),
  selectedIndices: z.array(z.number().int().min(0)).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = importSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { commerceId, category, selectedIndices } = parsed.data;

    const commerce = await verifyCommerceOwnership(commerceId, user.id);
    if (!commerce) {
      return NextResponse.json({ error: "Commerce not found" }, { status: 404 });
    }

    const templates = REWARD_LIBRARY[category];
    if (!templates) {
      return NextResponse.json(
        { error: "Invalid category" },
        { status: 400 }
      );
    }

    const toImport = selectedIndices
      ? templates.filter((_, i) => selectedIndices.includes(i))
      : templates;

    const rewards = await prisma.reward.createMany({
      data: toImport.map((t) => ({
        commerceId,
        title: t.title,
        description: t.description,
        emoji: t.emoji,
        rarity: t.rarity,
        probability: Math.round(t.probability * 100),
        fromLibrary: true,
        validDays: [],
      })),
    });

    return NextResponse.json({ imported: rewards.count }, { status: 201 });
  } catch (error) {
    console.error("Error importing rewards:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
