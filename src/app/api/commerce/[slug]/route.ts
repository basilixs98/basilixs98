import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const DAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const commerce = await prisma.commerce.findUnique({
      where: { slug, isActive: true },
      include: {
        rewards: {
          where: { isActive: true },
        },
      },
    });

    if (!commerce) {
      return NextResponse.json(
        { error: "Commerce not found" },
        { status: 404 }
      );
    }

    const now = new Date();
    const currentDay = DAY_NAMES[now.getDay()];
    const currentHour = now.getHours();

    const filteredRewards = commerce.rewards.filter((reward) => {
      // Check valid days
      if (reward.validDays.length > 0 && !reward.validDays.includes(currentDay)) {
        return false;
      }

      // Check valid hours
      if (
        reward.validHourStart !== null &&
        reward.validHourEnd !== null
      ) {
        if (currentHour < reward.validHourStart || currentHour >= reward.validHourEnd) {
          return false;
        }
      }

      return true;
    });

    // Strip probability from rewards - don't leak to client
    const safeRewards = filteredRewards.map(
      ({ probability, ...reward }) => reward
    );

    return NextResponse.json({
      id: commerce.id,
      slug: commerce.slug,
      name: commerce.name,
      category: commerce.category,
      logo: commerce.logo,
      theme: commerce.theme,
      cardCount: commerce.cardCount,
      surpriseMode: commerce.surpriseMode,
      holdToReveal: commerce.holdToReveal,
      welcomeMessage: commerce.welcomeMessage,
      rewardMessage: commerce.rewardMessage,
      rewards: safeRewards,
    });
  } catch (error) {
    console.error("Error fetching commerce:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
