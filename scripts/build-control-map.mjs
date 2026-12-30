// Generates public/control-map.json: one Web Mercator path per country for Trade Control's map.
// Run with `npm run build:control-map`. The output is committed.
// Natural Earth draws Crimea inside Russia. Sanctions programmes treat it as an occupied region of
// Ukraine with its own embargo, so its ring is lifted out here and drawn as a jurisdiction of its own.
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const topo = require("world-atlas/countries-50m.json");
const W = 20000; // integer grid; the view scales it down by ten
const project = ([lon, lat]) => {
  const l = Math.max(-58, Math.min(80, lat));
  return [((lon + 180) / 360) * W, W / 2 - (W / (2 * Math.PI)) * Math.log(Math.tan(Math.PI / 4 + (l * Math.PI) / 360))];
};
// The atlas's short names, put back to the ones used in lib/control/data.ts.
const RENAME = {
  "Bosnia and Herz.": "Bosnia and Herzegovina", "Central African Rep.": "Central African Republic", "Dem. Rep. Congo": "DR Congo",
  "S. Sudan": "South Sudan", Turkey: "Türkiye", "British Virgin Is.": "British Virgin Islands", "United States of America": "United States",
  "Dominican Rep.": "Dominican Republic", "Eq. Guinea": "Equatorial Guinea", "W. Sahara": "Western Sahara", Macedonia: "North Macedonia",
  "Solomon Is.": "Solomon Islands", "Falkland Is.": "Falkland Islands", "Faeroe Is.": "Faroe Islands", "N. Cyprus": "Cyprus (north)",
};
const inside = ([x, y], ring) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
const ringPath = (ring) => {
  let last = null, out = "", n = 0;
  for (const c of ring) {
    const p = project(c).map(Math.round);
    if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 3.2) continue;
    out += last ? `l${p[0] - last[0]} ${p[1] - last[1]}` : `M${p[0]} ${p[1]}`;
    n++;
    last = p;
  }
  return n > 2 ? out + "z" : "";
};
const out = [];
let crimea = "";
for (const f of feature(topo, topo.objects.countries).features) {
  const name = RENAME[f.properties.name] ?? f.properties.name;
  if (name === "Antarctica") continue;
  let polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  if (name === "Russia") {
    polys = polys.filter((p) => {
      if (!inside([34.2, 45.2], p[0])) return true;
      crimea += p.map(ringPath).join("");
      return false;
    });
  }
  const d = polys.map((p) => p.map(ringPath).join("")).join("");
  if (d) out.push({ n: name, d });
}
if (!crimea) throw new Error("Crimea ring not found");
out.push({ n: "Crimea", d: crimea });
const json = JSON.stringify(out);
writeFileSync("public/control-map.json", json);
console.log(`${out.length} jurisdictions, ${(json.length / 1024).toFixed(0)} KB, crimea ${crimea.length}`);
