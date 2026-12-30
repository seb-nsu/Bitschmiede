// TEC-R88: Erst die Oberfläche rechnet bp und Cent in Anzeigewerte um.
import type { Lang } from "./texts";

const locale = (lang: Lang) => (lang === "de" ? "de-DE" : "en-US");

/** Wertung mit einer Nachkommastelle, z. B. 7,4. */
export function fmtScore(bp: number, lang: Lang): string {
  return (Math.trunc(bp / 1000) / 10).toLocaleString(locale(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** Balken mit Vorzeichen und zwei Nachkommastellen, z. B. +0,35 oder −1,20. */
export function fmtBar(bp: number, lang: Lang): string {
  const v = (bp / 10000).toLocaleString(locale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "always" });
  return v.replace("-", "−");
}

/** Faktoren mit zwei Nachkommastellen. */
export function fmtFactor(bp: number, lang: Lang): string {
  return (bp / 10000).toLocaleString(locale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Prozent mit einer Nachkommastelle. */
export function fmtPct(bp: number, lang: Lang): string {
  return (bp / 10000).toLocaleString(locale(lang), { style: "percent", minimumFractionDigits: 0, maximumFractionDigits: 1 });
}

/** ZIE-R43: Zahlenformat kurz (1,2 Mio. $) oder voll (1.234.567 $); gesetzt von den Darstellungs-Einstellungen. */
let numberMode: "kurz" | "voll" = "voll";

export function setNumberMode(mode: "kurz" | "voll"): void {
  numberMode = mode;
}

/** Geld im gewählten Format; kurz erst ab 10.000 $, darunter bleibt es genau. */
export function fmtMoney(cent: number, lang: Lang): string {
  if (numberMode === "kurz" && Math.abs(cent) >= 1_000_000) {
    return (cent / 100).toLocaleString(locale(lang), { style: "currency", currency: "USD", notation: "compact", compactDisplay: "short", maximumFractionDigits: 1 });
  }
  return fmtMoneyFull(cent, lang);
}

/** Immer kurz (ab 10.000 $), für enge Stellen wie Monatsbalken; der volle Wert gehört dann in den Tooltip. */
export function fmtMoneyShort(cent: number, lang: Lang): string {
  if (Math.abs(cent) < 1_000_000) return fmtMoneyFull(cent, lang);
  return (cent / 100).toLocaleString(locale(lang), { style: "currency", currency: "USD", notation: "compact", compactDisplay: "short", maximumFractionDigits: 1 });
}

/** ZIE-R43: Tooltips zeigen immer den vollen Wert. */
export function fmtMoneyFull(cent: number, lang: Lang): string {
  return (cent / 100).toLocaleString(locale(lang), { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export function fmtInt(n: number, lang: Lang): string {
  return n.toLocaleString(locale(lang));
}

/** Q-Punkte mit einer Nachkommastelle. */
export function fmtQ(bp: number, lang: Lang): string {
  return (bp / 10000).toLocaleString(locale(lang), { maximumFractionDigits: 1 });
}

// Zahlen einlesen: Gegenstück zur Anzeige oben. Beide gehören zusammen, tests/unit/zahlenfeld.test.ts prüft den Rundlauf.
// Gerechnet wird in ganzen Einheiten der letzten Nachkommastelle (decimals 2: Cent oder bp eines Prozentwerts).

/** Kürzel, die Intl in fmtMoney anzeigt („Tsd.“ zusätzlich, weil es im Spieltext steht), als Zehnerpotenz. */
const UNITS: Record<Lang, Record<string, number>> = {
  de: { tsd: 3, mio: 6, mrd: 9, bio: 12 },
  en: { k: 3, m: 6, b: 9, t: 12 },
};
// ANNAHME: Fremde Schreibweisen („1.5“ im Deutschen, „1,5“ im Englischen) werden abgelehnt, nicht gedeutet.
/** Ziffern mit Tausendertrennung nur in Dreiergruppen; so wird „1.5“ im Deutschen nicht still zu 15. */
const DIGITS: Record<Lang, RegExp> = {
  de: /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/,
  en: /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/,
};

/** Wert so, wie er im Eingabefeld steht: volle Genauigkeit, Trennzeichen der Sprache, ohne Währung. */
export function fmtInput(value: number, lang: Lang, decimals = 0): string {
  return (value / 10 ** decimals).toLocaleString(locale(lang), { maximumFractionDigits: decimals });
}

export type NumberProblem = "unreadable" | "units" | "decimals" | "range";
export interface NumberRules {
  /** Erlaubte Nachkommastellen; der Wert zählt in Einheiten der letzten Stelle. */
  decimals?: number;
  min?: number;
  max?: number;
  /** Ein leeres Feld ist erlaubt und bedeutet „keine Angabe“ (null). */
  optional?: boolean;
  /** false: Kürzel wie „Mio.“ ablehnen, weil das Feld selbst schon eine Einheit hat. */
  units?: boolean;
}

/** Liest eine Zahl in der Schreibweise der Sprache. Unlesbares ergibt NaN samt Grund, nie eine geratene Zahl. */
export function readNumber(text: string, lang: Lang, rules: NumberRules = {}): { value: number | null; problem: NumberProblem | null } {
  const { decimals = 0, min = -Infinity, max = Infinity, optional = false, units = true } = rules;
  const fail = (problem: NumberProblem) => ({ value: NaN, problem });
  const clean = text.replace(/\s+/g, " ").replace("−", "-").trim();
  if (clean === "" && optional) return { value: null, problem: null };
  const m = /^([+-]?) ?\$? ?([\d.,]+) ?(?:([a-z]+)\.?)? ?\$?$/i.exec(clean);
  const digits = m && DIGITS[lang].exec(m[2]!);
  const power = m?.[3] === undefined ? 0 : UNITS[lang][m[3].toLowerCase()];
  if (!m || !digits || power === undefined) return fail("unreadable");
  if (m[3] !== undefined && !units) return fail("units");
  // Exponent im Text statt Multiplikation: 1,1 Mio. bleibt genau 1100000.
  const value = Number(`${m[1]}${digits[1]!.replace(/[.,]/g, "")}.${digits[2] ?? "0"}e${power + decimals}`) || 0;
  if (!Number.isInteger(value)) return fail("decimals");
  if (value < min || value > max || !Number.isSafeInteger(value)) return fail("range");
  return { value, problem: null };
}
