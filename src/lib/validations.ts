import { z } from "zod";

export const createSessionSchema = z.object({
  commerceId: z.string().cuid(),
});

export const revealSessionSchema = z.object({
  sessionId: z.string().cuid(),
  cardIndex: z.number().int().min(0).max(4),
});

export const createRewardSchema = z.object({
  commerceId: z.string().cuid(),
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  emoji: z.string().min(1).max(10),
  rarity: z.enum(["common", "rare", "legendary"]),
  probability: z.number().min(0).max(1),
  validDays: z.number().int().min(1).max(365).optional(),
  validHourStart: z.number().int().min(0).max(23).optional(),
  validHourEnd: z.number().int().min(0).max(23).optional(),
});

export const updateRewardSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  emoji: z.string().min(1).max(10).optional(),
  rarity: z.enum(["common", "rare", "legendary"]).optional(),
  probability: z.number().min(0).max(1).optional(),
  validDays: z.number().int().min(1).max(365).optional(),
  validHourStart: z.number().int().min(0).max(23).optional(),
  validHourEnd: z.number().int().min(0).max(23).optional(),
});

export const updateCommerceSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  theme: z.string().min(1).max(50).optional(),
  cardCount: z.number().int().min(1).max(5).optional(),
  surpriseMode: z.boolean().optional(),
  holdToReveal: z.boolean().optional(),
  welcomeMessage: z.string().max(500).optional(),
  rewardMessage: z.string().max(500).optional(),
  googlePlaceId: z.string().max(200).optional(),
});

export const onboardingStepSchema = z.object({
  commerceId: z.string().cuid(),
  step: z.number().int().min(0).max(10),
});

// Type exports for convenience
export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type RevealSessionInput = z.infer<typeof revealSessionSchema>;
export type CreateRewardInput = z.infer<typeof createRewardSchema>;
export type UpdateRewardInput = z.infer<typeof updateRewardSchema>;
export type UpdateCommerceInput = z.infer<typeof updateCommerceSchema>;
export type OnboardingStepInput = z.infer<typeof onboardingStepSchema>;
