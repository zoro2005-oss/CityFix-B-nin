// Départements et communes du Bénin
export const BENIN_DEPARTMENTS = [
  "Atacora",
  "Atlantique",
  "Borgou",
  "Collines",
  "Couffo",
  "Donga",
  "Littoral",
  "Mono",
  "Ouémé",
  "Plateau",
  "Zou",
] as const;

export type BeninDepartment = (typeof BENIN_DEPARTMENTS)[number];

export const BENIN_COMMUNES: Record<BeninDepartment, string[]> = {
  Atacora: ["Natitingou", "Tanguiéta", "Boukoumbé", "Kérou", "Kouandé", "Péhunco", "Djougou", "Copargo", "Ouaké", "Bassila", "Cobly", "Matéri", "Toucountouna"],
  Atlantique: ["Allada", "Kpomassè", "Ouidah", "Tori-Bossito", "Toffo", "Zè", "Abomey-Calavi", "Sô-Ava"],
  Borgou: ["Parakou", "Tchaourou", "N'Dali", "Bembèrèkè", "Kalalé", "Pèrèrè", "Sinendé", "Bantè", "Dassa-Zoumè", "Glazoué", "Savalou", "Savé"],
  Collines: ["Dassa-Zoumè", "Glazoué", "Savalou", "Savé", "Bantè", "Ouèssè"],
  Couffo: ["Aplahoué", "Djakotomey", "Dogbo", "Klouékanmè", "Lalo", "Toviklin"],
  Donga: ["Djougou", "Bassila", "Copargo", "Ouaké"],
  Littoral: ["Cotonou"],
  Mono: ["Lokossa", "Athiémé", "Bopa", "Comè", "Grand-Popo", "Houéyogbé", "Mono"],
  Ouémé: ["Porto-Novo", "Adjarra", "Adjohoun", "Aguégués", "Akpro-Missérété", "Avrankou", "Bonou", "Dangbo", "Dasso", "Kétou", "Missérété", "Pobè", "Sakété"],
  Plateau: ["Pobè", "Adja-Ouèrè", "Kétou", "Ifangni", "Sakété"],
  Zou: ["Abomey", "Agbangnizoun", "Bohicon", "Cové", "Djidja", "Ouinhi", "Za-Kpota", "Zangnanado", "Zogbodomey"],
};

// Catégories pour les dirigeants (basées sur les catégories de signalement)
export const DIRECTOR_CATEGORIES = [
  { value: "road", label: "Routes et infrastructures routières", icon: "🛣️" },
  { value: "lighting", label: "Éclairage public", icon: "💡" },
  { value: "flood", label: "Gestion des inondations", icon: "🌊" },
  { value: "waste", label: "Gestion des déchets", icon: "🗑️" },
  { value: "traffic", label: "Signalisation routière", icon: "🚦" },
  { value: "water", label: "Distribution d'eau", icon: "💧" },
  { value: "electricity", label: "Distribution électrique", icon: "⚡" },
  { value: "infrastructure", label: "Infrastructures publiques", icon: "🏗️" },
] as const;

export type DirectorCategory = (typeof DIRECTOR_CATEGORIES)[number]["value"];
