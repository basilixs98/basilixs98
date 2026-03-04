"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

interface Reward {
  id: string;
  title: string;
  description: string | null;
  emoji: string;
  rarity: string;
  probability: number;
  isActive: boolean;
  fromLibrary: boolean;
}

interface CommerceDetail {
  id: string;
  name: string;
  slug: string;
  category: string;
  cardCount: number;
  surpriseMode: boolean;
  holdToReveal: boolean;
  welcomeMessage: string;
  rewardMessage: string;
  isActive: boolean;
  rewards: Reward[];
  _count: { gameSessions: number };
}

export default function CommerceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { status } = useSession();
  const id = params.id as string;

  const [commerce, setCommerce] = useState<CommerceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [tab, setTab] = useState<"rewards" | "settings">("rewards");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/signin");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch(`/api/admin/commerce/${id}`)
        .then((res) => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then(setCommerce)
        .catch(() => router.push("/dashboard"))
        .finally(() => setLoading(false));
    }
  }, [id, status, router]);

  const importFromLibrary = async () => {
    if (!commerce) return;
    setImporting(true);

    const res = await fetch("/api/admin/rewards/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        commerceId: commerce.id,
        category: commerce.category,
      }),
    });

    if (res.ok) {
      // Refresh data
      const updated = await fetch(`/api/admin/commerce/${id}`).then((r) =>
        r.json()
      );
      setCommerce(updated);
    }
    setImporting(false);
  };

  const deleteReward = async (rewardId: string) => {
    const res = await fetch(`/api/admin/rewards/${rewardId}`, {
      method: "DELETE",
    });
    if (res.ok && commerce) {
      setCommerce({
        ...commerce,
        rewards: commerce.rewards.filter((r) => r.id !== rewardId),
      });
    }
  };

  const toggleActive = async () => {
    if (!commerce) return;
    const res = await fetch(`/api/admin/commerce/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !commerce.isActive } as any),
    });
    if (res.ok) {
      setCommerce({ ...commerce, isActive: !commerce.isActive });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-zinc-400">Chargement...</div>
      </div>
    );
  }

  if (!commerce) return null;

  const rarityColors: Record<string, string> = {
    common: "bg-emerald-100 text-emerald-700",
    rare: "bg-purple-100 text-purple-700",
    legendary: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-zinc-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a
              href="/dashboard"
              className="text-zinc-400 hover:text-zinc-600"
            >
              ←
            </a>
            <h1 className="text-xl font-bold text-zinc-900">
              {commerce.name}
            </h1>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                commerce.isActive
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-zinc-100 text-zinc-500"
              }`}
            >
              {commerce.isActive ? "Actif" : "Inactif"}
            </span>
          </div>
          <a
            href={`/play/${commerce.slug}`}
            target="_blank"
            className="text-sm text-zinc-500 hover:text-zinc-700"
          >
            Voir le jeu →
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-zinc-200 p-4 text-center">
            <div className="text-2xl font-bold text-zinc-900">
              {commerce.rewards.length}
            </div>
            <div className="text-sm text-zinc-500">Récompenses</div>
          </div>
          <div className="bg-white rounded-xl border border-zinc-200 p-4 text-center">
            <div className="text-2xl font-bold text-zinc-900">
              {commerce._count.gameSessions}
            </div>
            <div className="text-sm text-zinc-500">Parties jouées</div>
          </div>
          <div className="bg-white rounded-xl border border-zinc-200 p-4 text-center">
            <div className="text-2xl font-bold text-zinc-900">
              {commerce.cardCount}
            </div>
            <div className="text-sm text-zinc-500">Cartes</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-zinc-200">
          <button
            onClick={() => setTab("rewards")}
            className={`pb-2 text-sm font-medium border-b-2 transition-colors ${
              tab === "rewards"
                ? "border-zinc-900 text-zinc-900"
                : "border-transparent text-zinc-500"
            }`}
          >
            Récompenses
          </button>
          <button
            onClick={() => setTab("settings")}
            className={`pb-2 text-sm font-medium border-b-2 transition-colors ${
              tab === "settings"
                ? "border-zinc-900 text-zinc-900"
                : "border-transparent text-zinc-500"
            }`}
          >
            Paramètres
          </button>
        </div>

        {tab === "rewards" && (
          <div className="space-y-4">
            {commerce.rewards.length === 0 && (
              <div className="text-center py-12 space-y-3">
                <div className="text-4xl">🎁</div>
                <p className="text-zinc-500">Aucune récompense configurée.</p>
                <button
                  onClick={importFromLibrary}
                  disabled={importing}
                  className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 disabled:opacity-50"
                >
                  {importing
                    ? "Importation..."
                    : `Importer les récompenses ${commerce.category}`}
                </button>
              </div>
            )}

            {commerce.rewards.length > 0 && (
              <>
                <div className="flex justify-end">
                  <button
                    onClick={importFromLibrary}
                    disabled={importing}
                    className="text-sm text-zinc-500 hover:text-zinc-700 disabled:opacity-50"
                  >
                    {importing ? "Importation..." : "+ Importer depuis la bibliothèque"}
                  </button>
                </div>

                {commerce.rewards.map((reward) => (
                  <div
                    key={reward.id}
                    className="bg-white rounded-xl border border-zinc-200 p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{reward.emoji}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-zinc-900">
                            {reward.title}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              rarityColors[reward.rarity] || ""
                            }`}
                          >
                            {reward.rarity}
                          </span>
                        </div>
                        {reward.description && (
                          <p className="text-sm text-zinc-500">
                            {reward.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-zinc-400">
                        p={reward.probability}
                      </span>
                      <button
                        onClick={() => deleteReward(reward.id)}
                        className="text-sm text-red-500 hover:text-red-700"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {tab === "settings" && (
          <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-zinc-500">Slug</span>
                <p className="font-medium text-zinc-900">/{commerce.slug}</p>
              </div>
              <div>
                <span className="text-zinc-500">Catégorie</span>
                <p className="font-medium text-zinc-900">{commerce.category}</p>
              </div>
              <div>
                <span className="text-zinc-500">Nombre de cartes</span>
                <p className="font-medium text-zinc-900">{commerce.cardCount}</p>
              </div>
              <div>
                <span className="text-zinc-500">Mode surprise</span>
                <p className="font-medium text-zinc-900">
                  {commerce.surpriseMode ? "Oui" : "Non"}
                </p>
              </div>
              <div>
                <span className="text-zinc-500">Maintenir pour révéler</span>
                <p className="font-medium text-zinc-900">
                  {commerce.holdToReveal ? "Oui" : "Non"}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-sm text-zinc-500">Message de bienvenue</span>
                <p className="text-zinc-900">{commerce.welcomeMessage}</p>
              </div>
              <div>
                <span className="text-sm text-zinc-500">Message de récompense</span>
                <p className="text-zinc-900">{commerce.rewardMessage}</p>
              </div>
            </div>

            <div className="border-t pt-4 flex gap-3">
              <button
                onClick={toggleActive}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  commerce.isActive
                    ? "bg-red-50 text-red-600 hover:bg-red-100"
                    : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                }`}
              >
                {commerce.isActive ? "Désactiver" : "Activer"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
