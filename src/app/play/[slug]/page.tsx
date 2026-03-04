"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import CardGame from "@/components/CardGame";
import RewardDisplay from "@/components/RewardDisplay";
import type { ThemeConfig } from "@/lib/themes";

interface CommerceData {
  id: string;
  slug: string;
  name: string;
  category: string;
  logo: string | null;
  theme: ThemeConfig;
  cardCount: number;
  surpriseMode: boolean;
  holdToReveal: boolean;
  welcomeMessage: string;
  rewardMessage: string;
}

type GameState = "loading" | "welcome" | "playing" | "won" | "lost" | "error";

interface GameResult {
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
}

export default function PlayPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [commerce, setCommerce] = useState<CommerceData | null>(null);
  const [gameState, setGameState] = useState<GameState>("loading");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    fetch(`/api/commerce/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Commerce not found");
        return res.json();
      })
      .then((data) => {
        setCommerce(data);
        setGameState("welcome");
      })
      .catch(() => {
        setError("Ce commerce n'existe pas ou est inactif.");
        setGameState("error");
      });
  }, [slug]);

  const startGame = async () => {
    if (!commerce) return;

    try {
      const res = await fetch("/api/session/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commerceId: commerce.id }),
      });

      if (!res.ok) {
        const data = await res.json();
        if (res.status === 429) {
          setError("Trop de tentatives. Réessayez plus tard.");
        } else {
          setError(data.error || "Erreur lors du lancement du jeu.");
        }
        setGameState("error");
        return;
      }

      const data = await res.json();
      setSessionId(data.sessionId);
      setGameState("playing");
    } catch {
      setError("Erreur de connexion.");
      setGameState("error");
    }
  };

  const handleResult = useCallback((data: GameResult) => {
    setResult(data);
    setGameState(data.won ? "won" : "lost");
  }, []);

  if (gameState === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-900">
        <motion.div
          className="w-8 h-8 rounded-full border-2 border-white border-t-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  if (gameState === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-900 p-6">
        <div className="text-center text-white">
          <div className="text-5xl mb-4">😔</div>
          <p className="text-lg">{error}</p>
        </div>
      </div>
    );
  }

  if (!commerce) return null;

  const theme = commerce.theme;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: theme.bg }}
    >
      <div className="w-full max-w-md mx-auto space-y-8">
        {/* Header */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {commerce.logo && (
            <img
              src={commerce.logo}
              alt={commerce.name}
              className="w-16 h-16 rounded-full mx-auto mb-3 object-cover"
            />
          )}
          <h1
            className="text-2xl font-bold"
            style={{ color: theme.text, fontFamily: theme.font }}
          >
            {commerce.name}
          </h1>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Welcome screen */}
          {gameState === "welcome" && (
            <motion.div
              key="welcome"
              className="text-center space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <p
                className="text-lg"
                style={{ color: theme.subtext, fontFamily: theme.font }}
              >
                {commerce.welcomeMessage}
              </p>

              <button
                onClick={startGame}
                className="w-full py-4 rounded-xl font-bold text-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  backgroundColor: theme.btnBg,
                  color: theme.btnText,
                  fontFamily: theme.font,
                }}
              >
                Tenter ma chance
              </button>
            </motion.div>
          )}

          {/* Card game */}
          {gameState === "playing" && sessionId && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <p
                className="text-center mb-6 text-sm"
                style={{ color: theme.subtext }}
              >
                {commerce.holdToReveal
                  ? "Maintenez une carte pour la révéler"
                  : "Touchez une carte pour la révéler"}
              </p>
              <CardGame
                sessionId={sessionId}
                cardCount={commerce.cardCount}
                theme={theme}
                holdToReveal={commerce.holdToReveal}
                surpriseMode={commerce.surpriseMode}
                onResult={handleResult}
              />
            </motion.div>
          )}

          {/* Win screen */}
          {gameState === "won" && result?.reward && result.claimToken && (
            <motion.div
              key="won"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <RewardDisplay
                reward={result.reward}
                claimToken={result.claimToken}
                rewardMessage={result.rewardMessage || commerce.rewardMessage}
                commerceName={commerce.name}
                theme={theme}
              />
            </motion.div>
          )}

          {/* Lose screen */}
          {gameState === "lost" && (
            <motion.div
              key="lost"
              className="text-center space-y-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="text-5xl">😢</div>
              <h2
                className="text-xl font-bold"
                style={{ color: theme.text }}
              >
                Pas de chance cette fois !
              </h2>
              <p style={{ color: theme.subtext }}>
                Revenez bientôt pour retenter votre chance.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
