// Oberflächen-Zustand „lädt“: Nach SLOW_HINT_MS ohne Antwort erscheint ein Hinweis, dass es länger dauert
// (Prüfung Oberfläche 29.12.2026: Hinweis nach 15 Sekunden). Keine Spielzahl, deshalb nicht in data/base.
import { useEffect, useState } from "react";

export const SLOW_HINT_MS = 15_000;

/** true, sobald `active` ununterbrochen länger als `ms` gilt; fällt mit `active` sofort zurück. */
export function useSlowHint(active: boolean, ms = SLOW_HINT_MS): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) return undefined;
    const id = setTimeout(() => setSlow(true), ms);
    return () => { clearTimeout(id); setSlow(false); };
  }, [active, ms]);
  return active && slow;
}
