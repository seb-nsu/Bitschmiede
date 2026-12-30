// Zahlenfelder: Einlesen passt zur Anzeige (docs/OFFENE-FRAGEN.md, „Zahlenfelder ohne Prüfung“).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { fmtInput, fmtInt, fmtMoneyFull, fmtMoneyShort, readNumber } from "../../src/ui/format";
import { NumberField } from "../../src/ui/NumberField";
import { type Lang, makeT } from "../../src/ui/texts";

const LANGS: Lang[] = ["de", "en"];
const cents = (text: string, lang: Lang) => readNumber(text, lang, { decimals: 2 }).value;

describe("Zahlen einlesen", () => {
  it("liest „1,5 Mio.“ als anderthalb Millionen, nicht als 15", () => {
    expect(cents("1,5 Mio.", "de")).toBe(150_000_000);
    expect(cents("1.5M", "en")).toBe(150_000_000);
  });

  it.each([
    ["de", "1.500.000", 1_500_000], ["de", "1500000", 1_500_000], ["de", "2,4 Mrd. $", 2_400_000_000], ["de", "3 bio", 3e12],
    ["de", "500 Tsd.", 500_000], ["de", "1,1mio", 1_100_000], ["de", "−1,5 Mio. $", -1_500_000], ["de", "+20", 20],
    ["en", "1,500,000", 1_500_000], ["en", "$2.4B", 2_400_000_000], ["en", "12.3k", 12_300], ["en", "-$1.5M", -1_500_000], ["en", "3T", 3e12],
  ] as const)("%s: %s", (lang, text, dollars) => {
    expect(readNumber(text, lang)).toEqual({ value: dollars, problem: null });
  });

  it.each([
    ["de", "viel"], ["de", ""], ["de", "1.5"], ["de", "1.5 Mio."], ["de", "1,5,0"], ["de", "12.34.567"], ["de", "1,5 M"], ["de", "5 Mio. 3"], ["de", "1e6"], ["de", "--5"], ["de", ","],
    ["en", "1,5"], ["en", "1.500.000"], ["en", "1,5 Mio."], ["en", "1.5MM"],
  ] as const)("%s lehnt „%s“ ab", (lang, text) => {
    expect(readNumber(text, lang)).toEqual({ value: NaN, problem: "unreadable" });
  });

  it("nennt den Grund: zu genau, außerhalb der Grenzen, Kürzel nicht erlaubt; leer nur, wo erlaubt", () => {
    expect(readNumber("1,5", "de").problem).toBe("decimals");
    expect(readNumber("1,555", "de", { decimals: 2 }).problem).toBe("decimals");
    expect(readNumber("-1", "de", { min: 0 }).problem).toBe("range");
    expect(readNumber("31", "de", { decimals: 2, max: 3000 }).problem).toBe("range");
    expect(readNumber("99999999 Bio.", "de").problem).toBe("range");
    expect(readNumber("2 Mio.", "de", { units: false }).problem).toBe("units");
    expect(readNumber(" ", "de", { optional: true })).toEqual({ value: null, problem: null });
  });
});

describe("Rundlauf: anzeigen, einlesen, gleicher Wert", () => {
  const amount = fc.integer({ min: -9_000_000_000_000, max: 9_000_000_000_000 });

  it.each(LANGS)("%s: Feldtext und ganze Zahlen genau", (lang) => {
    fc.assert(fc.property(amount, fc.constantFrom(0, 1, 2), (n, decimals) => {
      expect(readNumber(fmtInput(n, lang, decimals), lang, { decimals }).value).toBe(n);
      expect(readNumber(fmtInt(n, lang), lang).value).toBe(n);
    }));
  });

  it.each(LANGS)("%s: volle Geldanzeige auf den Dollar genau, kurze auf die angezeigte Stelle", (lang) => {
    fc.assert(fc.property(amount, fc.integer({ min: 0, max: 9 }), (n, shrink) => {
      const cent = Math.trunc(n / 10 ** shrink); // alle Größenordnungen, nicht nur Milliarden
      expect(Math.abs(cents(fmtMoneyFull(cent, lang), lang)! - cent)).toBeLessThanOrEqual(50);
      // Kurz zeigt höchstens eine Nachkommastelle der größten Einheit, also mindestens zwei gültige Ziffern.
      expect(Math.abs(cents(fmtMoneyShort(cent, lang), lang)! - cent)).toBeLessThanOrEqual(Math.max(50, Math.abs(cent) * 0.05));
    }));
  });
});

describe("Zahlenfeld", () => {
  it.each([["de", "1.234.567,5"], ["en", "1,234,567.5"]] as const)("%s: zeigt den Wert in der Schreibweise der Sprache", (lang, text) => {
    const html = renderToString(createElement(NumberField, { value: 123_456_750, onChange: () => {}, decimals: 2, lang, t: makeT(lang) }));
    expect(html).toContain(`value="${text}"`);
  });

  it("kein Bildschirm wandelt Zahlen an der gemeinsamen Funktion vorbei um", () => {
    const dir = "src/ui/screens";
    for (const file of readdirSync(dir)) {
      const code = readFileSync(join(dir, file), "utf8");
      expect(code, file).not.toMatch(/replace\(\/\[\^0-9\]/);
      // Ausnahme Startbildschirm: Jahre mit eigener Prüfung und Meldung.
      if (file !== "Start.tsx") expect(code, file).not.toMatch(/type="number"|inputMode=/);
    }
  });
});
