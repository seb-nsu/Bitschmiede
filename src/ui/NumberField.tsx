// Gemeinsames Zahlenfeld (docs/OFFENE-FRAGEN.md, „Zahlenfelder ohne Prüfung“): liest die Schreibweise der Sprache samt
// Kürzeln und lehnt Unlesbares sichtbar ab. Ein ungültiges Feld meldet NaN; der Aufrufer sperrt damit seinen Knopf.
import { type InputHTMLAttributes, useId, useState } from "react";
import { fmtInput, type NumberRules, readNumber } from "./format";
import type { Lang, T } from "./texts";

type Value =
  | { optional: true; value: number | null; onChange: (value: number | null) => void }
  | { optional?: false; value: number; onChange: (value: number) => void };

type Props = Value & Omit<NumberRules, "optional"> & { step?: number; lang: Lang; t: T }
  & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "min" | "max" | "step" | "type">;

export function NumberField({ value, onChange, optional, decimals = 0, min, max, units, step, lang, t, onBlur, ...rest }: Props) {
  const [draft, setDraft] = useState<{ text: string; value: number | null; lang: Lang } | null>(null);
  // Prüfung Oberfläche 29.12.2026: Meldung erst nach dem Verlassen des Feldes; danach verschwindet sie sofort beim Korrigieren.
  const [touched, setTouched] = useState(false);
  const errorId = useId();
  // Der getippte Text gilt, solange er zum Wert passt; ein gültiger Wert wird nach einem Sprachwechsel neu geschrieben.
  const typed = draft !== null && Object.is(draft.value, value) && (draft.lang === lang || Number.isNaN(value)) ? draft : null;
  const text = typed?.text ?? (value === null || Number.isNaN(value) ? "" : fmtInput(value, lang, decimals));
  const rules = { decimals, min, max, units, optional };
  const { problem } = readNumber(text, typed?.lang ?? lang, rules);
  const showError = touched && problem !== null;
  const emit = onChange as (value: number | null) => void;
  const show = (n: number) => fmtInput(n, lang, decimals);
  const message = () => {
    if (problem === "range" && min !== undefined) return max === undefined ? t("number.min", { min: show(min) }) : t("number.range", { min: show(min), max: show(max) });
    if (problem === "decimals") return decimals === 0 ? t("number.whole") : t("number.decimals", { n: decimals });
    return t(units === false ? "number.plain" : "number.unreadable");
  };
  return (
    <>
      <input
        {...rest} inputMode="decimal" value={text} aria-invalid={showError} aria-describedby={showError ? errorId : undefined}
        onChange={(e) => {
          const next = readNumber(e.target.value, lang, rules).value;
          setDraft({ text: e.target.value, value: next, lang });
          emit(next);
        }}
        onKeyDown={(e) => {
          if (step === undefined || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
          e.preventDefault();
          const from = value === null || Number.isNaN(value) ? min ?? 0 : value;
          emit(Math.max(min ?? -Infinity, Math.min(max ?? Infinity, from + (e.key === "ArrowUp" ? step : -step))));
        }}
        onBlur={(e) => {
          setTouched(true);
          // Gelesenen Wert ausschreiben: aus „1,5 Mio.“ wird sichtbar „1.500.000“.
          if (problem === null) setDraft(null);
          onBlur?.(e);
        }}
      />
      {showError && <span id={errorId} role="alert" className="small field-error"> {message()}</span>}
    </>
  );
}
