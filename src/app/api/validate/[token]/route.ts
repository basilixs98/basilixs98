import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyClaimToken } from "@/lib/security";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    // Verify JWT token
    const payload = await verifyClaimToken(token);

    if (!payload) {
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 400 }
      );
    }

    const { sessionId } = payload as { sessionId: string; rewardId: string };

    const session = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: {
        reward: true,
        commerce: {
          select: {
            name: true,
            logo: true,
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

    if (session.claimed) {
      return NextResponse.json(
        { error: "Reward already claimed", claimedAt: session.claimedAt },
        { status: 400 }
      );
    }

    if (!session.reward) {
      return NextResponse.json(
        { error: "No reward associated with this session" },
        { status: 400 }
      );
    }

    // Mark as claimed
    await prisma.gameSession.update({
      where: { id: sessionId },
      data: {
        claimed: true,
        claimedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      reward: {
        title: session.reward.title,
        description: session.reward.description,
        emoji: session.reward.emoji,
        rarity: session.reward.rarity,
      },
      commerceName: session.commerce.name,
      commerceLogo: session.commerce.logo,
      claimedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error validating token:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
