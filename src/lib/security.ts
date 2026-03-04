import { createHash } from "crypto";
import { SignJWT, jwtVerify } from "jose";

const HASH_SALT = process.env.IP_HASH_SALT || "reviewreward-default-salt";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || "reviewreward-dev-secret-change-in-production";
  return new TextEncoder().encode(secret);
}

export function hashIP(ip: string): string {
  return createHash("sha256")
    .update(`${HASH_SALT}:${ip}`)
    .digest("hex");
}

export async function generateClaimToken(
  sessionId: string,
  rewardId: string
): Promise<string> {
  const token = await new SignJWT({ sessionId, rewardId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .setIssuer("reviewreward")
    .sign(getJwtSecret());

  return token;
}

export async function verifyClaimToken(
  token: string
): Promise<{ sessionId: string; rewardId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      issuer: "reviewreward",
    });

    const sessionId = payload.sessionId as string;
    const rewardId = payload.rewardId as string;

    if (!sessionId || !rewardId) {
      return null;
    }

    return { sessionId, rewardId };
  } catch {
    return null;
  }
}
