import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { prisma } from "./db";

export async function getAuthenticatedUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  return user;
}

export async function verifyCommerceOwnership(commerceId: string, userId: string) {
  const commerce = await prisma.commerce.findUnique({
    where: { id: commerceId },
  });

  if (!commerce || commerce.userId !== userId) return null;
  return commerce;
}
