export interface ThemeConfig {
  preset: string;
  bg: string;
  cardBack: string;
  cardBackPattern: string;
  primary: string;
  accent: string;
  text: string;
  subtext: string;
  font: string;
  btnBg: string;
  btnText: string;
  cardRarityCommon: string;
  cardRarityRare: string;
  cardRarityLegendary: string;
  grainOpacity: number;
}

export const THEME_PRESETS: Record<string, ThemeConfig> = {
  brasserie: {
    preset: "brasserie",
    bg: "linear-gradient(135deg, #1B4332 0%, #2D6A4F 100%)",
    cardBack: "#1B4332",
    cardBackPattern: "lines",
    primary: "#B8860B",
    accent: "#DAA520",
    text: "#F5F0E8",
    subtext: "#C4B99A",
    font: "Playfair Display",
    btnBg: "#B8860B",
    btnText: "#FFFFFF",
    cardRarityCommon: "#2D6A4F",
    cardRarityRare: "#B8860B",
    cardRarityLegendary:
      "linear-gradient(135deg, #DAA520 0%, #FFD700 50%, #B8860B 100%)",
    grainOpacity: 0.08,
  },
  japonais: {
    preset: "japonais",
    bg: "linear-gradient(180deg, #F5F0E8 0%, #E8E0D0 100%)",
    cardBack: "#1A1A2E",
    cardBackPattern: "dots",
    primary: "#1A1A2E",
    accent: "#C0392B",
    text: "#1A1A2E",
    subtext: "#5C5C5C",
    font: "Noto Serif JP",
    btnBg: "#1A1A2E",
    btnText: "#F5F0E8",
    cardRarityCommon: "#1A1A2E",
    cardRarityRare: "#C0392B",
    cardRarityLegendary:
      "linear-gradient(135deg, #C0392B 0%, #E74C3C 50%, #1A1A2E 100%)",
    grainOpacity: 0.04,
  },
  beaute: {
    preset: "beaute",
    bg: "linear-gradient(135deg, #F8E1E7 0%, #FDF0F3 100%)",
    cardBack: "#E8B4B8",
    cardBackPattern: "dots",
    primary: "#D4728C",
    accent: "#E8B4B8",
    text: "#2C1320",
    subtext: "#7A5A6A",
    font: "Cormorant Garamond",
    btnBg: "#D4728C",
    btnText: "#FFFFFF",
    cardRarityCommon: "#E8B4B8",
    cardRarityRare: "#D4728C",
    cardRarityLegendary:
      "linear-gradient(135deg, #E8B4B8 0%, #FFB6C1 50%, #D4728C 100%)",
    grainOpacity: 0.03,
  },
  boulangerie: {
    preset: "boulangerie",
    bg: "linear-gradient(135deg, #FDF6E3 0%, #F0E6D0 100%)",
    cardBack: "#4A2C17",
    cardBackPattern: "wood",
    primary: "#C8A96E",
    accent: "#8B6914",
    text: "#2C1810",
    subtext: "#6B5B4D",
    font: "Playfair Display",
    btnBg: "#4A2C17",
    btnText: "#FDF6E3",
    cardRarityCommon: "#C8A96E",
    cardRarityRare: "#8B6914",
    cardRarityLegendary:
      "linear-gradient(135deg, #C8A96E 0%, #DAA520 50%, #8B6914 100%)",
    grainOpacity: 0.06,
  },
  pizzeria: {
    preset: "pizzeria",
    bg: "linear-gradient(135deg, #FDF6E3 0%, #FCEBD4 100%)",
    cardBack: "#C0392B",
    cardBackPattern: "chevron",
    primary: "#C0392B",
    accent: "#27AE60",
    text: "#2C1810",
    subtext: "#6B5B4D",
    font: "Playfair Display",
    btnBg: "#C0392B",
    btnText: "#FFFFFF",
    cardRarityCommon: "#27AE60",
    cardRarityRare: "#C0392B",
    cardRarityLegendary:
      "linear-gradient(135deg, #C0392B 0%, #E74C3C 50%, #27AE60 100%)",
    grainOpacity: 0.05,
  },
  coiffeur: {
    preset: "coiffeur",
    bg: "linear-gradient(135deg, #0A0A0A 0%, #1A1A1A 100%)",
    cardBack: "#D4AF37",
    cardBackPattern: "lines",
    primary: "#D4AF37",
    accent: "#F5F5F0",
    text: "#F5F5F0",
    subtext: "#A0A0A0",
    font: "DM Serif Display",
    btnBg: "#D4AF37",
    btnText: "#0A0A0A",
    cardRarityCommon: "#333333",
    cardRarityRare: "#D4AF37",
    cardRarityLegendary:
      "linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #B8860B 100%)",
    grainOpacity: 0.1,
  },
  bistrot: {
    preset: "bistrot",
    bg: "linear-gradient(135deg, #1C1C2E 0%, #2A2A40 100%)",
    cardBack: "#C9A96E",
    cardBackPattern: "diamond",
    primary: "#C9A96E",
    accent: "#E8D5B5",
    text: "#F0EDE8",
    subtext: "#A0A0B0",
    font: "Playfair Display",
    btnBg: "#C9A96E",
    btnText: "#1C1C2E",
    cardRarityCommon: "#2A2A40",
    cardRarityRare: "#C9A96E",
    cardRarityLegendary:
      "linear-gradient(135deg, #C9A96E 0%, #FFD700 50%, #B8860B 100%)",
    grainOpacity: 0.07,
  },
  luxe: {
    preset: "luxe",
    bg: "linear-gradient(135deg, #0D0D0D 0%, #1A1A2E 100%)",
    cardBack: "#1A1A2E",
    cardBackPattern: "lines",
    primary: "#C9A96E",
    accent: "#E8D5B5",
    text: "#F0EDE8",
    subtext: "#8A8A9A",
    font: "Cormorant Garamond",
    btnBg: "#C9A96E",
    btnText: "#0D0D0D",
    cardRarityCommon: "#1A1A2E",
    cardRarityRare: "#C9A96E",
    cardRarityLegendary:
      "linear-gradient(135deg, #C9A96E 0%, #FFD700 50%, #E8D5B5 100%)",
    grainOpacity: 0.05,
  },
  fun: {
    preset: "fun",
    bg: "linear-gradient(135deg, #667EEA 0%, #764BA2 100%)",
    cardBack: "#764BA2",
    cardBackPattern: "dots",
    primary: "#FFD93D",
    accent: "#FF6B6B",
    text: "#FFFFFF",
    subtext: "#E0D0F0",
    font: "Nunito",
    btnBg: "#FFD93D",
    btnText: "#764BA2",
    cardRarityCommon: "#667EEA",
    cardRarityRare: "#FF6B6B",
    cardRarityLegendary:
      "linear-gradient(135deg, #FFD93D 0%, #FF6B6B 50%, #764BA2 100%)",
    grainOpacity: 0.04,
  },
  minimal: {
    preset: "minimal",
    bg: "linear-gradient(180deg, #FFFFFF 0%, #F8F8F8 100%)",
    cardBack: "#1A1A1A",
    cardBackPattern: "none",
    primary: "#1A1A1A",
    accent: "#666666",
    text: "#1A1A1A",
    subtext: "#888888",
    font: "Inter",
    btnBg: "#1A1A1A",
    btnText: "#FFFFFF",
    cardRarityCommon: "#E0E0E0",
    cardRarityRare: "#1A1A1A",
    cardRarityLegendary:
      "linear-gradient(135deg, #1A1A1A 0%, #444444 50%, #1A1A1A 100%)",
    grainOpacity: 0.02,
  },
};

export function getThemeForCategory(category: string): string {
  const mapping: Record<string, string> = {
    restaurant: "brasserie",
    cafe: "japonais",
    beaute: "beaute",
    coiffeur: "coiffeur",
    boulangerie: "boulangerie",
    pizzeria: "pizzeria",
    barber: "coiffeur",
  };
  return mapping[category] || "minimal";
}
