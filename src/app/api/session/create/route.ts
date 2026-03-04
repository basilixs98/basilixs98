import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashIP } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

const DAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const createSessionSchema = z.object({
  commerceId: z.string().min(1),
});

function weightedRandomSelect<T extends { probability: number }>(
  items: T[]
): T | null {
  if (items.length === 0) return null;

  const totalWeight = items.reduce((sum, item) => sum + item.probability, 0);
  if (totalWeight === 0) return null;

  let random = Math.random() * totalWeight;

  for (const item of items) {
    random -= item.probability;
    if (random <= 0) return item;
  }

  return items[items.length - 1];
}

function generateShuffledOrder(cardCount: number): {
  order: number[];
  winningIndex: number;
} {
  const order = Array.from({ length: cardCount }, (_, i) => i);

  // Fisher-Yates shuffle
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  // The winning card is at a random position
  const winningIndex = Math.floor(Math.random() * cardCount);

  return { order, winningIndex };
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const ipHash = hashIP(ip);

    // Rate limit: 10 per hour per hashed IP
    const { success } = await rateLimit(ipHash, {
      maxRequests: 10,
      windowMs: 60 * 60 * 1000,
    });

    if (!success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createSessionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { commerceId } = parsed.data;

    const commerce = await prisma.commerce.findUnique({
      where: { id: commerceId, isActive: true },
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

    // Filter rewards by current time windows
    const now = new Date();
    const currentDay = DAY_NAMES[now.getDay()];
    const currentHour = now.getHours();

    const activeRewards = commerce.rewards.filter((reward) => {
      if (
        reward.validDays.length > 0 &&
        !reward.validDays.includes(currentDay)
      ) {
        return false;
      }

      if (
        reward.validHourStart !== null &&
        reward.validHourEnd !== null
      ) {
        if (
          currentHour < reward.validHourStart ||
          currentHour >= reward.validHourEnd
        ) {
          return false;
        }
      }

      return true;
    });

    if (activeRewards.length === 0) {
      return NextResponse.json(
        { error: "No active rewards available at this time" },
        { status: 404 }
      );
    }

    // Weighted random selection
    const selectedReward = weightedRandomSelect(activeRewards);

    if (!selectedReward) {
      return NextResponse.json(
        { error: "Could not select a reward" },
        { status: 500 }
      );
    }

    // Generate shuffled card order
    const { order, winningIndex } = generateShuffledOrder(commerce.cardCount);

    const gameSession = await prisma.gameSession.create({
      data: {
        commerceId,
        rewardId: selectedReward.id,
        shuffledOrder: { order, winningIndex },
        ipHash,
      },
    });

    // NEVER return the reward or winning position
    return NextResponse.json({
      sessionId: gameSession.id,
      cardCount: commerce.cardCount,
    });
  } catch (error) {
    console.error("Error creating session:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
