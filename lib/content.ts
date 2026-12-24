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
  { src: "/photos/refinery.jpg", w: 1400, h: 934, caption: "Refinery storage", alt: "An oil refinery's storage tanks at a port terminal" },
  { src: "/photos/baku.jpg", w: 1400, h: 788, caption: "Baku", alt: "The waterfront skyline of Baku, Azerbaijan" },
  { src: "/photos/staff.jpg", w: 1200, h: 801, caption: "On site", alt: "Two Envera staff at a refinery valve station" },
];

export const TRADE_PHOTOS = [
  { src: "/photos/sulphur.jpg", w: 1100, h: 829, caption: "Sulphur", alt: "Piles of granular sulphur at a bulk terminal" },
  { src: "/photos/urea-bags.jpg", w: 1100, h: 600, caption: "Bagged urea", alt: "Stacked bags of urea fertiliser in a warehouse" },
  { src: "/photos/terminal.jpg", w: 1100, h: 614, caption: "Container terminal", alt: "Gantry cranes at a container terminal" },
  { src: "/photos/drums.jpg", w: 1300, h: 866, caption: "Drummed", alt: "Blue steel drums labelled flammable liquid, palletised for shipment" },
  { src: "/photos/corridor-map.jpg", w: 900, h: 1125, caption: "The transit corridor", alt: "A map of the Caspian transit corridor through Azerbaijan" },
];

export const NAV = [
  { label: "Portfolio", href: "#portfolio" },
  { label: "Trade", href: "#trade" },
  { label: "Group", href: "#group" },
  { label: "Contact", href: "#contact" },
];

