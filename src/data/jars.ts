export type Language = "en" | "it";
type Localized = Record<Language, string>;
type AssetPath = `/agrumea_images/${string}`;

export const tabletopPhoto: AssetPath = "/agrumea_images/jars_table_spread_topview.webp.webp";

export type Jar = {
  slug: string;
  name: Localized;
  displayTitleLines: Record<Language, readonly [string, string]>;
  categoryLabel: Localized;
  originLabel: Localized;
  image: AssetPath;
  showcaseTilt: number;
  label: {
    src: AssetPath;
    title: string;
    paper: string;
    frontCenter: number;
    repeatWidth: number;
  };
  description: Localized;
  ingredients: Localized;
  allergens: { contains?: Localized; mayContain: Localized };
  origin: Localized;
  usefulTips: Localized;
  weights: readonly number[];
  storage: { shelfLifeMonths: number; handling: Localized };
};

const originLabel = { en: "Made in Sicily – Italy", it: "Prodotto in Sicilia – Italia" };
const categories = {
  preserves: { en: "Marmalades & jams", it: "Marmellate e confetture" },
  spreads: { en: "Sweet spreads", it: "Creme spalmabili" },
  savory: { en: "Savory preserves", it: "Conserve salate" },
};
const preserveWeights = [240, 1200] as const;
const savoryWeights = [190, 1000, 3000] as const;
const storageHandling = {
  en: "Keep away from heat and direct sunlight. Refrigerate after opening and use within 3–4 days.",
  it: "Tenere lontano dal calore e dalla luce diretta. Dopo l’apertura conservare in frigorifero e consumare entro 3–4 giorni.",
};
const preserveStorage = { shelfLifeMonths: 36, handling: storageHandling };
const packageTraceAllergens = {
  en: "Cereals containing gluten, soy, milk, mustard, sesame, tree nuts, lupin and peanuts.",
  it: "Cereali contenenti glutine, soia, latte, senape, sesamo, frutta a guscio, lupini e arachidi.",
};
const savoryTraceAllergens = {
  en: "Gluten, soy, sesame, other tree nuts, lupin and peanuts.",
  it: "Glutine, soia, sesamo, altra frutta a guscio, lupini e arachidi.",
};

export const detailCopy = {
  en: {
    back: "Back to Showcase",
    details: "Product details",
    ingredients: "Ingredients",
    contains: "Contains",
    mayContain: "May contain",
    usefulTips: "Useful tips",
    weights: "Available weights",
    storage: "Shelf life",
    months: "months",
  },
  it: {
    back: "Torna alla vetrina",
    details: "Dettagli del prodotto",
    ingredients: "Ingredienti",
    contains: "Contiene",
    mayContain: "Può contenere",
    usefulTips: "Consigli utili",
    weights: "Pesi disponibili",
    storage: "Conservazione",
    months: "mesi",
  },
} as const;

export const jars: readonly Jar[] = [
  {
    slug: "orange-marmalade",
    showcaseTilt: -6,
    name: { en: "Orange marmalade", it: "Marmellata di arance" },
    displayTitleLines: { en: ["Orange", "marmalade"], it: ["Marmellata", "di arance"] },
    categoryLabel: categories.preserves,
    originLabel,
    image: "/agrumea_images/01_arancia_400x643.png",
    label: {
      src: "/agrumea_images/arance_marmellata_label_240g.webp.webp",
      title: "Arance a fette",
      paper: "#f48e2b",
      frontCenter: 0.5,
      repeatWidth: 2.59,
    },
    weights: preserveWeights,
    storage: preserveStorage,
    description: {
      en: "Bright orange pulp, tender slices of peel and a gently bitter finish.",
      it: "Polpa d’arancia vivace, morbide fettine di scorza e un finale leggermente amaro.",
    },
    ingredients: {
      en: "Oranges (pulp and sliced peel), sugar, lemon juice, pectin (gelling agent).",
      it: "Arance (polpa e scorza a fette), zucchero, succo di limone, pectina (gelificante).",
    },
    allergens: { mayContain: packageTraceAllergens },
    origin: {
      en: "Agrumea Farm began with a citrus grove in Floridia, near Syracuse. This marmalade keeps that fruit at the center, with slices of peel preserved alongside the pulp.",
      it: "Agrumea Farm nasce da un agrumeto a Floridia, vicino a Siracusa. In questa marmellata il frutto resta protagonista, con fettine di scorza conservate insieme alla polpa.",
    },
    usefulTips: {
      en: "Spread over buttered toast or spoon beside a wedge of aged pecorino.",
      it: "Da spalmare sul pane tostato con burro o da servire accanto al pecorino stagionato.",
    },
  },
  {
    slug: "sweet-and-sour-onions",
    showcaseTilt: 3,
    name: { en: "Sweet and sour onions", it: "Cipolla in agrodolce" },
    displayTitleLines: { en: ["Sweet & sour", "onions"], it: ["Cipolla", "in agrodolce"] },
    categoryLabel: categories.savory,
    originLabel,
    image: "/agrumea_images/04_cipolla_640x1029.png",
    label: {
      src: "/agrumea_images/07_cipolla_in_agrodolce_1600x607.jpg",
      title: "Cipolla in Agrodolce",
      paper: "#d37341",
      frontCenter: 0.5,
      repeatWidth: 2.37,
    },
    weights: savoryWeights,
    storage: preserveStorage,
    description: {
      en: "Tender onions with a bright vinegar bite, mellow raisins and a hint of mint.",
      it: "Cipolle tenere, con la freschezza dell’aceto, la dolcezza dell’uvetta e un accenno di menta.",
    },
    ingredients: {
      en: "Onions (76%), extra-virgin olive oil, pine nuts, salt, sultanas, balsamic vinegar, white wine vinegar (contains sulfites), fresh mint, sugar.",
      it: "Cipolle (76%), olio extravergine di oliva, pinoli, sale, uva sultanina, aceto balsamico, aceto di vino bianco (contiene solfiti), menta fresca, zucchero.",
    },
    // The supplied onion print has a pesto ingredient panel. Use the producer's onion listing.
    allergens: {
      contains: { en: "Pine nuts and sulfites.", it: "Pinoli e solfiti." },
      mayContain: savoryTraceAllergens,
    },
    origin: {
      en: "Made in Floridia, this preserve follows the Sicilian tradition of agrodolce, where vinegar balances the sweetness of vegetables.",
      it: "Preparata a Floridia, questa conserva segue la tradizione siciliana dell’agrodolce, in cui l’aceto bilancia la dolcezza degli ortaggi.",
    },
    usefulTips: {
      en: "Spoon onto warm focaccia or pair with salumi and a firm cheese.",
      it: "Da gustare sulla focaccia calda o con salumi e formaggi a pasta dura.",
    },
  },
  {
    slug: "almond-spread",
    showcaseTilt: -4,
    name: { en: "Almond spread", it: "Crema di mandorla" },
    displayTitleLines: { en: ["Almond", "spread"], it: ["Crema", "di mandorla"] },
    categoryLabel: categories.spreads,
    originLabel,
    image: "/agrumea_images/17_ahvhfaeqx7_ewdi_mandorla_400x643.png",
    label: {
      src: "/agrumea_images/15_mandorla_1600x607.jpg",
      title: "Mennulata",
      paper: "#eed4b5",
      frontCenter: 0.503,
      repeatWidth: 2.43,
    },
    weights: [30, ...savoryWeights],
    storage: { shelfLifeMonths: 18, handling: storageHandling },
    description: {
      en: "Smooth and sweet, with a full almond flavor and a mellow, milky finish.",
      it: "Liscia e dolce, con un gusto pieno di mandorla e un finale delicato di latte.",
    },
    ingredients: {
      en: "Sugar, vegetable oils and fats (sunflower, palm kernel, palm), almonds (40%), skimmed milk powder, whey powder, sunflower lecithin (emulsifier), flavoring.",
      it: "Zucchero, oli e grassi vegetali (girasole, palmisti, palma), mandorle (40%), latte scremato in polvere, siero di latte in polvere, lecitina di girasole (emulsionante), aroma.",
    },
    allergens: {
      contains: { en: "Almonds and milk.", it: "Mandorle e latte." },
      mayContain: {
        en: "Pistachios, walnuts, hazelnuts, cashews, pine nuts, other tree nuts, cereals containing gluten, soy, mustard, sesame, lupin and peanuts.",
        it: "Pistacchi, noci, nocciole, anacardi, pinoli, altra frutta a guscio, cereali contenenti glutine, soia, senape, sesamo, lupini e arachidi.",
      },
    },
    origin: {
      en: "Prepared at Agrumea Farm in Floridia, Mennulata brings the almond flavor familiar in Sicilian pastry to a spread for breakfast.",
      it: "Preparata da Agrumea Farm a Floridia, la Mennulata porta in una crema da colazione il gusto di mandorla tipico della pasticceria siciliana.",
    },
    usefulTips: {
      en: "Fill a warm crêpe, spread over brioche or swirl into plain yogurt.",
      it: "Da usare per farcire una crêpe calda, spalmare sulla brioche o mescolare allo yogurt bianco.",
    },
  },
  {
    slug: "pistachio-pesto",
    showcaseTilt: 4,
    name: { en: "Pistachio pesto", it: "Pesto di pistacchio" },
    displayTitleLines: { en: ["Pistachio", "pesto"], it: ["Pesto", "di pistacchio"] },
    categoryLabel: categories.savory,
    originLabel,
    image: "/agrumea_images/27_pesto_1080x1737.png",
    label: {
      src: "/agrumea_images/30_pesto_1600x607.webp",
      title: "Smeraldo",
      paper: "#b4c77a",
      frontCenter: 0.5,
      repeatWidth: 2.57,
    },
    weights: savoryWeights,
    storage: preserveStorage,
    description: {
      en: "Rich, gently savory pistachio flavor with a soft, nutty finish.",
      it: "Gusto intenso e delicatamente sapido di pistacchio, con un morbido finale di frutta secca.",
    },
    ingredients: {
      en: "Pistachios (65%, EU origin), sunflower seed oil, salt.",
      it: "Pistacchi (65%, origine UE), olio di semi di girasole, sale.",
    },
    allergens: {
      contains: { en: "Pistachios.", it: "Pistacchi." },
      mayContain: packageTraceAllergens,
    },
    origin: {
      en: "Prepared in Floridia, Smeraldo is Agrumea Farm’s savory pistachio pesto, named for its emerald color.",
      it: "Preparato a Floridia, Smeraldo è il pesto salato di pistacchio di Agrumea Farm, che prende il nome dal suo colore verde.",
    },
    usefulTips: {
      en: "Loosen with a little pasta water or spread on toasted bread with mortadella.",
      it: "Da stemperare con poca acqua di cottura della pasta o da spalmare sul pane tostato con mortadella.",
    },
  },
  {
    slug: "iblean-red-pesto",
    showcaseTilt: -5,
    name: { en: "Iblean red pesto", it: "Pesto rosso ibleo" },
    displayTitleLines: { en: ["Iblean", "red pesto"], it: ["Pesto rosso", "ibleo"] },
    categoryLabel: categories.savory,
    originLabel,
    image: "/agrumea_images/24_pesto_rosso_995x1600.webp",
    label: {
      src: "/agrumea_images/25_pesto_rosso_1600x607.jpg",
      title: "Pesto Rosso Ibleo",
      paper: "#f2aa7c",
      frontCenter: 0.5,
      repeatWidth: 2.57,
    },
    weights: savoryWeights,
    storage: preserveStorage,
    description: {
      en: "Concentrated dried tomatoes, rounded by almonds and lifted by basil and chili.",
      it: "Pomodori secchi dal gusto concentrato, addolciti dalle mandorle e ravvivati da basilico e peperoncino.",
    },
    ingredients: {
      en: "Dried tomatoes (tomato, salt), peeled almonds, dried basil, sunflower seed oil, chili pepper, sugar.",
      it: "Pomodori secchi (pomodoro, sale), mandorle pelate, basilico disidratato, olio di semi di girasole, peperoncino, zucchero.",
    },
    allergens: {
      contains: { en: "Almonds.", it: "Mandorle." },
      mayContain: packageTraceAllergens,
    },
    origin: {
      en: "Made in Floridia, the pesto takes its name from the Iblean landscape of southeastern Sicily, where dried tomatoes are a pantry staple.",
      it: "Preparato a Floridia, il pesto prende il nome dal territorio ibleo della Sicilia sud-orientale, dove i pomodori secchi sono un ingrediente di dispensa.",
    },
    usefulTips: {
      en: "Toss through short pasta or spread thinly over a crisp bruschetta.",
      it: "Da mescolare alla pasta corta o da spalmare in uno strato sottile su una bruschetta croccante.",
    },
  },
  {
    slug: "strawberry-and-goji-jam",
    showcaseTilt: 5,
    name: { en: "Strawberry and goji jam", it: "Confettura di fragole e goji" },
    displayTitleLines: { en: ["Strawberry", "& goji jam"], it: ["Fragole", "e bacche di goji"] },
    categoryLabel: categories.preserves,
    originLabel,
    image: "/agrumea_images/09_fragole_400x643.png",
    label: {
      src: "/agrumea_images/08_fragola_1600x607.webp",
      title: "Fragole e Bacche Goji",
      paper: "#e86c69",
      frontCenter: 0.5,
      repeatWidth: 2.48,
    },
    weights: preserveWeights,
    storage: preserveStorage,
    description: {
      en: "Ripe strawberry sweetness with a tart lift from goji berries and lemon.",
      it: "Dolcezza di fragola matura, ravvivata dalla nota acidula di bacche di goji e limone.",
    },
    ingredients: {
      en: "Strawberries, sugar, lemon juice, goji berries (0.3%), pectin (gelling agent).",
      it: "Fragole, zucchero, succo di limone, bacche di goji (0,3%), pectina (gelificante).",
    },
    allergens: { mayContain: packageTraceAllergens },
    origin: {
      en: "Agrumea Farm makes this jam in Floridia, pairing the familiar strawberry preserve with a small addition of goji berries.",
      it: "Agrumea Farm prepara questa confettura a Floridia, abbinando alla classica conserva di fragole una piccola aggiunta di bacche di goji.",
    },
    usefulTips: {
      en: "Spoon over ricotta, layer into a tart or serve with warm scones.",
      it: "Da servire con ricotta, usare per farcire una crostata o accompagnare agli scones caldi.",
    },
  },
  {
    slug: "sicilian-caponata",
    showcaseTilt: -4,
    name: { en: "Sicilian caponata", it: "Caponata siciliana" },
    displayTitleLines: { en: ["Sicilian", "caponata"], it: ["Caponata", "siciliana"] },
    categoryLabel: categories.savory,
    originLabel,
    image: "/agrumea_images/02_caponata_1080x1737.png",
    label: {
      src: "/agrumea_images/03_caponata_1600x608.jpg",
      title: "Sinfonia Barocca",
      paper: "#dfa1c9",
      frontCenter: 0.5,
      repeatWidth: 2.5,
    },
    weights: savoryWeights,
    storage: preserveStorage,
    description: {
      en: "Sweet peppers and eggplant meet briny capers and olives, with a bright vinegar finish.",
      it: "Peperoni dolci e melanzane incontrano capperi e olive sapidi, con un finale vivace di aceto.",
    },
    ingredients: {
      en: "Peppers, eggplant, celery, sunflower seed oil, onion, carrots, green olives (olives, salt, ascorbic acid, citric acid), sugar, capers (capers, salt), white wine vinegar (contains sulfites), dried tomatoes (tomato, salt), black pepper.",
      it: "Peperoni, melanzane, sedano, olio di semi di girasole, cipolla, carote, olive verdi (olive, sale, acido ascorbico, acido citrico), zucchero, capperi (capperi, sale), aceto di vino bianco (contiene solfiti), pomodori secchi (pomodoro, sale), pepe nero.",
    },
    allergens: {
      contains: { en: "Celery and sulfites.", it: "Sedano e solfiti." },
      mayContain: packageTraceAllergens,
    },
    origin: {
      en: "Sinfonia Barocca is Agrumea Farm’s Floridia-made version of caponata, the Sicilian vegetable dish built around a sweet-and-sour dressing.",
      it: "Sinfonia Barocca è la caponata preparata a Floridia da Agrumea Farm, una versione del piatto siciliano di verdure condite in agrodolce.",
    },
    usefulTips: {
      en: "Serve at room temperature on grilled bread or alongside grilled fish.",
      it: "Da servire a temperatura ambiente sul pane abbrustolito o accanto al pesce alla griglia.",
    },
  },
  {
    slug: "pear-and-cinnamon-jam",
    showcaseTilt: 4,
    name: { en: "Pear and cinnamon jam", it: "Confettura di pere e cannella" },
    displayTitleLines: { en: ["Pear &", "cinnamon jam"], it: ["Pere", "e cannella"] },
    categoryLabel: categories.preserves,
    originLabel,
    image: "/agrumea_images/32_pera_995x1600.webp",
    label: {
      src: "/agrumea_images/33_pera_1600x607.jpg",
      title: "Pere e Cannella",
      paper: "#d0bd55",
      frontCenter: 0.5,
      repeatWidth: 2.57,
    },
    weights: preserveWeights,
    storage: preserveStorage,
    description: {
      en: "Soft pear sweetness with warm cinnamon and a little brightness from lemon.",
      it: "Dolcezza morbida di pera, una nota calda di cannella e un tocco fresco di limone.",
    },
    ingredients: {
      en: "Pears, sugar, lemon juice, pectin (gelling agent), cinnamon (0.5%).",
      it: "Pere, zucchero, succo di limone, pectina (gelificante), cannella (0,5%).",
    },
    allergens: { mayContain: packageTraceAllergens },
    origin: {
      en: "Prepared in Floridia, this preserve pairs pear with cinnamon, a combination that works as well with Sicilian cheeses as it does at breakfast.",
      it: "Preparata a Floridia, questa confettura abbina la pera alla cannella, un accostamento adatto sia ai formaggi siciliani sia alla colazione.",
    },
    usefulTips: {
      en: "Try it with aged cheese or spoon it onto porridge or toasted sourdough.",
      it: "Da provare con formaggi stagionati, nel porridge o sul pane a lievitazione naturale tostato.",
    },
  },
  {
    slug: "black-mulberry-jam",
    showcaseTilt: -2,
    name: { en: "Black mulberry jam", it: "Confettura di gelsi neri" },
    displayTitleLines: { en: ["Black", "mulberry jam"], it: ["Confettura", "di gelsi neri"] },
    categoryLabel: categories.preserves,
    originLabel,
    image: "/agrumea_images/13_gelsi_828x1331.png",
    label: {
      src: "/agrumea_images/12_gelsi_1600x607.webp",
      title: "Gelsi Neri",
      paper: "#9296bb",
      frontCenter: 0.5,
      repeatWidth: 2.5,
    },
    weights: preserveWeights,
    storage: preserveStorage,
    description: {
      en: "Deep, wine-dark berry flavor with gentle tartness and a soft finish.",
      it: "Gusto intenso di frutti scuri, con una delicata acidità e un finale morbido.",
    },
    ingredients: {
      en: "Black mulberries, sugar, lemon juice, pectin (gelling agent).",
      it: "Gelsi neri, zucchero, succo di limone, pectina (gelificante).",
    },
    allergens: { mayContain: packageTraceAllergens },
    origin: {
      en: "Agrumea Farm makes this preserve in Floridia. It showcases the black mulberry, a fruit also familiar from Sicilian granita.",
      it: "Agrumea Farm prepara questa conserva a Floridia. Il protagonista è il gelso nero, un frutto noto anche nella granita siciliana.",
    },
    usefulTips: {
      en: "Swirl through yogurt or serve with fresh ricotta and toasted bread.",
      it: "Da mescolare allo yogurt o servire con ricotta fresca e pane tostato.",
    },
  },
];
