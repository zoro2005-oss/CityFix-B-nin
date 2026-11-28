// Données complètes des villes du Bénin avec coordonnées GPS et quartiers

export interface CityLocation {
  name: string;
  lat: number;
  lng: number;
  neighborhoods?: string[];
}

// Coordonnées GPS des principales villes du Bénin avec leurs quartiers
export const BENIN_CITIES: Record<string, CityLocation> = {
  "Cotonou": { 
    name: "Cotonou",
    lat: 6.3654, 
    lng: 2.4183,
    neighborhoods: ["Ganhi", "Jonquet", "Patte d'Oie", "Haie Vive", "Akpakpa", "Cadjehoun", "Fidjrossè", "Kpota", "Agla", "Sèmè", "Lac Nokoué"]
  },
  "Porto-Novo": { 
    name: "Porto-Novo",
    lat: 6.4969, 
    lng: 2.6289,
    neighborhoods: ["Centre-ville", "Djougou", "Houeyogbé", "Kpandji", "Tokpota", "Zoungbomè"]
  },
  "Abomey-Calavi": { 
    name: "Abomey-Calavi",
    lat: 6.4489, 
    lng: 2.3519,
    neighborhoods: ["Calavi Centre", "Godomey", "Kouto", "Zinli", "Togoudo", "Acrobate"]
  },
  "Parakou": { 
    name: "Parakou",
    lat: 9.3372, 
    lng: 2.6303,
    neighborhoods: ["Centre-ville", "Banikoura", "Pétréma", "Guéma", "Kpéra"]
  },
  "Bohicon": { 
    name: "Bohicon",
    lat: 7.1781, 
    lng: 2.0669,
    neighborhoods: ["Centre-ville", "Agodji", "Kpanrou", "Savé", "Doko"]
  },
  "Ouidah": { 
    name: "Ouidah",
    lat: 6.3686, 
    lng: 2.0853,
    neighborhoods: ["Centre-ville", "Gbada", "Houémè", "Savi"]
  },
  "Abomey": { 
    name: "Abomey",
    lat: 7.1828, 
    lng: 1.9911,
    neighborhoods: ["Centre-ville", "Aguékon", "Canã", "Zomai"]
  },
  "Natitingou": { 
    name: "Natitingou",
    lat: 10.3158, 
    lng: 1.3797,
    neighborhoods: ["Centre-ville", "Perma", "Korontière"]
  },
  "Djougou": { 
    name: "Djougou",
    lat: 9.7086, 
    lng: 1.6658,
    neighborhoods: ["Centre-ville", "Djougou II", "Djougou III"]
  },
  "Lokossa": { 
    name: "Lokossa",
    lat: 6.6389, 
    lng: 1.7167,
    neighborhoods: ["Centre-ville", "Gbakpodji", "Assahoé"]
  },
  "Kandi": { 
    name: "Kandi",
    lat: 11.1342, 
    lng: 2.9386,
    neighborhoods: ["Centre-ville", "Djoulouro", "Founougo"]
  },
  "Dassa-Zoumè": { 
    name: "Dassa-Zoumè",
    lat: 7.7597, 
    lng: 2.1886,
    neighborhoods: ["Centre-ville", "Ouèssè", "Paouignan"]
  },
  "Savalou": { 
    name: "Savalou",
    lat: 7.9264, 
    lng: 1.9736,
    neighborhoods: ["Centre-ville", "Aklampa"]
  },
  "Athiémé": { 
    name: "Athiémé",
    lat: 6.5833, 
    lng: 1.7833,
    neighborhoods: ["Centre-ville", "Dékanmey"]
  },
  "Aplahoué": { 
    name: "Aplahoué",
    lat: 6.8378, 
    lng: 1.6528,
    neighborhoods: ["Centre-ville", "Djakpa"]
  },
  "Allada": { 
    name: "Allada",
    lat: 6.6719, 
    lng: 2.1461,
    neighborhoods: ["Centre-ville", "Arcon", "Tohoue"]
  },
  "Aguégués": { 
    name: "Aguégués",
    lat: 6.4667, 
    lng: 2.6167,
    neighborhoods: ["Centre-ville", "Vekky"]
  },
  "Akpro-Missérété": { 
    name: "Akpro-Missérété",
    lat: 6.4167, 
    lng: 2.5,
    neighborhoods: ["Centre-ville", "Missérété"]
  },
  "Avrankou": { 
    name: "Avrankou",
    lat: 6.4667, 
    lng: 2.5833,
    neighborhoods: ["Centre-ville", "Ouando"]
  },
  "Adjarra": { 
    name: "Adjarra",
    lat: 6.4667, 
    lng: 2.65,
    neighborhoods: ["Centre-ville"]
  },
  "Adjohoun": { 
    name: "Adjohoun",
    lat: 6.5167, 
    lng: 2.6833,
    neighborhoods: ["Centre-ville", "Damè"]
  },
  "Bonou": { 
    name: "Bonou",
    lat: 6.5, 
    lng: 2.6,
    neighborhoods: ["Centre-ville", "Gbo"]
  },
  "Dangbo": { 
    name: "Dangbo",
    lat: 6.45, 
    lng: 2.55,
    neighborhoods: ["Centre-ville", "Sowonou"]
  },
  "Pobè": { 
    name: "Pobè",
    lat: 6.9167, 
    lng: 2.6667,
    neighborhoods: ["Centre-ville", "Onklo"]
  },
  "Kétou": { 
    name: "Kétou",
    lat: 7.3667, 
    lng: 2.6,
    neighborhoods: ["Centre-ville"]
  },
  "Sakété": { 
    name: "Sakété",
    lat: 6.7333, 
    lng: 2.65,
    neighborhoods: ["Centre-ville", "Ifangni"]
  },
  "Ifangni": { 
    name: "Ifangni",
    lat: 6.7333, 
    lng: 2.8833,
    neighborhoods: ["Centre-ville"]
  },
  "Adja-Ouèrè": { 
    name: "Adja-Ouèrè",
    lat: 6.9167, 
    lng: 2.8,
    neighborhoods: ["Centre-ville"]
  },
  "Tchaourou": { 
    name: "Tchaourou",
    lat: 8.9167, 
    lng: 2.6,
    neighborhoods: ["Centre-ville"]
  },
  "Bembèrèkè": { 
    name: "Bembèrèkè",
    lat: 10.2167, 
    lng: 2.6667,
    neighborhoods: ["Centre-ville"]
  },
  "Kalalé": { 
    name: "Kalalé",
    lat: 10.6333, 
    lng: 2.8,
    neighborhoods: ["Centre-ville"]
  },
  "N'Dali": { 
    name: "N'Dali",
    lat: 9.0333, 
    lng: 2.7,
    neighborhoods: ["Centre-ville"]
  },
  "Sinendé": { 
    name: "Sinendé",
    lat: 10.4167, 
    lng: 2.5,
    neighborhoods: ["Centre-ville"]
  },
  "Pèrèrè": { 
    name: "Pèrèrè",
    lat: 9.5333, 
    lng: 2.8,
    neighborhoods: ["Centre-ville"]
  },
  "Bassila": { 
    name: "Bassila",
    lat: 9.0833, 
    lng: 1.6667,
    neighborhoods: ["Centre-ville"]
  },
  "Copargo": { 
    name: "Copargo",
    lat: 9.7, 
    lng: 1.8167,
    neighborhoods: ["Centre-ville"]
  },
  "Ouaké": { 
    name: "Ouaké",
    lat: 9.4, 
    lng: 1.5167,
    neighborhoods: ["Centre-ville"]
  },
  "Tanguiéta": { 
    name: "Tanguiéta",
    lat: 10.6167, 
    lng: 1.2,
    neighborhoods: ["Centre-ville"]
  },
  "Boukoumbé": { 
    name: "Boukoumbé",
    lat: 10.2833, 
    lng: 1.4,
    neighborhoods: ["Centre-ville"]
  },
  "Matéri": { 
    name: "Matéri",
    lat: 10.7333, 
    lng: 1.5,
    neighborhoods: ["Centre-ville"]
  },
  "Kérou": { 
    name: "Kérou",
    lat: 10.0833, 
    lng: 1.3167,
    neighborhoods: ["Centre-ville"]
  },
  "Kouandé": { 
    name: "Kouandé",
    lat: 10.3167, 
    lng: 1.7333,
    neighborhoods: ["Centre-ville"]
  },
  "Péhunco": { 
    name: "Péhunco",
    lat: 10.1167, 
    lng: 1.6,
    neighborhoods: ["Centre-ville"]
  },
  "Toucountouna": { 
    name: "Toucountouna",
    lat: 10.3, 
    lng: 1.4,
    neighborhoods: ["Centre-ville"]
  },
  "Cové": { 
    name: "Cové",
    lat: 7.2, 
    lng: 2.2,
    neighborhoods: ["Centre-ville"]
  },
  "Djidja": { 
    name: "Djidja",
    lat: 6.9833, 
    lng: 2.1333,
    neighborhoods: ["Centre-ville"]
  },
  "Za-Kpota": { 
    name: "Za-Kpota",
    lat: 7.0833, 
    lng: 2.0,
    neighborhoods: ["Centre-ville"]
  },
  "Agbangnizoun": { 
    name: "Agbangnizoun",
    lat: 7.25, 
    lng: 2.1,
    neighborhoods: ["Centre-ville"]
  },
  "Ouinhi": { 
    name: "Ouinhi",
    lat: 7.0833, 
    lng: 2.2,
    neighborhoods: ["Centre-ville"]
  },
  "Zogbodomey": { 
    name: "Zogbodomey",
    lat: 7.05, 
    lng: 2.05,
    neighborhoods: ["Centre-ville"]
  },
  "Zangnanado": { 
    name: "Zangnanado",
    lat: 7.15, 
    lng: 2.15,
    neighborhoods: ["Centre-ville"]
  },
  "Dogbo": { 
    name: "Dogbo",
    lat: 6.8, 
    lng: 1.75,
    neighborhoods: ["Centre-ville"]
  },
  "Djakotomey": { 
    name: "Djakotomey",
    lat: 6.8333, 
    lng: 1.8167,
    neighborhoods: ["Centre-ville"]
  },
  "Klouékanmè": { 
    name: "Klouékanmè",
    lat: 6.7667, 
    lng: 1.8833,
    neighborhoods: ["Centre-ville"]
  },
  "Lalo": { 
    name: "Lalo",
    lat: 6.9, 
    lng: 1.7333,
    neighborhoods: ["Centre-ville"]
  },
  "Toviklin": { 
    name: "Toviklin",
    lat: 6.8667, 
    lng: 1.9,
    neighborhoods: ["Centre-ville"]
  },
  "Comè": { 
    name: "Comè",
    lat: 6.6, 
    lng: 1.8,
    neighborhoods: ["Centre-ville"]
  },
  "Bopa": { 
    name: "Bopa",
    lat: 6.5833, 
    lng: 1.8667,
    neighborhoods: ["Centre-ville"]
  },
  "Grand-Popo": { 
    name: "Grand-Popo",
    lat: 6.4167, 
    lng: 1.85,
    neighborhoods: ["Centre-ville"]
  },
  "Houéyogbé": { 
    name: "Houéyogbé",
    lat: 6.5333, 
    lng: 1.9,
    neighborhoods: ["Centre-ville"]
  },
  "Mono": { 
    name: "Mono",
    lat: 6.55, 
    lng: 1.8833,
    neighborhoods: ["Centre-ville"]
  },
  "Toffo": { 
    name: "Toffo",
    lat: 6.8, 
    lng: 2.15,
    neighborhoods: ["Centre-ville"]
  },
  "Zè": { 
    name: "Zè",
    lat: 6.5833, 
    lng: 2.2,
    neighborhoods: ["Centre-ville"]
  },
  "Sô-Ava": { 
    name: "Sô-Ava",
    lat: 6.5167, 
    lng: 2.3,
    neighborhoods: ["Centre-ville"]
  },
  "Tori-Bossito": { 
    name: "Tori-Bossito",
    lat: 6.6833, 
    lng: 2.0167,
    neighborhoods: ["Centre-ville"]
  },
  "Kpomassè": { 
    name: "Kpomassè",
    lat: 6.5667, 
    lng: 2.0,
    neighborhoods: ["Centre-ville"]
  },
  "Ouèssè": { 
    name: "Ouèssè",
    lat: 8.0833, 
    lng: 2.4167,
    neighborhoods: ["Centre-ville"]
  },
  "Glazoué": { 
    name: "Glazoué",
    lat: 7.7667, 
    lng: 2.15,
    neighborhoods: ["Centre-ville"]
  },
  "Bantè": { 
    name: "Bantè",
    lat: 7.9, 
    lng: 2.3,
    neighborhoods: ["Centre-ville"]
  },
  "Savé": { 
    name: "Savé",
    lat: 8.0333, 
    lng: 2.4833,
    neighborhoods: ["Centre-ville"]
  },
  "Dasso": { 
    name: "Dasso",
    lat: 6.8833, 
    lng: 2.3167,
    neighborhoods: ["Centre-ville"]
  },
  "Missérété": { 
    name: "Missérété",
    lat: 6.4167, 
    lng: 2.5,
    neighborhoods: ["Centre-ville"]
  },
};

// Liste des villes pour les selects
export const CITIES_LIST = Object.keys(BENIN_CITIES);
