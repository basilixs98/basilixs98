import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser, verifyCommerceOwnership } from "@/lib/admin-auth";
import { onboardingStepSchema } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = onboardingStepSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { commerceId, step } = parsed.data;

    const commerce = await verifyCommerceOwnership(commerceId, user.id);
    if (!commerce) {
      return NextResponse.json({ error: "Commerce not found" }, { status: 404 });
    }

    const updated = await prisma.commerce.update({
      where: { id: commerceId },
      data: { onboardingStep: step },
    });

    return NextResponse.json({ onboardingStep: updated.onboardingStep });
  } catch (error) {
    console.error("Error updating onboarding:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
