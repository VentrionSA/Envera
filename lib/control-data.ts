// Trade Control — placeholder data, except GEO_TIERS, which names real jurisdictions. Every other name, timestamp, vessel and figure on this
// page is invented for demonstration: none of it describes a real counterparty, vessel,
// trade or compliance finding. This file exists so the screening-desk mock-up has
// something to render; it is not fed by any real ERP, logistics or screening system.

export type ScreeningStatus = "Cleared" | "Flagged" | "Under Review";

export type Counterparty = {
  name: string;
  role: "Buyer" | "Seller" | "Ship Broker" | "Freight Forwarder";
  country: string;
  matchScore: number | null; // null = no watchlist proximity found
  status: ScreeningStatus;
  note?: string;
};

export type Vessel = {
  name: string;
  imo: string;
  flag: string;
  aisStatus: "Active" | "Gap detected";
  lastGapHours: number | null;
  lastPort: string;
  ownershipStatus: "Clear" | "Flagged";
  ownershipNote?: string;
};

export type Deal = {
  ref: string;
  counterparty: string;
  volume: string;
  status: "Cleared" | "Under review" | "Locked";
  lockReason?: string;
};

export type AuditEntry = {
  timestamp: string;
  entity: string;
  matchScore: number;
  triggeredBy: string;
  reviewer: string;
  action: string;
};

export type CommodityBook = {
  key: "sulphur" | "urea";
  label: string;
  tradeLabel: string;
  counterparties: Counterparty[];
  vessels: Vessel[];
  deals: Deal[];
  auditTrail: AuditEntry[];
  watchlistExample: { candidate: string; watchlistEntry: string; score: number };
};

export const COMMODITY_BOOKS: CommodityBook[] = [
  {
    key: "sulphur",
    label: "Bulk Sulphur",
    tradeLabel: "Bulk Sulphur Trade",
    counterparties: [
      { name: "Meridian Sulphur Partners Ltd", role: "Seller", country: "Placeholder — Origin Region", matchScore: null, status: "Cleared" },
      { name: "Alloy Bridge Trading FZE", role: "Buyer", country: "Placeholder — Destination Region", matchScore: 12, status: "Cleared" },
      { name: "Sulfur Corporation International", role: "Buyer", country: "Placeholder — Destination Region", matchScore: 91, status: "Flagged", note: "Fuzzy match against watchlist entry \"Sulphur Corp\" (demo)" },
      { name: "Northgate Shipbrokers LLC", role: "Ship Broker", country: "Placeholder — Hub Region", matchScore: 4, status: "Cleared" },
      { name: "Vantell Freight & Forwarding Co.", role: "Freight Forwarder", country: "Placeholder — Hub Region", matchScore: null, status: "Under Review", note: "Pending EDD questionnaire (demo)" },
    ],
    vessels: [
      { name: "MV Placeholder Mariner", imo: "IMO 0000001", flag: "Placeholder Flag State", aisStatus: "Active", lastGapHours: null, lastPort: "Placeholder Port A", ownershipStatus: "Clear" },
      { name: "MV Placeholder Current", imo: "IMO 0000002", flag: "Placeholder Flag State", aisStatus: "Gap detected", lastGapHours: 36, lastPort: "Placeholder Port B", ownershipStatus: "Flagged", ownershipNote: "Registered manager linked to a flagged ownership network (demo)" },
      { name: "MV Placeholder Horizon", imo: "IMO 0000003", flag: "Placeholder Flag State", aisStatus: "Active", lastGapHours: null, lastPort: "Placeholder Port C", ownershipStatus: "Clear" },
    ],
    deals: [
      { ref: "ENV-S-1042", counterparty: "Meridian Sulphur Partners Ltd", volume: "6,000 MT", status: "Cleared" },
      { ref: "ENV-S-1043", counterparty: "Alloy Bridge Trading FZE", volume: "4,500 MT", status: "Cleared" },
      { ref: "ENV-S-1044", counterparty: "Sulfur Corporation International", volume: "3,000 MT", status: "Locked", lockReason: "91% fuzzy match against sanctions watchlist entry — pending compliance clearance (demo)" },
    ],
    auditTrail: [
      { timestamp: "Placeholder timestamp", entity: "Sulfur Corporation International", matchScore: 91, triggeredBy: "Fuzzy name match (counterparty screening)", reviewer: "Placeholder Compliance Officer", action: "Transaction flagged, deal locked pending review" },
      { timestamp: "Placeholder timestamp", entity: "MV Placeholder Current", matchScore: 100, triggeredBy: "Vessel ownership screening", reviewer: "Placeholder Compliance Officer", action: "Vessel flagged, cargo booking held" },
      { timestamp: "Placeholder timestamp", entity: "Vantell Freight & Forwarding Co.", matchScore: 0, triggeredBy: "Enhanced due diligence trigger (geo-fenced region)", reviewer: "Placeholder Compliance Analyst", action: "EDD questionnaire issued, under review" },
    ],
    watchlistExample: { candidate: "Sulfur Corporation International", watchlistEntry: "Sulphur Corp", score: 91 },
  },
  {
    key: "urea",
    label: "Bulk Urea",
    tradeLabel: "Bulk Urea Trade",
    counterparties: [
      { name: "Haldor Prill Trading Co.", role: "Seller", country: "Placeholder — Origin Region", matchScore: null, status: "Cleared" },
      { name: "Westfield Agri-Supply Ltd", role: "Buyer", country: "Placeholder — Destination Region", matchScore: 8, status: "Cleared" },
      { name: "Kestrel Granular Resources Inc.", role: "Buyer", country: "Placeholder — Destination Region", matchScore: 88, status: "Flagged", note: "Fuzzy match against watchlist entry \"Kestral Granular Resource Grp\" (demo)" },
      { name: "Blue Reach Shipbrokers Pte", role: "Ship Broker", country: "Placeholder — Hub Region", matchScore: null, status: "Cleared" },
      { name: "Tarnholt Logistics Group", role: "Freight Forwarder", country: "Placeholder — Hub Region", matchScore: 15, status: "Cleared" },
    ],
    vessels: [
      { name: "MV Placeholder Granary", imo: "IMO 0000011", flag: "Placeholder Flag State", aisStatus: "Active", lastGapHours: null, lastPort: "Placeholder Port D", ownershipStatus: "Clear" },
      { name: "MV Placeholder Tradewind", imo: "IMO 0000012", flag: "Placeholder Flag State", aisStatus: "Gap detected", lastGapHours: 19, lastPort: "Placeholder Port E", ownershipStatus: "Clear" },
      { name: "MV Placeholder Overland", imo: "IMO 0000013", flag: "Placeholder Flag State", aisStatus: "Active", lastGapHours: null, lastPort: "Placeholder Port F", ownershipStatus: "Clear" },
    ],
    deals: [
      { ref: "ENV-U-2210", counterparty: "Haldor Prill Trading Co.", volume: "12,000 MT", status: "Cleared" },
      { ref: "ENV-U-2211", counterparty: "Westfield Agri-Supply Ltd", volume: "8,000 MT", status: "Cleared" },
      { ref: "ENV-U-2212", counterparty: "Kestrel Granular Resources Inc.", volume: "5,500 MT", status: "Locked", lockReason: "88% fuzzy match against sanctions watchlist entry — pending compliance clearance (demo)" },
    ],
    auditTrail: [
      { timestamp: "Placeholder timestamp", entity: "Kestrel Granular Resources Inc.", matchScore: 88, triggeredBy: "Fuzzy name match (counterparty screening)", reviewer: "Placeholder Compliance Officer", action: "Transaction flagged, deal locked pending review" },
      { timestamp: "Placeholder timestamp", entity: "MV Placeholder Tradewind", matchScore: 0, triggeredBy: "AIS gap analysis (19h dark period)", reviewer: "Placeholder Compliance Analyst", action: "Gap logged, cleared after review of port agent confirmation" },
    ],
    watchlistExample: { candidate: "Kestrel Granular Resources Inc.", watchlistEntry: "Kestral Granular Resource Grp", score: 88 },
  },
];

export const DATA_SOURCES = [
  { system: "ERP System", detail: "Counterparty master records, trade documentation", status: "Connected", lastSync: "Placeholder sync time" },
  { system: "Logistics Management Software", detail: "Vessel nominations, port agents, freight bookings", status: "Connected", lastSync: "Placeholder sync time" },
];

export const ENTITY_INGEST = [
  { label: "Buyers", count: "Placeholder count" },
  { label: "Sellers", count: "Placeholder count" },
  { label: "Ship brokers", count: "Placeholder count" },
  { label: "Freight forwarders", count: "Placeholder count" },
];

export const ESCALATION_STEPS = [
  { no: "01", title: "Match found", body: "The fuzzy-matching engine flags a name, vessel or ownership record above the configured threshold." },
  { no: "02", title: "Transaction flagged", body: "The related deal is marked for review and automatically locked against further execution." },
  { no: "03", title: "Compliance officer notified", body: "A designated reviewer is alerted with the match detail, score and source record." },
  { no: "04", title: "Audit trail generated", body: "Every flag, review and decision is logged — why it matched, who reviewed it, and what was decided." },
];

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

export const FUZZY_PRESETS = [
  { key: "high", label: "High sensitivity", threshold: 75, blurb: "Wider net, more false positives" },
  { key: "balanced", label: "Balanced", threshold: 87, blurb: "Recommended 85–90% range" },
  { key: "low", label: "Low sensitivity", threshold: 95, blurb: "Fewer alerts, higher miss risk" },
] as const;
