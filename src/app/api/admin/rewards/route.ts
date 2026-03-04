import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser, verifyCommerceOwnership } from "@/lib/admin-auth";
import { createRewardSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createRewardSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { commerceId, ...rewardData } = parsed.data;

    const commerce = await verifyCommerceOwnership(commerceId, user.id);
    if (!commerce) {
      return NextResponse.json({ error: "Commerce not found" }, { status: 404 });
    }

    const reward = await prisma.reward.create({
      data: {
        commerceId,
        title: rewardData.title,
        description: rewardData.description,
        emoji: rewardData.emoji,
        rarity: rewardData.rarity,
        probability: rewardData.probability as unknown as number,
        validDays: [],
      },
    });

    return NextResponse.json(reward, { status: 201 });
  } catch (error) {
    console.error("Error creating reward:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
