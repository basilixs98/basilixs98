import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Hero */}
      <header className="border-b border-zinc-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-zinc-900">ReviewReward</h1>
          <div className="flex gap-3">
            <Link
              href="/auth/signin"
              className="px-4 py-2 text-sm text-zinc-600 hover:text-zinc-900"
            >
              Se connecter
            </Link>
            <Link
              href="/auth/signin"
              className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800"
            >
              Commencer
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-3xl mx-auto px-6 py-24 text-center space-y-6">
          <h2 className="text-4xl sm:text-5xl font-bold text-zinc-900 leading-tight">
            Fidélisez vos clients avec un jeu de cartes
          </h2>
          <p className="text-lg text-zinc-600 max-w-xl mx-auto">
            Créez un jeu de cartes à gratter personnalisé pour votre commerce.
            Vos clients tentent leur chance et gagnent des récompenses
            engageantes.
          </p>
          <Link
            href="/auth/signin"
            className="inline-block px-8 py-4 bg-zinc-900 text-white rounded-xl text-lg font-medium hover:bg-zinc-800 transition-colors"
          >
            Créer mon jeu gratuitement
          </Link>
        </section>

        {/* Features */}
        <section className="max-w-5xl mx-auto px-6 pb-24">
          <div className="grid sm:grid-cols-3 gap-8">
            <div className="text-center space-y-3">
              <div className="text-4xl">🎴</div>
              <h3 className="font-semibold text-zinc-900">Jeu de cartes</h3>
              <p className="text-sm text-zinc-600">
                1 à 5 cartes à retourner. Vos clients choisissent une carte et
                découvrent leur récompense.
              </p>
            </div>
            <div className="text-center space-y-3">
              <div className="text-4xl">🎨</div>
              <h3 className="font-semibold text-zinc-900">
                Thèmes personnalisés
              </h3>
              <p className="text-sm text-zinc-600">
                10 thèmes conçus pour chaque type de commerce : restaurant,
                boulangerie, salon de beauté...
              </p>
            </div>
            <div className="text-center space-y-3">
              <div className="text-4xl">🏆</div>
              <h3 className="font-semibold text-zinc-900">Raretés</h3>
              <p className="text-sm text-zinc-600">
                Commun, Rare, Légendaire — configurez la probabilité de chaque
                récompense.
              </p>
            </div>
            <div className="text-center space-y-3">
              <div className="text-4xl">📱</div>
              <h3 className="font-semibold text-zinc-900">QR Code</h3>
              <p className="text-sm text-zinc-600">
                Générez un QR code que vos clients scannent directement depuis
                votre comptoir.
              </p>
            </div>
            <div className="text-center space-y-3">
              <div className="text-4xl">🤖</div>
              <h3 className="font-semibold text-zinc-900">IA intégrée</h3>
              <p className="text-sm text-zinc-600">
                L&apos;IA suggère des récompenses et rédige vos messages
                adaptés à votre commerce.
              </p>
            </div>
            <div className="text-center space-y-3">
              <div className="text-4xl">🔒</div>
              <h3 className="font-semibold text-zinc-900">Sécurisé</h3>
              <p className="text-sm text-zinc-600">
                Token JWT à usage unique, rate limiting, et validation côté
                serveur.
              </p>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="bg-white border-t border-zinc-200 py-16">
          <div className="max-w-5xl mx-auto px-6 text-center space-y-8">
            <h2 className="text-2xl font-bold text-zinc-900">
              Pour tous les commerces
            </h2>
            <div className="flex flex-wrap justify-center gap-4">
              {[
                { emoji: "🍽️", label: "Restaurant" },
                { emoji: "☕", label: "Café" },
                { emoji: "🥐", label: "Boulangerie" },
                { emoji: "💅", label: "Beauté" },
                { emoji: "✂️", label: "Coiffeur" },
                { emoji: "🍕", label: "Pizzeria" },
              ].map((cat) => (
                <div
                  key={cat.label}
                  className="px-5 py-3 rounded-xl bg-zinc-50 border border-zinc-200 text-sm"
                >
                  <span className="mr-2">{cat.emoji}</span>
                  {cat.label}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 py-8">
        <div className="max-w-5xl mx-auto px-6 text-center text-sm text-zinc-400">
          ReviewReward — Fidélisez vos clients
        </div>
      </footer>
    </div>
  );
}
