// Scaling, kitchen-fraction formatting and US/Metric conversion for recipe amounts.
// Pure functions only, so they can be unit-tested and used at build time.
import type { Ingredient, Unit } from "../data/types";

export type UnitSystem = "us" | "metric";
type Kind = "volume" | "weight" | "count";

/** `base` is millilitres for volume and grams for weight. Kitchen-rounded so 1 cup = 16 tbsp = 48 tsp exactly. */
export const UNIT_INFO: Record<Unit, { kind: Kind; base: number; metric?: boolean; plural?: string }> = {
  tsp: { kind: "volume", base: 5 },
  tbsp: { kind: "volume", base: 15 },
  "fl oz": { kind: "volume", base: 30 },
  cup: { kind: "volume", base: 240, plural: "cups" },
  pint: { kind: "volume", base: 480, plural: "pints" },
  quart: { kind: "volume", base: 960, plural: "quarts" },
  gallon: { kind: "volume", base: 3840, plural: "gallons" },
  ml: { kind: "volume", base: 1, metric: true },
  l: { kind: "volume", base: 1000, metric: true },
  oz: { kind: "weight", base: 28.35 },
  lb: { kind: "weight", base: 453.6 },
  g: { kind: "weight", base: 1, metric: true },
  kg: { kind: "weight", base: 1000, metric: true },
  pinch: { kind: "count", base: 1, plural: "pinches" },
  dash: { kind: "count", base: 1, plural: "dashes" },
  clove: { kind: "count", base: 1, plural: "cloves" },
  can: { kind: "count", base: 1, plural: "cans" },
  package: { kind: "count", base: 1, plural: "packages" },
  stick: { kind: "count", base: 1, plural: "sticks" },
  piece: { kind: "count", base: 1, plural: "pieces" },
  whole: { kind: "count", base: 1 },
  slice: { kind: "count", base: 1, plural: "slices" },
  stalk: { kind: "count", base: 1, plural: "stalks" },
  sprig: { kind: "count", base: 1, plural: "sprigs" },
  bunch: { kind: "count", base: 1, plural: "bunches" },
  head: { kind: "count", base: 1, plural: "heads" },
  jar: { kind: "count", base: 1, plural: "jars" },
  envelope: { kind: "count", base: 1, plural: "envelopes" },
};

const EPS = 0.012;
const GLYPH: [number, string][] = [
  [0, ""],
  [1 / 8, "⅛"],
  [1 / 4, "¼"],
  [1 / 3, "⅓"],
  [1 / 2, "½"],
  [2 / 3, "⅔"],
  [3 / 4, "¾"],
  [1, ""],
];

/** A number as a cook would write it: 1.5 -> "1½", 0.33 -> "⅓", 0.25 -> "¼", 2 -> "2". */
export function formatFraction(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value >= 20) return String(Math.round(value));
  let whole = Math.floor(value);
  const frac = value - whole;
  let best = GLYPH[0]!;
  for (const g of GLYPH) if (Math.abs(g[0] - frac) < Math.abs(best[0] - frac)) best = g;
  if (best[0] === 1) whole += 1;
  return `${whole || ""}${best[1]}` || "⅛";
}

const label = (unit: Unit, plural: boolean) => (plural ? (UNIT_INFO[unit].plural ?? unit) : unit);
const isPlural = (value: number) => value > 1 + EPS;
const range = (lo: string, hi: string | null) => (hi != null && hi !== lo ? `${lo}–${hi}` : lo);

// --- US measuring cups and spoons -----------------------------------------------------------
type Spoon = "cup" | "tbsp" | "tsp";
const TSP: Record<Spoon, number> = { cup: 48, tbsp: 3, tsp: 1 };
const PARTS: Record<Spoon, number[]> = {
  cup: [0, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4],
  tbsp: [0, 1 / 2],
  tsp: [0, 1 / 8, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4],
};
const LEAST: Record<Spoon, number> = { cup: 1 / 4, tbsp: 1, tsp: 1 / 8 };
const SPOONS: Spoon[] = ["cup", "tbsp", "tsp"];
const isSpoon = (u: Unit): u is Spoon => u === "cup" || u === "tbsp" || u === "tsp";

/** True when a measuring cup or spoon of that kind can measure the value. */
function measurable(v: number, unit: Spoon): boolean {
  if (v < LEAST[unit] - EPS) return false;
  const frac = v - Math.floor(v + EPS);
  return PARTS[unit].some((p) => Math.abs(p - frac) < EPS);
}
const one = (v: number, unit: Unit) => `${formatFraction(v)} ${label(unit, isPlural(v))}`;

/**
 * A US volume (given in teaspoons) as one or two measures a cook actually owns:
 * ⅛ cup -> "2 tbsp", ⅙ cup -> "2 tbsp + 2 tsp", 3 tsp -> "1 tbsp" stays "3 tsp" only if asked for in tsp.
 * Returns null when there is no tidy form.
 */
export function kitchenMeasure(tsp: number, unit: Spoon): string | null {
  const v = tsp / TSP[unit];
  if (measurable(v, unit)) return one(v, unit);
  if (tsp < 1 / 8 - EPS) return tsp < 0.03 ? null : "a pinch";
  const cups: number[] = [0];
  if (unit === "cup") {
    for (const whole of [Math.floor(v + EPS), Math.floor(v + EPS) - 1]) {
      if (whole < 0) continue;
      for (const p of PARTS.cup) if (whole + p > 0 && whole + p <= v + EPS) cups.push(whole + p);
    }
  }
  let best: { terms: number; c: number; t: number; s: number } | null = null;
  for (const c of cups) {
    const rest = tsp - c * 48;
    if (unit === "cup" && rest >= 12 - EPS) continue; // ¼ cup or more belongs in the cup measure
    let t = unit === "tsp" ? 0 : Math.floor(rest / 3 + EPS);
    let s = Math.round((rest - t * 3) * 8) / 8;
    if (s >= 3 && unit !== "tsp") {
      t += 1;
      s = 0;
    }
    const terms = [c, t, s].filter((x) => x > 0).length;
    const better =
      !best ||
      terms < best.terms ||
      (terms === best.terms && ((s === 0) !== (best.s === 0) ? s === 0 : c > best.c));
    if (better) best = { terms, c, t, s };
  }
  if (!best || best.terms === 0) return null;
  if (best.terms > 2) {
    // Three measures are worth it only when rounding to one would change the amount noticeably.
    const whole = Math.floor(v);
    const frac = v - whole;
    let near = 0;
    for (const [g] of GLYPH) if (Math.abs(g - frac) < Math.abs(near - frac)) near = g;
    if (Math.abs(whole + near - v) / v < 0.04) return null;
  }
  return [
    best.c ? one(best.c, "cup") : "",
    best.t ? one(best.t, "tbsp") : "",
    best.s ? one(best.s, "tsp") : "",
  ]
    .filter(Boolean)
    .join(" + ");
}

// --- Metric rounding -------------------------------------------------------------------------
const trim = (n: number) => String(Math.round(n * 100) / 100);
/** Converted amounts are rounded the way a metric recipe is written (5 ml, 240 ml, 450 g). */
function roundMetric(v: number, big: boolean): string {
  if (big) return trim(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
  const r = v < 10 ? Math.round(v * 2) / 2 : v < 250 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10;
  return trim(r);
}
/** Amounts already written in metric keep their precision. */
function exactMetric(v: number): string {
  return trim(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
}

function metricAmount(kind: "volume" | "weight", lo: number, hi: number | null, exact: boolean): string {
  const big = lo >= 1000;
  const unit = kind === "volume" ? (big ? "l" : "ml") : big ? "kg" : "g";
  const show = (base: number) => {
    const v = big ? base / 1000 : base;
    return exact ? exactMetric(v) : roundMetric(v, big);
  };
  return `${range(show(lo), hi != null ? show(hi) : null)} ${unit}`;
}

function usVolume(mlLo: number, mlHi: number | null, from: Unit): string {
  const info = UNIT_INFO[from];
  if (info.metric) {
    // Coming from metric there is no "right" cup, so pick the nearest familiar measure.
    const unit: Spoon = mlLo < 15 ? "tsp" : mlLo < 60 ? "tbsp" : "cup";
    const v = (ml: number) => {
      const exact = ml / UNIT_INFO[unit].base;
      if (unit !== "cup") return exact;
      // Measuring cups have no ⅛ mark: snap to the nearest quarter or third.
      const whole = Math.floor(exact);
      let near = 0;
      for (const p of [...PARTS.cup, 1]) if (Math.abs(p - (exact - whole)) < Math.abs(near - (exact - whole))) near = p;
      return whole + near;
    };
    const text = range(formatFraction(v(mlLo)), mlHi != null ? formatFraction(v(mlHi)) : null);
    return `${text} ${label(unit, isPlural(mlHi != null ? v(mlHi) : v(mlLo)))}`;
  }
  let unit = from;
  if (!isSpoon(unit)) {
    const lo = mlLo / info.base;
    const hi = mlHi != null ? mlHi / info.base : null;
    const step = unit === "fl oz" ? 0.5 : 0.25;
    const tidy = (v: number) => v >= step - EPS && Math.abs(v / step - Math.round(v / step)) < EPS;
    if (unit === "fl oz" || (tidy(lo) && (hi == null || tidy(hi)))) {
      const text = range(formatFraction(lo), hi != null ? formatFraction(hi) : null);
      return `${text} ${label(unit, isPlural(hi ?? lo))}`;
    }
    unit = "cup"; // half of a pint is easier to measure as 1 cup
  }
  const tspLo = mlLo / 5;
  const tspHi = mlHi != null ? mlHi / 5 : null;
  if (tspHi == null) {
    const shown = kitchenMeasure(tspLo, unit);
    if (shown) return shown;
  } else {
    for (const u of SPOONS.slice(SPOONS.indexOf(unit))) {
      const x = tspLo / TSP[u];
      const y = tspHi / TSP[u];
      if (measurable(x, u) && measurable(y, u)) {
        return `${range(formatFraction(x), formatFraction(y))} ${label(u, isPlural(y))}`;
      }
    }
  }
  const x = tspLo / TSP[unit];
  const y = tspHi != null ? tspHi / TSP[unit] : null;
  return `${range(formatFraction(x), y != null ? formatFraction(y) : null)} ${label(unit, isPlural(y ?? x))}`;
}

function usWeight(gLo: number, gHi: number | null, from: Unit): string {
  const quarter = (v: number) => Math.abs(v * 4 - Math.round(v * 4)) < EPS * 4;
  const lb = gLo / 453.6;
  let unit: "oz" | "lb";
  if (UNIT_INFO[from].metric) unit = lb >= 1 - EPS ? "lb" : "oz";
  else if (from === "oz") unit = lb >= 1 - EPS && quarter(lb) ? "lb" : "oz";
  else unit = lb >= 1 - EPS || quarter(lb) ? "lb" : "oz";
  const v = (g: number) => g / UNIT_INFO[unit].base;
  const text = range(formatFraction(v(gLo)), gHi != null ? formatFraction(v(gHi)) : null);
  return `${text} ${unit}`;
}

/**
 * The amount of one ingredient at a recipe size and in a unit system, ready to print:
 * "1½ cups", "2 tbsp", "350 g", "2–3 cloves", "3". Ingredients with no quantity return "".
 */
export function formatAmount(
  ingredient: Pick<Ingredient, "quantity" | "unit">,
  factor: number,
  system: UnitSystem,
): string {
  const q = ingredient.quantity;
  if (q == null) return "";
  const lo = (Array.isArray(q) ? q[0] : q) * factor;
  const hi = Array.isArray(q) ? q[1] * factor : null;
  const unit = ingredient.unit;
  const counted = range(formatFraction(lo), hi != null ? formatFraction(hi) : null);
  if (!unit) return counted;
  const info = UNIT_INFO[unit];
  if (unit === "pinch" || unit === "dash") {
    // Nobody measures half a pinch: these stay whole and never drop below one.
    const whole = (n: number) => Math.max(1, Math.round(n));
    return `${range(formatFraction(whole(lo)), hi != null ? formatFraction(whole(hi)) : null)} ${label(unit, isPlural(whole(hi ?? lo)))}`;
  }
  if (info.kind === "count") return `${counted} ${label(unit, isPlural(hi ?? lo))}`;
  const baseLo = lo * info.base;
  const baseHi = hi != null ? hi * info.base : null;
  if (system === "metric") return metricAmount(info.kind, baseLo, baseHi, !!info.metric);
  return info.kind === "volume" ? usVolume(baseLo, baseHi, unit) : usWeight(baseLo, baseHi, unit);
}

/** The whole ingredient line as plain text, e.g. for printing or search: "1½ cups all-purpose flour, sifted". */
export function ingredientLine(ingredient: Ingredient, factor: number, system: UnitSystem): string {
  const amount = formatAmount(ingredient, factor, system);
  return `${amount ? `${amount} ` : ""}${ingredient.item}${ingredient.note ? `, ${ingredient.note}` : ""}`;
}

const round5 = (n: number) => Math.round(n / 5) * 5;
const toC = (f: number) => round5(((f - 32) * 5) / 9);
const toF = (c: number) => {
  const f = (c * 9) / 5 + 32;
  return f >= 300 ? Math.round(f / 25) * 25 : round5(f);
};

/** Oven temperatures inside step text: "350°F" -> "175°C" for metric, and "180°C" -> "350°F" for US. */
export function convertTemperatures(text: string, system: UnitSystem): string {
  return text.replace(
    /(\d{2,3})(\s*(?:-|–|to)\s*)?(\d{2,3})?\s*(?:°|º|\s?degrees?)\s*([FC])\b/gi,
    (all, a: string, sep: string | undefined, b: string | undefined, u: string) => {
      const from = u.toUpperCase();
      if ((system === "metric") === (from === "C")) return all;
      if (!!sep !== !!b) return all;
      const convert = from === "F" ? toC : toF;
      const sign = from === "F" ? "°C" : "°F";
      return b ? `${convert(+a)}${sep}${convert(+b)}${sign}` : `${convert(+a)}${sign}`;
    },
  );
}

/** Scale the first number (or range) in yield text: "24 cookies" at ½ -> "12 cookies". Text with no number is unchanged. */
export function scaleYield(text: string, factor: number): string {
  if (factor === 1) return text;
  const m = text.match(/(\d+(?:\.\d+)?)(\s*(?:-|–|to)\s*)(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)/);
  if (!m || m.index == null) return text;
  const shown = m[4]
    ? formatFraction(+m[4] * factor)
    : `${formatFraction(+m[1]! * factor)}${m[2]}${formatFraction(+m[3]! * factor)}`;
  let tail = text.slice(m.index + m[0].length);
  const count = +(m[4] ?? m[1] ?? 0) * factor;
  if (count > 1 && /^ loaf\b/i.test(tail)) tail = tail.replace(/^ loaf\b/i, " loaves");
  return text.slice(0, m.index) + shown + tail;
}

/** Servings at a recipe size: 6 at ½× -> "3", 6 at 1½ -> "9", [4, 6] at 2× -> "8–12". */
export function scaleServings(servings: number | [number, number], factor: number): string {
  if (Array.isArray(servings)) return range(formatFraction(servings[0] * factor), formatFraction(servings[1] * factor));
  return formatFraction(servings * factor);
}

export const SIZES = [0.5, 1, 2, 3] as const;
export const sizeLabel = (factor: number) => (factor === 0.5 ? "½×" : `${formatFraction(factor)}×`);
export const sizeName = (factor: number) =>
  factor === 0.5
    ? "half recipe"
    : factor === 1
      ? "full recipe"
      : factor === 2
        ? "double recipe"
        : factor === 3
          ? "triple recipe"
          : "resized";
