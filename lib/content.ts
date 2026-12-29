// All site copy lives here. The "about" paragraph is the company's own wording and is used verbatim.

export const COMPANY: {
  name: string;
  short: string;
  tagline: string;
  hq: { city: string; country: string };
  instagram: string;
  instagramHandle: string;
  email: string;
  phone: string;
} = {
  name: "Envera Holding",
  short: "Envera",
  tagline: "Commodities trading",
  hq: { city: "Baku", country: "Azerbaijan" },
  instagram: "https://www.instagram.com/envera.global/",
  instagramHandle: "@envera.global",
  // Blank entries are not rendered. The telephone is a placeholder until the real
  // line is given: while it carries asterisks it is shown as plain text, not a dial link.
  email: "info@enveraholding.com",
  phone: "+973 **** ****",
};

export type GroupMember = {
  name: string;
  role: string;
  place: string;
  blurb: string;
  href: string | null;
  current: boolean;
  photo: { src: string; w: number; h: number; alt: string };
};

export const GROUP: {
  parent: { name: string; founded: string; location: string; sector: string };
  members: GroupMember[];
} = {
  parent: {
    name: "Vision Holding Company W.L.L.",
    founded: "2006",
    location: "Al Seef, Manama, Bahrain",
    sector: "Management of companies and enterprises",
  },
  members: [
    {
      name: "Envera Holding",
      role: "Commodities trading",
      place: "Baku, Azerbaijan",
      blurb:
        "Energy products, fertilisers and industrial materials, moved from refinery and plant into industrial and commercial markets.",
      href: null,
      current: true,
      photo: { src: "/photos/baku.jpg", w: 1400, h: 788, alt: "The waterfront skyline of Baku, Azerbaijan" },
    },
    {
      name: "Open Sea for Sand & Aggregate Co. W.L.L.",
      role: "Marine contracting",
      place: "Manama, Bahrain",
      blurb:
        "Land reclamation, dredging and marine construction across the Gulf, in the group since its founding in 2006.",
      href: "https://opensea-bh.com",
      current: false,
      photo: { src: "/photos/bahrain.jpg", w: 1400, h: 893, alt: "A dredging vessel off the Manama, Bahrain waterfront" },
    },
  ],
};

export const ABOUT_VERBATIM =
  "Headquartered in Baku, Azerbaijan, Envera serves as the commodities trading sister company of Vision Holding, based in Manama, Bahrain. Leveraging strategic partnerships with leading refineries across Central Asia, Envera delivers a comprehensive portfolio of energy products, fertilisers, and industrial materials—spanning refined fuels, crude and fuel oils, gas products, base oils, sulphur, and urea. Backed by deep regional commercial expertise, we connect essential resources to industrial and commercial markets with reliability and scale.";

export type Product = {
  no: string;
  name: string;
  group: "Petroleum" | "Fertiliser" | "Industrial";
  line: string;
  detail: string[];
};

export const PRODUCTS: Product[] = [
  {
    no: "01",
    name: "Refined fuels",
    group: "Petroleum",
    line: "Light oil products off Central Asian refineries.",
    detail: ["Light oils", "Refinery offtake", "Bulk parcels"],
  },
  {
    no: "02",
    name: "Crude and fuel oils",
    group: "Petroleum",
    line: "Crude and the heavy end, for industrial and bunker consumption.",
    detail: ["Heavy oils", "Crude", "Fuel oil"],
  },
  {
    no: "03",
    name: "Gas products",
    group: "Petroleum",
    line: "Gas streams drawn from the same refinery relationships.",
    detail: ["Refinery gas", "Pressurised and bulk"],
  },
  {
    no: "04",
    name: "Base oils",
    group: "Petroleum",
    line: "Feedstock for blenders and lubricant manufacturers.",
    detail: ["Blending feedstock", "Drum and bulk"],
  },
  {
    no: "05",
    name: "Sulphur",
    group: "Industrial",
    line: "Recovered sulphur into chemical and fertiliser production.",
    detail: ["Granular and lump", "Bulk and bagged"],
  },
  {
    no: "06",
    name: "Urea",
    group: "Fertiliser",
    line: "Prilled and granular urea into agricultural and industrial markets.",
    detail: ["Prilled", "Granular", "Bulk and containerised"],
  },
];

export const HANDLING = [
  { k: "Bulk", v: "Vessel and rail parcels out of Caspian and regional terminals." },
  { k: "Containerised", v: "Palletised and loose container loading for smaller lots and mixed destinations." },
  { k: "Bagged", v: "50 kg sacks and one-tonne big bags, filled and sealed at the plant." },
  { k: "Drummed", v: "UN 1A1 certified steel drums, 200–210 L, for international chemical movements." },
];

export const STANDPOINTS = [
  {
    no: "01",
    title: "At the refinery, not at the end of a chain",
    body: "Envera buys from the producers it has standing relationships with across Central Asia. The shorter the chain, the fewer the surprises on quality, timing and price.",
  },
  {
    no: "02",
    title: "Regional commercial depth",
    body: "The Caspian and the Gulf are not interchangeable markets. Terms, documentation and counterparty practice differ, and the desk is staffed by people who have worked both.",
  },
  {
    no: "03",
    title: "Backed by a group, not a shell",
    body: "Envera trades under Vision Holding Company W.L.L. of Manama, in business since 2006 and operating in the Gulf through Open Sea for Sand & Aggregate.",
  },
  {
    no: "04",
    title: "Reliability before volume",
    body: "A cargo that arrives on specification and on time is worth more than one bought cheaply. Envera would rather turn a trade down than take one it cannot honour.",
  },
];

export const ABOUT_PHOTOS = [
  {
    src: "/photos/refinery.jpg",
    w: 1400,
    h: 934,
    caption: "Refinery storage",
    note: "Storage tanks at one of the Central Asian refinery terminals Envera buys from.",
    alt: "An oil refinery's storage tanks at a port terminal",
  },
  {
    src: "/photos/baku.jpg",
    w: 1400,
    h: 788,
    caption: "Baku",
    note: "Envera's head office, on Baku's waterfront.",
    alt: "The waterfront skyline of Baku, Azerbaijan",
  },
  {
    src: "/photos/granular-hall.jpg",
    w: 1300,
    h: 975,
    caption: "Bulk storage",
    note: "Granular product held under cover ahead of loading.",
    alt: "A granular bulk product stored inside a warehouse hall",
  },
];

export const TRADE_PHOTOS = [
  {
    src: "/photos/sulphur.jpg",
    w: 1100,
    h: 829,
    caption: "Sulphur",
    note: "Granular sulphur at a bulk export terminal.",
    alt: "Piles of granular sulphur at a bulk terminal",
  },
  {
    src: "/photos/urea-bags.jpg",
    w: 1100,
    h: 600,
    caption: "Bagged urea",
    note: "Urea fertiliser bagged and palletised for onward shipment.",
    alt: "Stacked bags of urea fertiliser in a warehouse",
  },
  {
    src: "/photos/terminal.jpg",
    w: 1100,
    h: 614,
    caption: "Container terminal",
    note: "Gantry cranes loading containers for the next leg of the route.",
    alt: "Gantry cranes at a container terminal",
  },
  {
    src: "/photos/drums.jpg",
    w: 1300,
    h: 866,
    caption: "Drummed",
    note: "UN-certified steel drums, labelled and palletised for shipment.",
    alt: "Blue steel drums labelled flammable liquid, palletised for shipment",
  },
  {
    src: "/photos/corridor-map.jpg",
    w: 900,
    h: 1125,
    caption: "The transit corridor",
    note: "The Caspian transit route through Azerbaijan that Envera trades along.",
    alt: "A map of the Caspian transit corridor through Azerbaijan",
  },
];

export const HERO_SLIDES = [
  { src: "/photos/hero/mine.jpg", w: 1800, h: 1061, alt: "An open-pit mine, haul roads switchbacking down its terraces", position: "center" },
  { src: "/photos/hero/refinery.jpg", w: 1800, h: 1184, alt: "Refinery piping and distillation columns against a clear sky", position: "center" },
  { src: "/photos/hero/sulphur.jpg", w: 1600, h: 1069, alt: "Raw sulphur rock, close up", position: "center" },
  { src: "/photos/hero/port.jpg", w: 1400, h: 1867, alt: "A container terminal lit up at night, cranes loading a ship", position: "center 35%" },
  { src: "/photos/hero/harvest.jpg", w: 1600, h: 1000, alt: "A combine harvester working a grain field at dusk", position: "center" },
];

export const NAV = [
  { label: "Portfolio", href: "#portfolio" },
  { label: "Products", href: "#products" },
  { label: "Trade", href: "#trade" },
  { label: "Group", href: "#group" },
  { label: "Contact", href: "#contact" },
];


/* ---- Featured grades: the four products with a full specification sheet ---- */

export type SpecRow = { k: string; v: string };

export type FeaturedProduct = {
  id: string;
  name: string;
  tag: string;
  photo: { src: string; w: number; h: number; alt: string };
  pills: string[];
  summary: string;
  specs: SpecRow[];
  terms: string[];
};

export const FEATURED_PRODUCTS: FeaturedProduct[] = [
  {
    id: "bitumen-6070",
    name: "Bitumen 60/70",
    tag: "Road construction grade",
    photo: { src: "/photos/tank-farm-dusk.jpg", w: 1600, h: 1200, alt: "Bitumen storage tanks and drums at a terminal at dusk" },
    pills: ["Pen 60/70", "Drums · Bulk", "FOB / CFR"],
    summary: "Penetration-grade paving bitumen, drummed or in bulk, for road and infrastructure work.",
    specs: [
      { k: "Penetration (25°C)", v: "60–70 dmm" },
      { k: "Softening point", v: "46–54 °C" },
      { k: "Flash point", v: "≥ 250 °C" },
      { k: "Ductility (25°C)", v: "≥ 100 cm" },
      { k: "Packaging", v: "180 kg new steel drums, or bulk tanker / bitutainer" },
      { k: "Origin", v: "Central Asian refineries" },
      { k: "Incoterms", v: "FOB Baku · CFR / CIF on request" },
    ],
    terms: ["ICPO", "FCO", "LC", "CAD"],
  },
  {
    id: "urea-n46",
    name: "Urea N46",
    tag: "Prilled & granular fertiliser",
    photo: { src: "/photos/granular-hall.jpg", w: 1300, h: 975, alt: "A pile of granular urea fertiliser inside a storage hall" },
    pills: ["N 46% min", "Prilled · Granular", "Bulk · Bags · Containers"],
    summary: "Agricultural-grade urea at 46% nitrogen, prilled or granular, bulk or bagged.",
    specs: [
      { k: "Nitrogen (N)", v: "46.0% min" },
      { k: "Biuret", v: "≤ 1.0%" },
      { k: "Moisture", v: "≤ 0.5%" },
      { k: "Form", v: "Prilled or granular, buyer's choice" },
      { k: "Packaging", v: "50 kg PP bags, 1 t jumbo bags, or bulk vessel" },
      { k: "Origin", v: "Central Asian producers" },
      { k: "Incoterms", v: "FOB · CFR · CIF" },
    ],
    terms: ["ICPO", "SCO", "LC", "TT"],
  },
  {
    id: "granular-sulphur",
    name: "Granular Sulphur",
    tag: "Formed sulphur, bulk or bagged",
    photo: { src: "/photos/sulphur-dusk.jpg", w: 1400, h: 1050, alt: "Piles of granular sulphur at a bulk export terminal" },
    pills: ["Purity 99.5%+", "Granular · Lump", "Bulk vessel"],
    summary: "Formed granular sulphur recovered from refinery desulphurisation, for fertiliser and chemical feedstock.",
    specs: [
      { k: "Purity (S)", v: "99.5% min" },
      { k: "Ash content", v: "≤ 0.1%" },
      { k: "Moisture", v: "≤ 0.5%" },
      { k: "Form", v: "Granular (2–4 mm) or lump" },
      { k: "Packaging", v: "Bulk vessel, or 1 t jumbo bags" },
      { k: "Origin", v: "Central Asian refinery desulphurisation units" },
      { k: "Incoterms", v: "FOB · CFR" },
    ],
    terms: ["ICPO", "FCO", "LC", "CAD"],
  },
  {
    id: "en590-diesel",
    name: "EN590 Diesel",
    tag: "Automotive gas oil",
    photo: { src: "/photos/refinery.jpg", w: 1400, h: 934, alt: "An oil refinery and storage terminal at a port" },
    pills: ["CFPP to spec", "Bulk tanker", "FOB / CIF"],
    summary: "EN590-specification automotive gas oil, lifted at the refinery and delivered by bulk tanker.",
    specs: [
      { k: "Standard", v: "EN590" },
      { k: "Sulphur", v: "≤ 10 ppm" },
      { k: "Cetane number", v: "≥ 51" },
      { k: "Density (15°C)", v: "820–845 kg/m³" },
      { k: "CFPP", v: "To destination climate, on request" },
      { k: "Packaging", v: "Bulk tanker truck, rail, or vessel" },
      { k: "Incoterms", v: "FOB Baku · CIF on request" },
    ],
    terms: ["ICPO", "FCO", "LC", "TT"],
  },
];

export const PAYMENT_TERMS: Record<string, string> = {
  ICPO: "Irrevocable Corporate Purchase Order",
  FCO: "Full Corporate Offer",
  SCO: "Soft Corporate Offer",
  LC: "Letter of Credit",
  TT: "Telegraphic Transfer",
  CAD: "Cash Against Documents",
};

/* ---- Industries & markets --------------------------------------------- */

export const INDUSTRIES = [
  {
    name: "Fertilizer & agricultural inputs",
    photo: { src: "/photos/urea-bags.jpg", w: 1100, h: 600, alt: "Stacked bags of urea fertiliser in a warehouse" },
  },
  {
    name: "Road construction & infrastructure",
    photo: { src: "/photos/tank-farm-dusk.jpg", w: 1600, h: 1200, alt: "Bitumen storage tanks at a terminal at dusk" },
  },
  {
    name: "Industrial manufacturing",
    photo: { src: "/photos/drums.jpg", w: 1300, h: 866, alt: "Palletised steel drums for industrial shipment" },
  },
  {
    name: "Energy & downstream distribution",
    photo: { src: "/photos/refinery.jpg", w: 1400, h: 934, alt: "An oil refinery's storage tanks at a port terminal" },
  },
  {
    name: "International trading houses",
    photo: { src: "/photos/baku.jpg", w: 1400, h: 788, alt: "The waterfront skyline of Baku, Azerbaijan" },
  },
  {
    name: "Ports, terminals & maritime logistics",
    photo: { src: "/photos/terminal.jpg", w: 1100, h: 614, alt: "Gantry cranes at a container terminal" },
  },
];

/* ---- How we work: the trade workflow ----------------------------------- */

export const WORKFLOW = [
  { no: "01", title: "Buyer Inquiry" },
  { no: "02", title: "Buyer & Requirement Screening" },
  { no: "03", title: "Specification & Commercial Alignment" },
  { no: "04", title: "Supplier Confirmation" },
  { no: "05", title: "Formal Offer & Documentation" },
  { no: "06", title: "Contract & Banking Coordination" },
  { no: "07", title: "Logistics & Shipment Follow-up" },
];

/* ---- What we do ---------------------------------------------------------- */

export const WHAT_WE_DO = [
  {
    no: "01",
    title: "International Commodity Trading",
    body: "Coordination of buyer requirements, commercial offers and transaction milestones across sulphur, fertilizers, bitumen and petroleum products.",
  },
  {
    no: "02",
    title: "Product Sourcing & Specification Alignment",
    body: "Translate purchase requirements into a clear sourcing brief covering grade, analysis, quantity, packaging and destination.",
  },
  {
    no: "03",
    title: "Commercial Negotiation & Coordination",
    body: "Coordinate offer discussions, delivery terms, payment proposals and the information exchanged between buyers and suppliers.",
  },
  {
    no: "04",
    title: "Trade Documentation",
    body: "Organize the document workflow from RFQ, LOI and ICPO through the commercial offer and contract, and coordinate shipment-document requirements.",
  },
];
