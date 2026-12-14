import { brands } from "./site";

export type ModelLine = { id: string; quantity: string; unit: string; note: string };
export const MAX_LINES = 25;
export const MAX_NOTE = 160;
export const modelUnits = ["pc", "m", "kg", "L", "set", "box", "roll", "pair"] as const;

export function foldSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim();
}
const compact = (s: string) => s.replaceAll(" ", "");

// The current brand profiles are the single source for model names. Only map
// a product PDF when the local file explicitly identifies that model.
const documents: Record<string, string> = {
  "katradis-improved-8": "katradis-improved-8-datasheet",
  "honeywell-bw-clip": "honeywell-bw-clip-brochure",
  "honeywell-bw-solo": "honeywell-bw-solo-brochure",
  "blackline-safety-g6-single-gas": "blackline-g6-brochure",
  "blackline-safety-g7-wearable": "blackline-g7-wearable-brochure",
  "blackline-safety-g7c-cellular": "blackline-g7c-datasheet",
  "blackline-safety-g8-wearable": "blackline-g8-datasheet",
  "blackline-safety-g7-exo": "blackline-g7-exo-brochure",
  "blackline-safety-exo-8-area-monitor": "blackline-exo8-area-monitor-brochure",
  "industrial-scientific-ventis-pro5": "industrial-scientific-ventis-pro5-brochure",
  "industrial-scientific-ventis-mx4": "industrial-scientific-ventis-mx4-brochure",
  "industrial-scientific-mx6-ibrid": "industrial-scientific-mx6-ibrid-brochure",
  "industrial-scientific-tango-tx2": "industrial-scientific-tango-tx2-spec",
};
const aliases: Record<string,string> = {
  katradis:"synthetic mooring rope ropes line lines cordage cordages amarrage cabo cabos amarracao",
  hempel:"marine coatings paint paints peinture peintures revetement revetements tinta tintas revestimentos",
  orlichem:"cleaning chemicals cleaner chemical produit produits chimiques nettoyage limpeza quimicos",
  honeywell:"gas detection monitor detectors detector detecteurs detecteur detecao detetores detetor gaz gases",
  "blackline-safety":"connected safety securite connectee seguranca conectada",
  hammelmann:"water jetting nettoyage pression limpeza pressao hull coque casco",
  "industrial-scientific":"gas detection instruments monitor detector detecteur detecteurs gaz detetor detecao gases",
};
const modelAliases: Record<string,string> = {
  "G6 single-gas":"G6 gas gaz",
  "G7 wearable":"G7 portable gas gaz vestivel",
  "G7c cellular":"G7c cellulaire celular",
  "G8 wearable":"G8 portable gas gaz vestivel",
  "EXO 8 area monitor":"EXO8 monitor zona zone",
  "DSX Docking Station":"DSX station accueil estacao base acoplamento",
  "XNX Universal Transmitter":"XNX transmetteur universel transmissor universal",
};
export const models = brands.flatMap(b => (b.keyProducts ?? []).map(name => {
  const key = foldSearch(name);
  const id = b.slug + "-" + key.replaceAll(" ", "-");
  const pdf = documents[id];
  return {
    id, name, slug: b.slug, brand: b.partnerName,
    pdf: pdf ? "/catalogues/" + pdf + ".pdf" : undefined,
    key, searchable: foldSearch([name, b.partnerName, b.name, aliases[b.slug], modelAliases[name]].join(" ")),
  };
}));

export function getModel(id: string) {
  return models.find(model => model.id === id);
}

export function searchModels(query: string) {
  const key = foldSearch(query.slice(0, 120));
  if (!key) return [];
  const terms = key.split(" ").filter(term => !["d", "de", "da", "do", "du"].includes(term));
  if (!terms.length) return [];
  const results = models.map(model => {
    const same = compact(model.key) === compact(key);
    const starts = compact(model.key).startsWith(compact(key));
    const match = compact(model.searchable).includes(compact(key)) ||
      terms.every(word => model.searchable.includes(word) || compact(model.key).includes(word));
    return { model, rank: same ? 0 : starts ? 1 : match ? 2 : 3 };
  });
  return results.filter(r => r.rank < 3).sort((a,b) => a.rank - b.rank).map(r => r.model);
}

// Shared validation for browser storage, repeat lists and form intake.
// Keep quantities as strings and accept the decimal comma used in FR and PT.
export function parseModelLines(raw: unknown): { items: ModelLine[]; error?: string } {
  if (raw === undefined || raw === null || raw === "") return { items: [] };
  const invalid = { items: [], error: "Invalid product list." };
  if (typeof raw === "string") {
    if (raw.length > 24000) return invalid;
    try { raw = JSON.parse(raw); } catch { return invalid; }
  }
  if (!Array.isArray(raw) || raw.length > MAX_LINES) return invalid;
  const items: ModelLine[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object" || typeof row.id !== "string" || !getModel(row.id) ||
        items.some(item => item.id === row.id) ||
        typeof row.quantity !== "string" || !/^[0-9]{1,8}([.,][0-9]{1,3})?$/.test(row.quantity) ||
        !modelUnits.includes(row.unit) || typeof row.note !== "string" || row.note.length > MAX_NOTE ||
        Array.from(row.note as string).some(ch => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127)) return invalid;
    const quantity = row.quantity.replace(",", ".");
    if (Number(quantity) <= 0) return invalid;
    items.push({ id: row.id, quantity, unit: row.unit, note: row.note.trim() });
  }
  return { items };
}
