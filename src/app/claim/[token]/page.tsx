"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";

interface ClaimData {
  success: boolean;
  reward: {
    title: string;
    description: string;
    emoji: string;
    rarity: string;
  };
  commerceName: string;
  commerceLogo: string | null;
  claimedAt: string;
}

type ClaimState = "loading" | "claimed" | "error";

export default function ClaimPage() {
  const params = useParams();
  const token = params.token as string;

  const [state, setState] = useState<ClaimState>("loading");
  const [data, setData] = useState<ClaimData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/validate/${token}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Token invalide ou expiré.");
          setState("error");
          return;
        }
        setData(json);
        setState("claimed");
      })
      .catch(() => {
        setError("Erreur de connexion.");
        setState("error");
      });
  }, [token]);

  if (state === "loading") {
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

  if (state === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-900 p-6">
        <div className="text-center text-white space-y-4">
          <div className="text-5xl">⚠️</div>
          <h1 className="text-xl font-bold">Validation impossible</h1>
          <p className="text-zinc-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const rarityColors: Record<string, string> = {
    common: "#22C55E",
    rare: "#8B5CF6",
    legendary: "#F59E0B",
  };

  const rarityLabels: Record<string, string> = {
    common: "Commun",
    rare: "Rare",
    legendary: "Légendaire",
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-900 to-zinc-900 p-6">
      <motion.div
        className="w-full max-w-sm mx-auto bg-white rounded-3xl p-8 text-center space-y-6 shadow-2xl"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
            <span className="text-emerald-600 text-xl">✓</span>
          </div>
          <h1 className="text-lg font-bold text-zinc-900">Récompense validée</h1>
          <p className="text-sm text-zinc-500">{data.commerceName}</p>
        </div>

        <div className="py-6 space-y-3">
          <div className="text-6xl">{data.reward.emoji}</div>

          <span
            className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white uppercase"
            style={{ backgroundColor: rarityColors[data.reward.rarity] || "#666" }}
          >
            {rarityLabels[data.reward.rarity] || data.reward.rarity}
          </span>

          <h2 className="text-2xl font-bold text-zinc-900">{data.reward.title}</h2>

          {data.reward.description && (
            <p className="text-zinc-600">{data.reward.description}</p>
          )}
        </div>

        <div className="border-t pt-4">
          <p className="text-xs text-zinc-400">
            Réclamé le{" "}
            {new Date(data.claimedAt).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
