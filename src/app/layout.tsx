import type { Metadata } from "next";
import Providers from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReviewReward — Fidélisez vos clients avec un jeu de cartes",
  description:
    "Créez un jeu de cartes à gratter personnalisé pour votre commerce et fidélisez vos clients avec des récompenses engageantes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
