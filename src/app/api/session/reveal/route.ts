import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateClaimToken } from "@/lib/security";
import { z } from "zod";

const revealSchema = z.object({
  sessionId: z.string().min(1),
  cardIndex: z.number().int().min(0),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = revealSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { sessionId, cardIndex } = parsed.data;

    const session = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: {
        reward: true,
        commerce: {
          select: {
            cardCount: true,
            rewardMessage: true,
            name: true,
          },
        },
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    if (session.played) {
      return NextResponse.json(
        { error: "Session already played" },
        { status: 400 }
      );
    }

    if (cardIndex >= session.commerce.cardCount) {
      return NextResponse.json(
        { error: "Invalid card index" },
        { status: 400 }
      );
    }

    const shuffledOrder = session.shuffledOrder as {
      order: number[];
      winningIndex: number;
    };

    const isWinningCard = cardIndex === shuffledOrder.winningIndex;

    if (isWinningCard && session.reward) {
      // Generate claim token (15 minute expiry)
      const claimToken = generateClaimToken({
        sessionId: session.id,
        rewardId: session.reward.id,
      });

      // Mark session as played and store claim token
      await prisma.gameSession.update({
        where: { id: sessionId },
        data: {
          played: true,
          claimToken,
        },
      });

      return NextResponse.json({
        won: true,
        reward: {
          title: session.reward.title,
          description: session.reward.description,
          emoji: session.reward.emoji,
          rarity: session.reward.rarity,
        },
        claimToken,
        rewardMessage: session.commerce.rewardMessage,
        commerceName: session.commerce.name,
      });
    }

    // Losing card or no reward
    await prisma.gameSession.update({
      where: { id: sessionId },
      data: { played: true },
    });

    return NextResponse.json({ won: false });
  } catch (error) {
    console.error("Error revealing card:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
