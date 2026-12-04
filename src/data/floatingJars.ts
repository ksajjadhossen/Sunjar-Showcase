export type Language = "en" | "it";

type Translation = Record<Language, string>;
type JarPath = `/agrumea_images/${string}`;

export type FloatingJar = {
  id: string;
  title: readonly [string, string?];
  name: Translation;
  notes: Translation;
  labelDetail: string;
  paper: string;
  accent: string;
  ink: string;
  imageCandidates: readonly JarPath[];
};

export type DisplayJar = Omit<FloatingJar, "imageCandidates"> & { src: JarPath };

export const floatingJars: readonly FloatingJar[] = [
  {
    id: "caponata",
    title: ["Sinfonia", "Barocca"],
    name: { en: "Sicilian Caponata", it: "Caponata Siciliana" },
    notes: { en: "Aubergine, capers and sweet vinegar.", it: "Melanzane, capperi e aceto dolce." },
    labelDetail: "Caponata Siciliana",
    paper: "#e8b6ce",
    accent: "#b34774",
    ink: "#431c3c",
    imageCandidates: ["/agrumea_images/03_caponata_400x643.png", "/agrumea_images/02_caponata_1080x1737.png", "/agrumea_images/37_sino_640x1029.png"],
  },
  {
    id: "red-pesto",
    title: ["Pesto Rosso", "Ibleo"],
    name: { en: "Iblean Red Pesto", it: "Pesto Rosso Ibleo" },
    notes: { en: "Sun-dried tomato and savoury depth.", it: "Pomodoro secco e sapore intenso." },
    labelDetail: "Pesto Ibleo",
    paper: "#f5ad81",
    accent: "#e35d34",
    ink: "#752516",
    imageCandidates: ["/agrumea_images/19_pesto_rosso_400x643.png", "/agrumea_images/24_pesto_rosso_995x1600.webp"],
  },
  {
    id: "orange",
    title: ["Arance"],
    name: { en: "Orange Marmalade", it: "Marmellata di Arance" },
    notes: { en: "Bright citrus and bittersweet peel.", it: "Agrumi vivaci e scorza agrodolce." },
    labelDetail: "Marmellata di Arance",
    paper: "#f2cc72",
    accent: "#e78443",
    ink: "#6a3519",
    imageCandidates: ["/agrumea_images/01_arancia_400x643.png"],
  },
  {
    id: "strawberries",
    title: ["Fragole"],
    name: { en: "Strawberry & Goji Jam", it: "Confettura di Fragole e Goji" },
    notes: { en: "Ripe berries with a bright, tart finish.", it: "Frutti maturi e un finale acidulo." },
    labelDetail: "Confettura extra e bacche di goji",
    paper: "#e98d8a",
    accent: "#c53649",
    ink: "#651529",
    imageCandidates: ["/agrumea_images/09_fragola_400x643.png", "/agrumea_images/09_fragole_400x643.png"],
  },
  {
    id: "mulberries",
    title: ["Gelsi", "Neri"],
    name: { en: "Black Mulberry Jam", it: "Confettura di Gelsi Neri" },
    notes: { en: "Dark berries and gentle acidity.", it: "Frutti scuri e acidità delicata." },
    labelDetail: "Confettura extra",
    paper: "#b7b7da",
    accent: "#7779a8",
    ink: "#302747",
    imageCandidates: ["/agrumea_images/13_gelsi_400x643.png", "/agrumea_images/13_gelsi_828x1331.png"],
  },
  {
    id: "almond",
    title: ["Mennulata"],
    name: { en: "Almond Spread", it: "Crema di Mandorle" },
    notes: { en: "Silky sweet almond.", it: "Mandorla dolce e vellutata." },
    labelDetail: "Crema di Mandorle",
    paper: "#f4d7b6",
    accent: "#c69077",
    ink: "#603624",
    imageCandidates: ["/agrumea_images/15_mandorla_640x1029.png", "/agrumea_images/17_ahvhfaeqx7_ewdi_mandorla_400x643.png"],
  },
  {
    id: "pear",
    title: ["Pere", "e Cannella"],
    name: { en: "Pear & Cinnamon Jam", it: "Confettura di Pere e Cannella" },
    notes: { en: "Mellow pear and warm cinnamon.", it: "Pera delicata e cannella calda." },
    labelDetail: "Confettura extra di Pere",
    paper: "#dfd27d",
    accent: "#a69f54",
    ink: "#3d4329",
    imageCandidates: ["/agrumea_images/25_perae_640x1029.png", "/agrumea_images/32_pera_995x1600.webp"],
  },
  {
    id: "green-pesto",
    title: ["Smeraldo"],
    name: { en: "Pistachio Pesto", it: "Pesto di Pistacchio" },
    notes: { en: "Earthy pistachio and a savoury finish.", it: "Pistacchio terroso e finale sapido." },
    labelDetail: "Pesto di Pistacchio",
    paper: "#d1dca1",
    accent: "#95ae57",
    ink: "#344d25",
    imageCandidates: ["/agrumea_images/33_pesto_400x643.png", "/agrumea_images/27_pesto_1080x1737.png"],
  },
  {
    id: "onion",
    title: ["Cipolla", "in Agrodolce"],
    name: { en: "Sweet & Sour Onions", it: "Cipolla in Agrodolce" },
    notes: { en: "Mellow onion and a tangy finish.", it: "Cipolla delicata e finale acidulo." },
    labelDetail: "Cipolla in Agrodolce",
    paper: "#f1bf9d",
    accent: "#dc8354",
    ink: "#682a1c",
    imageCandidates: ["/agrumea_images/04_cipolla_640x1029.png"],
  },
];

export const farmLinks = [
  { label: { en: "Production", it: "Produzione" }, path: "/produzione" },
  { label: { en: "Experience", it: "Esperienze" }, path: "/experience" },
  { label: { en: "About", it: "Chi siamo" }, path: "/chi-siamo" },
  { label: { en: "Contacts", it: "Contatti" }, path: "/contatti" },
];

export function farmUrl(path: string, language: Language) {
  return `https://www.agrumeafarm.it${language === "en" ? "/en" : ""}${path}`;
}

export const shopUrl = "https://www.riblo.it/agrumea-farm/";

