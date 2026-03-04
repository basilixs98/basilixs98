"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ThemeConfig } from "@/lib/themes";

interface CardGameProps {
  sessionId: string;
  cardCount: number;
  theme: ThemeConfig;
  holdToReveal: boolean;
  surpriseMode: boolean;
  onResult: (result: {
    won: boolean;
    reward?: {
      title: string;
      description: string;
      emoji: string;
      rarity: string;
    };
    claimToken?: string;
    rewardMessage?: string;
    commerceName?: string;
  }) => void;
}

export default function CardGame({
  sessionId,
  cardCount,
  theme,
  holdToReveal,
  onResult,
}: CardGameProps) {
  const [flippedCard, setFlippedCard] = useState<number | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);
  const [holdProgress, setHoldProgress] = useState<number | null>(null);
  const [holdTimer, setHoldTimer] = useState<NodeJS.Timeout | null>(null);

  const revealCard = useCallback(
    async (index: number) => {
      if (flippedCard !== null || isRevealing) return;
      setIsRevealing(true);
      setFlippedCard(index);

      try {
        const res = await fetch("/api/session/reveal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, cardIndex: index }),
        });

        const data = await res.json();
        // Small delay for animation
        setTimeout(() => onResult(data), 600);
      } catch {
        setFlippedCard(null);
        setIsRevealing(false);
      }
    },
    [sessionId, flippedCard, isRevealing, onResult]
  );

  const handlePointerDown = (index: number) => {
    if (!holdToReveal) return;
    if (flippedCard !== null || isRevealing) return;

    setHoldProgress(index);
    const timer = setTimeout(() => {
      setHoldProgress(null);
      revealCard(index);
    }, 800);
    setHoldTimer(timer);
  };

  const handlePointerUp = () => {
    if (holdTimer) {
      clearTimeout(holdTimer);
      setHoldTimer(null);
    }
    setHoldProgress(null);
  };

  const handleClick = (index: number) => {
    if (holdToReveal) return;
    revealCard(index);
  };

  const cards = Array.from({ length: cardCount }, (_, i) => i);

  return (
    <div className="grid gap-4" style={{
      gridTemplateColumns: `repeat(${cardCount <= 3 ? cardCount : Math.ceil(cardCount / 2)}, 1fr)`,
    }}>
      {cards.map((index) => (
        <motion.div
          key={index}
          className="relative cursor-pointer select-none"
          style={{ aspectRatio: "3/4" }}
          whileHover={flippedCard === null ? { scale: 1.05 } : undefined}
          whileTap={flippedCard === null ? { scale: 0.95 } : undefined}
          onClick={() => handleClick(index)}
          onPointerDown={() => handlePointerDown(index)}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <div
            className="w-full h-full rounded-2xl overflow-hidden relative"
            style={{
              perspective: "1000px",
            }}
          >
            <motion.div
              className="w-full h-full relative"
              style={{ transformStyle: "preserve-3d" }}
              animate={{ rotateY: flippedCard === index ? 180 : 0 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
            >
              {/* Card Back */}
              <div
                className="absolute inset-0 rounded-2xl flex items-center justify-center backface-hidden"
                style={{
                  backgroundColor: theme.cardBack,
                  backfaceVisibility: "hidden",
                  border: `2px solid ${theme.primary}40`,
                }}
              >
                <div className="text-center">
                  <div className="text-4xl mb-2" style={{ color: theme.primary }}>
                    ?
                  </div>
                  <div
                    className="text-xs font-medium uppercase tracking-widest"
                    style={{ color: theme.primary }}
                  >
                    {holdToReveal ? "Maintenir" : "Toucher"}
                  </div>
                </div>

                {/* Hold progress indicator */}
                <AnimatePresence>
                  {holdProgress === index && (
                    <motion.div
                      className="absolute inset-0 rounded-2xl"
                      style={{
                        border: `3px solid ${theme.primary}`,
                        borderRadius: "1rem",
                      }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <motion.div
                        className="absolute bottom-0 left-0 right-0 rounded-b-2xl"
                        style={{ backgroundColor: `${theme.primary}30` }}
                        initial={{ height: "0%" }}
                        animate={{ height: "100%" }}
                        transition={{ duration: 0.8, ease: "linear" }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Card Front (revealed) */}
              <div
                className="absolute inset-0 rounded-2xl flex items-center justify-center backface-hidden"
                style={{
                  backgroundColor: theme.primary,
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <motion.div
                  className="text-5xl"
                  initial={{ scale: 0 }}
                  animate={flippedCard === index ? { scale: 1 } : { scale: 0 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                >
                  ✨
                </motion.div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
