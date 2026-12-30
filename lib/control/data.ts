// Trade Control's data. Only GEO_TIERS and the ports' positions are real. Every company, person, vessel,
// deal, ownership stake, ship track and watchlist entry is invented for the demonstration: none of it describes
// a real counterparty, vessel, trade or compliance finding, and nothing here is fed by a live system.
// Findings are NOT written here. lib/control/engine.ts works them out from these records.

export type BookKey = "sulphur" | "urea";
export type PartyRole = "Seller" | "Buyer" | "Ship broker" | "Freight forwarder" | "Holding company" | "Ship owner" | "Individual";
export type Party = { id: string; name: string; role: PartyRole; country: string };
export type Stake = { id: string; owner: string; owned: string; pct: number };
export type Port = { id: string; name: string; country: string; at: [number, number] };
export type Vessel = {
  id: string;
  name: string;
  imo: string;
  ownerId: string;
  from: string;
  to: string;
  /** Hours after the window opens. */
  departs: number;
  /** Sea legs, longitude then latitude. */
  path: [number, number][];
  /** Hours after departure with no AIS reports, and how many of them the ship made no headway for. */
  gap?: { from: number; to: number; idle: number };
};
export type Deal = {
  id: string;
  book: BookKey;
  sellerId: string;
  buyerId: string;
  brokerId: string;
  forwarderId: string;
  vesselId: string;
  load: string;
  discharge: string;
  tonnes: number;
  month: string;
};

export const PARTIES: Party[] = [
  { id: "p1", name: "Meridian Sulphur Partners Ltd", role: "Seller", country: "Kazakhstan" },
  { id: "p2", name: "Alloy Bridge Trading FZE", role: "Buyer", country: "United Arab Emirates" },
  { id: "p3", name: "Sulfur Corporation International", role: "Buyer", country: "United Arab Emirates" },
  { id: "p4", name: "Northgate Shipbrokers LLC", role: "Ship broker", country: "United Kingdom" },
  { id: "p5", name: "Vantell Freight & Forwarding Co.", role: "Freight forwarder", country: "Georgia" },
  { id: "p6", name: "Haldor Prill Trading Co.", role: "Seller", country: "Egypt" },
  { id: "p7", name: "Westfield Agri-Supply Ltd", role: "Buyer", country: "Brazil" },
  { id: "p8", name: "Kestrel Granular Resources Inc.", role: "Buyer", country: "India" },
  { id: "p9", name: "Blue Reach Shipbrokers Pte", role: "Ship broker", country: "Singapore" },
  { id: "p10", name: "Tarnholt Logistics Group", role: "Freight forwarder", country: "Netherlands" },
  { id: "p11", name: "Caspian Ridge Minerals LLP", role: "Seller", country: "Turkmenistan" },
  { id: "p12", name: "Ardent Phos Inputs SA", role: "Buyer", country: "Morocco" },
  { id: "p13", name: "Wadi Prill Export Co.", role: "Seller", country: "Oman" },
  { id: "p14", name: "Halden Agro Inputs AS", role: "Buyer", country: "Türkiye" },
  { id: "p15", name: "Dunmere Sulphur FZCO", role: "Seller", country: "United Arab Emirates" },
  { id: "h1", name: "Tessera Nominees Ltd", role: "Holding company", country: "British Virgin Islands" },
  { id: "h2", name: "Corvane Capital SA", role: "Holding company", country: "Luxembourg" },
  { id: "h3", name: "Oakline Maritime Ltd", role: "Ship owner", country: "Marshall Is." },
  { id: "h4", name: "Selkirk Bay Shipping SA", role: "Ship owner", country: "Liberia" },
  { id: "h5", name: "Penhallow Marine Ltd", role: "Ship owner", country: "Malta" },
  { id: "n1", name: "Orlan Veskari", role: "Individual", country: "Not recorded" },
  { id: "n2", name: "Dana Merrow", role: "Individual", country: "Not recorded" },
  { id: "n3", name: "Ilse Hartmoor", role: "Individual", country: "Not recorded" },
  { id: "n4", name: "Tomas Quell", role: "Individual", country: "Not recorded" },
  { id: "n5", name: "Pieter Aldane", role: "Individual", country: "Not recorded" },
  { id: "n6", name: "Soraya Kintrell", role: "Individual", country: "Not recorded" },
];

const stake = (owner: string, owned: string, pct: number): Stake => ({ id: `${owner}-${owned}`, owner, owned, pct });
export const STAKES: Stake[] = [
  stake("n1", "h1", 60), stake("n2", "h1", 40),
  stake("h1", "p12", 45), stake("n1", "p12", 10), stake("n3", "p12", 45),
  stake("n2", "h2", 100), stake("h2", "p2", 100),
  stake("n4", "p1", 80), stake("n3", "p1", 20),
  stake("n6", "p3", 51),
  stake("n1", "p8", 25), stake("h2", "p8", 75),
  stake("n5", "p6", 100), stake("n6", "p7", 100),
  stake("n5", "p11", 60), stake("n3", "p13", 55), stake("n4", "p13", 45),
  stake("n6", "p14", 100), stake("n4", "p15", 100),
  stake("n4", "h3", 100), stake("n1", "h4", 35), stake("n5", "h4", 65), stake("n3", "h5", 70), stake("h2", "h5", 30),
];

/** Invented entries. A name that does not match this list has not been cleared of anything. */
export const WATCHLIST: { id: string; name: string; type: "Entity" | "Individual" }[] = [
  { id: "W-01", name: "Sulphur Corp", type: "Entity" },
  { id: "W-02", name: "Kestral Granular Resource Grp", type: "Entity" },
  { id: "W-03", name: "VESKARY, Orlan", type: "Individual" },
  { id: "W-04", name: "Vantage Freight Ltd", type: "Entity" },
  { id: "W-05", name: "Northgate Marine Supply", type: "Entity" },
  { id: "W-06", name: "Halvor Brill Handel GmbH", type: "Entity" },
  { id: "W-07", name: "Meridien Petro Trading", type: "Entity" },
  { id: "W-08", name: "KENTISH, Sonya", type: "Individual" },
  { id: "W-09", name: "Bluebeach Tankers SA", type: "Entity" },
  { id: "W-10", name: "Oaken Marine Holding", type: "Entity" },
  { id: "W-11", name: "Dunmore Chemical FZE", type: "Entity" },
  { id: "W-12", name: "QUILLER, Tamsin", type: "Individual" },
];

export const PORTS: Port[] = [
  { id: "batumi", name: "Batumi", country: "Georgia", at: [41.64, 41.65] },
  { id: "derince", name: "Derince", country: "Türkiye", at: [29.83, 40.75] },
  { id: "jorf", name: "Jorf Lasfar", country: "Morocco", at: [-8.63, 33.12] },
  { id: "ruwais", name: "Ruwais", country: "United Arab Emirates", at: [52.73, 24.15] },
  { id: "paradip", name: "Paradip", country: "India", at: [86.68, 20.26] },
  { id: "damietta", name: "Damietta", country: "Egypt", at: [31.76, 31.47] },
  { id: "santos", name: "Santos", country: "Brazil", at: [-46.3, -23.98] },
  { id: "sohar", name: "Sohar", country: "Oman", at: [56.63, 24.5] },
  { id: "kandla", name: "Kandla", country: "India", at: [70.22, 23.0] },
  { id: "turkmenbashi", name: "Turkmenbashi", country: "Turkmenistan", at: [52.97, 40.0] },
  { id: "alat", name: "Alat", country: "Azerbaijan", at: [49.42, 39.95] },
  { id: "sevastopol", name: "Sevastopol", country: "Crimea", at: [33.52, 44.62] },
  { id: "feodosia", name: "Feodosia", country: "Crimea", at: [35.4, 45.03] },
  { id: "kerch", name: "Kerch", country: "Crimea", at: [36.5, 45.35] },
  { id: "novorossiysk", name: "Novorossiysk", country: "Russia", at: [37.8, 44.7] },
  { id: "tuapse", name: "Tuapse", country: "Russia", at: [39.07, 44.09] },
  { id: "constanta", name: "Constanta", country: "Romania", at: [28.66, 44.15] },
  { id: "samsun", name: "Samsun", country: "Türkiye", at: [36.35, 41.3] },
  { id: "bandarabbas", name: "Bandar Abbas", country: "Iran", at: [56.2, 27.14] },
  { id: "jask", name: "Jask", country: "Iran", at: [57.77, 25.65] },
  { id: "chabahar", name: "Chabahar", country: "Iran", at: [60.6, 25.3] },
  { id: "assaluyeh", name: "Assaluyeh", country: "Iran", at: [52.6, 27.47] },
  { id: "anzali", name: "Bandar Anzali", country: "Iran", at: [49.46, 37.47] },
  { id: "fujairah", name: "Fujairah", country: "United Arab Emirates", at: [56.37, 25.18] },
  { id: "karachi", name: "Karachi", country: "Pakistan", at: [66.98, 24.8] },
  { id: "latakia", name: "Latakia", country: "Syria", at: [35.77, 35.52] },
  { id: "beirut", name: "Beirut", country: "Lebanon", at: [35.52, 33.9] },
  { id: "benghazi", name: "Benghazi", country: "Libya", at: [20.05, 32.1] },
  { id: "hodeidah", name: "Hodeidah", country: "Yemen", at: [42.93, 14.83] },
  { id: "ummqasr", name: "Umm Qasr", country: "Iraq", at: [47.95, 30.03] },
];

const TO_GIBRALTAR: [number, number][] = [[11.2, 37.6], [5, 37.6], [0, 36.5], [-4, 36.05], [-5.6, 35.95], [-6.6, 35.6]];
export const VESSELS: Vessel[] = [
  { id: "v1", name: "Demo Mariner", imo: "IMO 0000001", ownerId: "h3", from: "batumi", to: "jorf", departs: 40, path: [[41.55, 41.7], [38, 42.2], [35, 42.5], [31, 41.8], [29.15, 41.25], [29, 41], [28, 40.75], [26.7, 40.4], [26.05, 39.95], [25.4, 39], [24.7, 37.8], [23.5, 36.2], [20, 36], [15.5, 36.2], ...TO_GIBRALTAR, [-8.7, 33.3]] },
  { id: "v2", name: "Demo Current", imo: "IMO 0000002", ownerId: "h4", from: "batumi", to: "derince", departs: 150, path: [[41.55, 41.7], [39.5, 42.2], [34, 42.6], [31, 41.9], [29.15, 41.25], [29, 41], [29.4, 40.72], [29.8, 40.73]], gap: { from: 12, to: 48, idle: 19 } },
  { id: "v3", name: "Demo Horizon", imo: "IMO 0000003", ownerId: "h5", from: "ruwais", to: "paradip", departs: 30, path: [[52.7, 24.4], [53.5, 25.2], [55.3, 26.1], [56.4, 26.55], [56.9, 25.9], [57.5, 25], [60, 23.4], [66, 18], [72, 11.5], [77, 7.2], [80.5, 5.5], [82.6, 7], [86.6, 20]] },
  { id: "v4", name: "Demo Granary", imo: "IMO 0000011", ownerId: "h5", from: "damietta", to: "santos", departs: 20, path: [[31.8, 31.8], [28, 33], [20, 34.6], [15.5, 36.2], ...TO_GIBRALTAR, [-12, 32], [-18.6, 27], [-20.5, 18], [-27, 5], [-34, -8.5], [-38.3, -17], [-41, -23.6], [-46.2, -24.15]] },
  { id: "v5", name: "Demo Tradewind", imo: "IMO 0000012", ownerId: "h3", from: "sohar", to: "kandla", departs: 230, path: [[56.75, 24.6], [58, 24.8], [60, 23.9], [65, 22.6], [69, 22.65], [70.1, 22.85]], gap: { from: 8, to: 27, idle: 9 } },
  { id: "v6", name: "Demo Overland", imo: "IMO 0000013", ownerId: "h3", from: "turkmenbashi", to: "alat", departs: 300, path: [[52.85, 39.95], [52.2, 39.85], [50, 39.9], [49.5, 39.95]] },
];

const deal = (id: string, book: BookKey, sellerId: string, buyerId: string, vesselId: string, load: string, discharge: string, tonnes: number, month: string): Deal => ({
  id, book, sellerId, buyerId, vesselId, load, discharge, tonnes, month,
  brokerId: book === "sulphur" ? "p4" : "p9",
  forwarderId: book === "sulphur" ? "p5" : "p10",
});
export const DEALS: Deal[] = [
  deal("ENV-S-1042", "sulphur", "p1", "p12", "v1", "batumi", "jorf", 28000, "2026-12"),
  deal("ENV-S-1043", "sulphur", "p15", "p2", "v3", "ruwais", "paradip", 35000, "2026-12"),
  deal("ENV-S-1044", "sulphur", "p15", "p3", "v3", "ruwais", "paradip", 12000, "2026-12"),
  deal("ENV-S-1045", "sulphur", "p1", "p14", "v2", "batumi", "derince", 15000, "2026-12"),
  deal("ENV-S-1046", "sulphur", "p11", "p2", "v6", "turkmenbashi", "alat", 5500, "2026-12"),
  deal("ENV-S-1047", "sulphur", "p1", "p2", "v1", "batumi", "jorf", 30000, "2027-01"),
  deal("ENV-S-1048", "sulphur", "p11", "p2", "v6", "turkmenbashi", "alat", 6000, "2027-01"),
  deal("ENV-S-1049", "sulphur", "p15", "p12", "v1", "ruwais", "jorf", 25000, "2027-02"),
  deal("ENV-S-1050", "sulphur", "p15", "p2", "v3", "ruwais", "paradip", 40000, "2027-03"),
  deal("ENV-U-2210", "urea", "p6", "p7", "v4", "damietta", "santos", 32000, "2026-12"),
  deal("ENV-U-2211", "urea", "p13", "p8", "v5", "sohar", "kandla", 26000, "2026-12"),
  deal("ENV-U-2212", "urea", "p6", "p7", "v4", "damietta", "santos", 30000, "2027-01"),
  deal("ENV-U-2213", "urea", "p13", "p8", "v3", "sohar", "kandla", 22000, "2027-01"),
  deal("ENV-U-2214", "urea", "p6", "p14", "v2", "damietta", "derince", 14000, "2027-02"),
  deal("ENV-U-2215", "urea", "p13", "p7", "v4", "sohar", "santos", 38000, "2027-02"),
  deal("ENV-U-2216", "urea", "p6", "p7", "v4", "damietta", "santos", 34000, "2027-03"),
];

/** The AIS replay window: fourteen days closing at midnight UTC on 30 December 2026. */
export const WINDOW_START = Date.UTC(2026, 11, 16);
export const WINDOW_HOURS = 336;

// A dated snapshot, not a live feed. OFAC and EU entries were read from the official sources; the FATF
// names come from two agreeing secondary reconstructions, because fatf-gafi.org blocks automated reading.
export const GEO_AS_OF = "30 December 2026";

export type GeoTier = {
  tier: string;
  label: string;
  action: string;
  groups: { label: string; names: string[] }[];
  sources: { label: string; href: string }[];
};

export const GEO_TIERS: GeoTier[] = [
  {
    tier: "Tier 1",
    label: "Comprehensively sanctioned jurisdictions",
    action: "Transactions blocked pending legal review",
    groups: [
      { label: "US embargoes", names: ["Cuba", "Iran", "North Korea"] },
      { label: "Occupied regions of Ukraine", names: ["Crimea", "Donetsk", "Luhansk"] },
    ],
    sources: [
      { label: "OFAC programmes", href: "https://ofac.treasury.gov/sanctions-programs-and-country-information" },
      { label: "OFAC Ukraine-/Russia-related", href: "https://ofac.treasury.gov/sanctions-programs-and-country-information/ukraine-russia-related-sanctions" },
    ],
  },
  {
    tier: "Tier 2",
    label: "Sectoral / list-based sanctions exposure",
    action: "Enhanced due diligence required before clearance",
    groups: [
      {
        label: "US and EU programmes",
        names: ["Afghanistan", "Belarus", "Bosnia and Herzegovina", "Central African Republic", "China", "DR Congo", "Iraq", "Lebanon", "Libya", "Mali", "Myanmar", "Nicaragua", "Russia", "Somalia", "South Sudan", "Sudan", "Syria", "Venezuela", "Yemen"],
      },
      {
        label: "EU regimes only",
        names: ["Burundi", "Guatemala", "Guinea", "Guinea-Bissau", "Haiti", "Moldova", "Niger", "Tunisia", "Türkiye", "Zimbabwe"],
      },
    ],
    sources: [
      { label: "OFAC programmes", href: "https://ofac.treasury.gov/sanctions-programs-and-country-information" },
      { label: "EU Sanctions Map", href: "https://www.sanctionsmap.eu/" },
    ],
  },
  {
    tier: "Tier 3",
    label: "FATF-listed jurisdictions",
    action: "Standard due diligence plus periodic re-screening",
    groups: [
      { label: "Call for action", names: ["Iran", "Myanmar", "North Korea"] },
      {
        label: "Increased monitoring",
        names: ["Angola", "Bolivia", "Bosnia and Herzegovina", "British Virgin Islands", "Cameroon", "Haiti", "Iraq", "Kenya", "Kuwait", "Laos", "Lebanon", "Nepal", "Papua New Guinea", "South Sudan", "Syria", "Venezuela", "Vietnam", "Yemen"],
      },
    ],
    sources: [{ label: "FATF black and grey lists", href: "https://www.fatf-gafi.org/en/countries/black-and-grey-lists.html" }],
  },
];
