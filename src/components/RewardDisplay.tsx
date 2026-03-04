"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import type { ThemeConfig } from "@/lib/themes";

interface RewardDisplayProps {
  reward: {
    title: string;
    description: string;
    emoji: string;
    rarity: string;
  };
  claimToken: string;
  rewardMessage: string;
  commerceName: string;
  theme: ThemeConfig;
}

export default function RewardDisplay({
  reward,
  claimToken,
  rewardMessage,
  commerceName,
  theme,
}: RewardDisplayProps) {
  useEffect(() => {
    // Dynamic import for confetti to avoid SSR issues
    import("canvas-confetti").then((confetti) => {
      const colors =
        reward.rarity === "legendary"
          ? ["#FFD700", "#FFA500", "#FF6347"]
          : reward.rarity === "rare"
          ? ["#9B59B6", "#3498DB", "#1ABC9C"]
          : [theme.primary, theme.accent];

      confetti.default({
        particleCount: reward.rarity === "legendary" ? 150 : 80,
        spread: 70,
        origin: { y: 0.6 },
        colors,
      });
    });
  }, [reward.rarity, theme.primary, theme.accent]);

  const rarityColor =
    reward.rarity === "legendary"
      ? theme.cardRarityLegendary
      : reward.rarity === "rare"
      ? theme.cardRarityRare
      : theme.cardRarityCommon;

  const rarityLabel =
    reward.rarity === "legendary"
      ? "Légendaire"
      : reward.rarity === "rare"
      ? "Rare"
      : "Commun";

  return (
    <motion.div
      className="text-center space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="text-7xl"
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, -10, 10, 0],
        }}
        transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
      >
        {reward.emoji}
      </motion.div>

      <div>
        <span
          className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3"
          style={{
            background: rarityColor,
            color: "#fff",
          }}
        >
          {rarityLabel}
        </span>

        <h2
          className="text-2xl font-bold mb-2"
          style={{ color: theme.text }}
        >
          {reward.title}
        </h2>

        {reward.description && (
          <p style={{ color: theme.subtext }}>{reward.description}</p>
        )}
      </div>

      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: `${theme.primary}15` }}
      >
        <p className="text-sm" style={{ color: theme.subtext }}>
          {rewardMessage}
        </p>
      </div>

      <a
        href={`/claim/${claimToken}`}
        className="inline-block w-full py-4 rounded-xl text-center font-bold text-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
        style={{
          backgroundColor: theme.btnBg,
          color: theme.btnText,
        }}
      >
        Récupérer ma récompense
      </a>

      <p className="text-xs" style={{ color: theme.subtext }}>
        {commerceName} — Valable 15 minutes
      </p>
    </motion.div>
  );
}
