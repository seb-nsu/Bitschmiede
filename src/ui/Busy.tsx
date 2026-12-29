// Zustand „lädt“ für Neues Spiel und Laden (Prüfung Oberfläche 29.12.2026): sofort eine Statuszeile,
// nach 15 Sekunden zusätzlich der Hinweis, dass es länger dauert, und was man tun kann.
import type { T } from "./texts";
import { useSlowHint } from "./useSlowHint";

export function BusyLine({ kind, t }: { kind: "start" | "load"; t: T }) {
  const slow = useSlowHint(true);
  return (
    <p className="small busy-line" role="status">
      <span className="busy-dot" aria-hidden="true" /> {t(kind === "start" ? "busy.start" : "busy.load")}
      {slow && <> {t("busy.slow")}</>}
    </p>
  );
}

export function BusyToast({ t }: { t: T }) {
  return <div className="toast info"><BusyLine kind="load" t={t} /></div>;
}
