"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface Commerce {
  id: string;
  name: string;
  slug: string;
  category: string;
  isActive: boolean;
  onboardingStep: number;
  createdAt: string;
  _count: { rewards: number; gameSessions: number };
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [commerces, setCommerces] = useState<Commerce[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", category: "restaurant" });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/admin/commerce")
        .then((res) => res.json())
        .then((data) => {
          setCommerces(Array.isArray(data) ? data : []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [status]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError("");

    try {
      const res = await fetch("/api/admin/commerce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Erreur lors de la création");
        setCreating(false);
        return;
      }

      const commerce = await res.json();
      setCommerces((prev) => [commerce, ...prev]);
      setShowCreate(false);
      setForm({ name: "", slug: "", category: "restaurant" });
    } catch {
      setError("Erreur de connexion");
    }
    setCreating(false);
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-zinc-400">Chargement...</div>
      </div>
    );
  }

  if (!session) return null;

  const categories: Record<string, string> = {
    restaurant: "🍽️ Restaurant",
    cafe: "☕ Café",
    boulangerie: "🥐 Boulangerie",
    beaute: "💅 Beauté",
    coiffeur: "✂️ Coiffeur",
    pizzeria: "🍕 Pizzeria",
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-zinc-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-zinc-900">ReviewReward</h1>
          <p className="text-sm text-zinc-500">{session.user?.email}</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">Mes commerces</h2>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800"
          >
            + Nouveau commerce
          </button>
        </div>

        {showCreate && (
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-xl border border-zinc-200 p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">
                  Nom du commerce
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  placeholder="Ma Brasserie"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1">
                  Slug (URL)
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      slug: e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-]/g, "-"),
                    })
                  }
                  required
                  placeholder="ma-brasserie"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">
                Catégorie
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
              >
                {Object.entries(categories).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 disabled:opacity-50"
              >
                {creating ? "Création..." : "Créer"}
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 text-zinc-600 hover:text-zinc-900 text-sm"
              >
                Annuler
              </button>
            </div>
          </form>
        )}

        {commerces.length === 0 && !showCreate && (
          <div className="text-center py-16 text-zinc-400">
            <div className="text-4xl mb-3">🎴</div>
            <p>Aucun commerce pour le moment.</p>
            <p className="text-sm">Créez votre premier commerce pour commencer.</p>
          </div>
        )}

        <div className="grid gap-4">
          {commerces.map((c) => (
            <a
              key={c.id}
              href={`/dashboard/${c.id}`}
              className="block bg-white rounded-xl border border-zinc-200 p-6 hover:border-zinc-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-zinc-900">{c.name}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        c.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {c.isActive ? "Actif" : "Inactif"}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-500 mt-1">
                    {categories[c.category] || c.category} — /{c.slug}
                  </p>
                </div>
                <div className="text-right text-sm text-zinc-500">
                  <p>{c._count.rewards} récompenses</p>
                  <p>{c._count.gameSessions} parties</p>
                </div>
              </div>
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}
