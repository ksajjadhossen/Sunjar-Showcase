export type Language = "en" | "it";
export const jarImageDirectory = "agrumea_images";
export type AssetPath = `/${typeof jarImageDirectory}/${string}`;
export const tabletopPhoto: AssetPath = "/agrumea_images/jars_table_spread_topview.webp.webp";

type JarIdentity = {
  id: string;
  name: Record<Language, string>;
  printTitle: string;
  paper: string;
  ink: string;
};

type JarDefinition = JarIdentity & {
  photos: readonly AssetPath[];
  prints?: readonly AssetPath[];
};

export type Jar = JarIdentity & {
  photo: AssetPath;
  print?: AssetPath;
};

export function resolveJars(filenames: readonly string[]): Jar[] {
  const available = new Set(filenames.map((name) => `/${jarImageDirectory}/${name}`));

  return jarDefinitions.flatMap(({ photos, prints, ...identity }): Jar[] => {
    const photo = photos.find((path) => available.has(path));
    if (!photo) return [];
    return [{ ...identity, photo, print: prints?.find((path) => available.has(path)) }];
  });
}

export const jarDefinitions: readonly JarDefinition[] = [
  {
    id: "orange",
    name: { en: "Orange marmalade", it: "Marmellata di arance" },
    printTitle: "ARANCE",
    paper: "#f48e2b",
    ink: "#702d1d",
    photos: ["/agrumea_images/01_arancia_400x643.png"],
    prints: ["/agrumea_images/arance_marmellata_label_240g.webp.webp"],
  },
  {
    id: "onion",
    name: { en: "Sweet and sour onions", it: "Cipolla in agrodolce" },
    printTitle: "Cipolla in Agrodolce",
    paper: "#edb49b",
    ink: "#7c342a",
    photos: ["/agrumea_images/04_cipolla_640x1029.png"],
    prints: ["/agrumea_images/07_cipolla_in_agrodolce_1600x607.jpg"],
  },
  {
    id: "almond",
    name: { en: "Almond spread", it: "Crema di mandorle" },
    printTitle: "Mennulata",
    paper: "#eed4b5",
    ink: "#65422d",
    photos: ["/agrumea_images/15_mandorla_640x1029.png", "/agrumea_images/17_ahvhfaeqx7_ewdi_mandorla_400x643.png"],
    prints: ["/agrumea_images/15_mandorla_1600x607.jpg"],
  },
  {
    id: "green-pesto",
    name: { en: "Pistachio pesto", it: "Pesto di pistacchio" },
    printTitle: "Smeraldo",
    paper: "#d5db9e",
    ink: "#364935",
    photos: ["/agrumea_images/33_pesto_400x643.png", "/agrumea_images/27_pesto_1080x1737.png"],
    prints: ["/agrumea_images/34_pesto_verde_1600x607.jpg", "/agrumea_images/30_pesto_1600x607.webp"],
  },
  {
    id: "red-pesto",
    name: { en: "Iblean red pesto", it: "Pesto rosso ibleo" },
    printTitle: "Pesto Rosso",
    paper: "#f3bb95",
    ink: "#871e1c",
    photos: ["/agrumea_images/19_pesto_rosso_400x643.png", "/agrumea_images/24_pesto_rosso_995x1600.webp"],
    prints: ["/agrumea_images/18_pesto_rosso_1600x607.webp", "/agrumea_images/25_pesto_rosso_1600x607.jpg"],
  },
  {
    id: "strawberry",
    name: { en: "Strawberry and goji jam", it: "Confettura di fragole e goji" },
    printTitle: "FRAGOLE",
    paper: "#eb9796",
    ink: "#7c2034",
    photos: ["/agrumea_images/09_fragola_400x643.png", "/agrumea_images/09_fragole_400x643.png"],
    prints: ["/agrumea_images/08_fragola_1600x607.webp"],
  },
  {
    id: "caponata",
    name: { en: "Sicilian caponata", it: "Caponata siciliana" },
    printTitle: "Sinfonia Barocca",
    paper: "#e6b4ce",
    ink: "#4f254d",
    photos: ["/agrumea_images/03_caponata_400x643.png", "/agrumea_images/02_caponata_1080x1737.png", "/agrumea_images/37_sino_640x1029.png"],
    prints: ["/agrumea_images/02_caponata_1600x733.jpg", "/agrumea_images/03_caponata_1600x608.jpg"],
  },
  {
    id: "pear",
    name: { en: "Pear and cinnamon jam", it: "Confettura di pere e cannella" },
    printTitle: "Pere e Cannella",
    paper: "#e1d480",
    ink: "#355237",
    photos: ["/agrumea_images/25_perae_640x1029.png", "/agrumea_images/32_pera_995x1600.webp"],
    prints: ["/agrumea_images/27_pera_1600x607.webp", "/agrumea_images/33_pera_1600x607.jpg"],
  },
  {
    id: "pistachio",
    name: { en: "Pistachio spread", it: "Crema di pistacchio" },
    printTitle: "Crema di Pistacchio",
    paper: "#c8d4a6",
    ink: "#304923",
    photos: ["/agrumea_images/17_pistacchio_jar2_400x643.png"],
  },
  {
    id: "mulberry",
    name: { en: "Black mulberry jam", it: "Confettura di gelsi neri" },
    printTitle: "Gelsi Neri",
    paper: "#b8b9d2",
    ink: "#322c52",
    photos: ["/agrumea_images/13_gelsi_400x643.png", "/agrumea_images/13_gelsi_828x1331.png"],
    prints: ["/agrumea_images/12_gelsi_1600x607.webp"],
  },
];

