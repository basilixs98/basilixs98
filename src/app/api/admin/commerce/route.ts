import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/admin-auth";
import { getThemeForCategory, THEME_PRESETS } from "@/lib/themes";
import { z } from "zod";

const createCommerceSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.enum([
    "restaurant",
    "cafe",
    "boulangerie",
    "beaute",
    "coiffeur",
    "pizzeria",
  ]),
  slug: z
    .string()
    .min(3)
    .max(50)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
});

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const commerces = await prisma.commerce.findMany({
      where: { userId: user.id },
      include: {
        _count: { select: { rewards: true, gameSessions: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(commerces);
  } catch (error) {
    console.error("Error fetching commerces:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createCommerceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, category, slug } = parsed.data;

    // Check slug uniqueness
    const existing = await prisma.commerce.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "This slug is already taken" },
        { status: 409 }
      );
    }

    // Get default theme for category
    const themePreset = getThemeForCategory(category);
    const theme = THEME_PRESETS[themePreset] || THEME_PRESETS.minimal;

    const commerce = await prisma.commerce.create({
      data: {
        userId: user.id,
        name,
        category,
        slug,
        theme: theme as any,
      },
    });

    return NextResponse.json(commerce, { status: 201 });
  } catch (error) {
    console.error("Error creating commerce:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
