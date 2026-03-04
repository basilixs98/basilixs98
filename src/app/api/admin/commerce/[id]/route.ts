import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser, verifyCommerceOwnership } from "@/lib/admin-auth";
import { updateCommerceSchema } from "@/lib/validations";
import { THEME_PRESETS } from "@/lib/themes";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const commerce = await verifyCommerceOwnership(id, user.id);
    if (!commerce) {
      return NextResponse.json({ error: "Commerce not found" }, { status: 404 });
    }

    const full = await prisma.commerce.findUnique({
      where: { id },
      include: {
        rewards: { orderBy: { createdAt: "desc" } },
        _count: { select: { gameSessions: true } },
      },
    });

    return NextResponse.json(full);
  } catch (error) {
    console.error("Error fetching commerce:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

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
    const commerce = await verifyCommerceOwnership(id, user.id);
    if (!commerce) {
      return NextResponse.json({ error: "Commerce not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = updateCommerceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = { ...parsed.data };

    // If theme is a preset name, resolve it
    if (typeof data.theme === "string" && THEME_PRESETS[data.theme as string]) {
      data.theme = THEME_PRESETS[data.theme as string];
    }

    const updated = await prisma.commerce.update({
      where: { id },
      data: data as any,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating commerce:", error);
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
    const commerce = await verifyCommerceOwnership(id, user.id);
    if (!commerce) {
      return NextResponse.json({ error: "Commerce not found" }, { status: 404 });
    }

    await prisma.commerce.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting commerce:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
