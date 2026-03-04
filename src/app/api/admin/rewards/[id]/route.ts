import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/admin-auth";
import { updateRewardSchema } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const reward = await prisma.reward.findUnique({
      where: { id },
      include: { commerce: { select: { userId: true } } },
    });

    if (!reward || reward.commerce.userId !== user.id) {
      return NextResponse.json({ error: "Reward not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = updateRewardSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await prisma.reward.update({
      where: { id },
      data: parsed.data as any,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating reward:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const reward = await prisma.reward.findUnique({
      where: { id },
      include: { commerce: { select: { userId: true } } },
    });

    if (!reward || reward.commerce.userId !== user.id) {
      return NextResponse.json({ error: "Reward not found" }, { status: 404 });
    }

    await prisma.reward.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting reward:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
