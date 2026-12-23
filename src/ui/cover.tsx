// UI-R20 „Dinge statt Zahlen“: Spiele bekommen ein Cover, Plattformen eine Geräte-Silhouette. Beides wird aus Daten
// gezeichnet (SVG, keine Bilddateien, keine KI-Grafik): Farben aus Thema und Genre, Motiv aus den Genre-Symbolen,
// Hülle nach Epoche (80er Modul-Etikett, 90er Großkarton, 2000er Hülle, 2010er Kachel, 2020er Store-Kachel).
import { iconPaths } from "./icons";

/** Stabiler Streuwert aus einem Text (nur Anzeige, kein Spielzufall). */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${h % 360} ${s}% ${l}%)`;
}

/** Epoche der Hülle aus dem Jahr: 1985 → "80", 2005 → "00"; ab 2030 gilt die 2020er-Hülle. */
export function epochOfYear(year: number): string {
  if (year >= 2020) return "20";
  return String(Math.floor((year % 100) / 10) * 10).padStart(2, "0");
}

/** Titel in höchstens zwei Zeilen, an Wortgrenzen getrennt. */
function titleLines(title: string, max: number): string[] {
  const words = title.split(/\s+/);
  const lines: string[] = [""];
  for (const w of words) {
    const cur = lines[lines.length - 1]!;
    if (!cur) lines[lines.length - 1] = w;
    else if ((cur + " " + w).length <= max) lines[lines.length - 1] = cur + " " + w;
    else if (lines.length < 2) lines.push(w);
    else { lines[1] = (lines[1] + " " + w).slice(0, max - 1) + "…"; break; }
  }
  return lines.map((l) => (l.length > max ? l.slice(0, max - 1) + "…" : l));
}

function Motif({ genre, x, y, size, color }: { genre: string; x: number; y: number; size: number; color: string }) {
  const paths = iconPaths("genre", genre);
  const k = size / 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" stroke={color} strokeWidth={1.8 / Math.max(0.6, k * 0.6)} strokeLinecap="round" strokeLinejoin="round">
      {paths ? paths.map((d, i) => <path key={i} d={d} />) : <circle cx="12" cy="12" r="9" />}
    </g>
  );
}

export interface CoverProps {
  id: string | number;
  title: string;
  genre: string;
  theme: string;
  /** Epoche der Hülle ("80", "90", "00", "10", "20"). */
  epoch: string;
  /** Breite in px; das Cover ist 3:4. */
  width?: number;
}

/** Spiel-Cover, 60 × 80 Einheiten. Schmuck neben dem Titel; der Name steht immer auch als Text daneben. */
export function GameCover({ id, title, genre, theme, epoch, width = 60 }: CoverProps) {
  const h1 = hash(theme);
  const h2 = hash(genre + ":" + String(id));
  const base = h1 % 360;
  const alt = (base + 140 + (h2 % 80)) % 360;
  const gid = `cv${String(id).replace(/[^a-zA-Z0-9]/g, "")}${epoch}`;
  const lines = titleLines(title, epoch === "80" ? 11 : 12);
  const common = { className: `cover cover-${epoch}`, viewBox: "0 0 60 80", width, height: (width * 4) / 3, "aria-hidden": true as const };
  const titleText = (y: number, fill: string, size: number, family?: string, weight = 700) => (
    <text x="30" y={y} textAnchor="middle" fill={fill} fontSize={size} fontWeight={weight} fontFamily={family}>
      {lines.map((l, i) => <tspan key={i} x="30" dy={i === 0 ? 0 : size * 1.1}>{l}</tspan>)}
    </text>
  );
  switch (epoch) {
    case "80":
      // Modul- oder Kassettenetikett: dunkles Gehäuse, Streifen, Titel in Druckschrift.
      return (
        <svg {...common}>
          <rect x="0" y="0" width="60" height="80" rx="3" fill="#2b2b2b" />
          <rect x="4" y="6" width="52" height="62" rx="1.5" fill={hsl(base, 30, 88)} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x="4" y={44 + i * 4} width="52" height="3" fill={hsl(base + i * 25, 75, 50)} />)}
          <Motif genre={genre} x={18} y={16} size={24} color={hsl(alt, 60, 30)} />
          {titleText(12.5, "#222", 5.2, "ui-monospace, Consolas, monospace")}
          <rect x="22" y="72" width="16" height="5" rx="1" fill="#1a1a1a" />
        </svg>
      );
    case "90":
      // Großkarton: kräftiger Verlauf, schräges Band, Titel unten.
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={hsl(base, 70, 45)} />
              <stop offset="1" stopColor={hsl(alt, 65, 25)} />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="60" height="80" fill={`url(#${gid})`} />
          <path d="M0 52 L60 36 L60 46 L0 62 Z" fill="rgba(255,255,255,0.18)" />
          <Motif genre={genre} x={14} y={10} size={32} color="#fff" />
          <rect x="0" y="62" width="60" height="18" fill="rgba(0,0,0,0.55)" />
          {titleText(70, "#ffd34d", 6, undefined, 800)}
          <rect x="0.5" y="0.5" width="59" height="79" fill="none" stroke="rgba(0,0,0,0.5)" />
        </svg>
      );
    case "00":
      // Hülle mit Kopfleiste und Glanz.
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={hsl(base, 55, 55)} />
              <stop offset="1" stopColor={hsl(base, 60, 22)} />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="60" height="80" rx="3" fill={`url(#${gid})`} />
          <rect x="0" y="0" width="60" height="9" rx="3" fill={hsl(alt, 15, 92)} />
          <circle cx="30" cy="40" r="17" fill={hsl(alt, 70, 55)} opacity="0.35" />
          <Motif genre={genre} x={18} y={28} size={24} color="#fff" />
          {titleText(64, "#fff", 6)}
          <path d="M0 9 L60 9 L60 26 Q30 34 0 26 Z" fill="rgba(255,255,255,0.12)" />
        </svg>
      );
    case "10":
      // Flache Kachel: eine Farbe, großes Motiv, Titel klein unten links.
      return (
        <svg {...common}>
          <rect x="0" y="0" width="60" height="80" fill={hsl(base, 55, 50)} />
          <rect x="0" y="50" width="60" height="30" fill={hsl(base, 55, 42)} />
          <Motif genre={genre} x={16} y={12} size={28} color="#fff" />
          <text x="5" y="62" fill="#fff" fontSize="6" fontWeight="700">{lines[0]}</text>
          {lines[1] && <text x="5" y="69" fill="#fff" fontSize="6" fontWeight="700">{lines[1]}</text>}
        </svg>
      );
    default:
      // 2020er Store-Kachel: weicher Zweifarbverlauf, runde Ecken.
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={hsl(base, 70, 72)} />
              <stop offset="1" stopColor={hsl(alt, 60, 58)} />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="60" height="80" rx="9" fill={`url(#${gid})`} />
          <circle cx="44" cy="18" r="14" fill="rgba(255,255,255,0.25)" />
          <Motif genre={genre} x={16} y={14} size={28} color="#fff" />
          {titleText(62, "#fff", 6.2)}
        </svg>
      );
  }
}

/** Geräte-Silhouette nach Plattformtyp und Medium (UI-R20). Farbe stabil je Plattform. */
export function DeviceIcon({ id, type, medium, size = 36 }: { id: string; type: string; medium: string; size?: number }) {
  const hue = hash(id) % 360;
  const body = hsl(hue, 18, 62);
  const dark = hsl(hue, 20, 28);
  const accent = hsl(hue, 70, 52);
  const disc = medium === "cd" || medium === "dvd" || medium === "bluray";
  let shape;
  switch (type) {
    case "handheld":
      shape = (
        <g>
          <rect x="10" y="3" width="20" height="30" rx="3" fill={body} stroke={dark} />
          <rect x="13" y="6" width="14" height="11" rx="1" fill={dark} />
          <path d="M14 23h4M16 21v4" stroke={dark} strokeWidth="1.5" />
          <circle cx="24" cy="22" r="1.5" fill={accent} /><circle cx="26.5" cy="25" r="1.5" fill={accent} />
        </g>
      );
      break;
    case "mobil":
      shape = (
        <g>
          <rect x="13" y="2" width="14" height="32" rx="3" fill={dark} />
          <rect x="14.5" y="5" width="11" height="24" rx="1" fill={accent} opacity="0.8" />
          <rect x="18" y="30.5" width="4" height="1.5" rx="0.75" fill={body} />
        </g>
      );
      break;
    case "pc":
      shape = (
        <g>
          <rect x="4" y="4" width="24" height="18" rx="1.5" fill={dark} />
          <rect x="6" y="6" width="20" height="14" fill={accent} opacity="0.75" />
          <rect x="13" y="22" width="6" height="4" fill={body} />
          <rect x="8" y="26" width="16" height="2.5" rx="1" fill={body} />
          <rect x="30" y="8" width="7" height="22" rx="1" fill={body} stroke={dark} />
        </g>
      );
      break;
    case "heimcomputer":
      shape = (
        <g>
          <path d="M3 24 L8 14 H32 L37 24 Z" fill={body} stroke={dark} />
          {[0, 1, 2].map((r) => <rect key={r} x={10 + r} y={16 + r * 2.4} width={20 - r * 2} height="1.4" fill={dark} />)}
          <rect x="3" y="24" width="34" height="5" rx="1" fill={dark} />
          <rect x="30" y="25.5" width="4" height="1.5" fill={accent} />
        </g>
      );
      break;
    default:
      shape = (
        <g>
          <rect x="4" y="12" width="32" height="14" rx={disc ? 3 : 1.5} fill={body} stroke={dark} />
          {disc ? <circle cx="16" cy="19" r="4.5" fill="none" stroke={dark} /> : <rect x="10" y="9" width="14" height="5" fill={dark} />}
          <rect x="27" y="17" width="6" height="2" rx="1" fill={accent} />
          <path d="M8 30 q4 -4 8 0" fill="none" stroke={dark} strokeWidth="1.5" />
          <rect x="22" y="28" width="10" height="5" rx="2.5" fill={dark} />
        </g>
      );
  }
  return (
    <svg className="device" viewBox="0 0 40 36" width={size} height={(size * 36) / 40} aria-hidden="true">{shape}</svg>
  );
}

/** Firmenwappen für Rivalen und Rangliste: Form und Farben stabil aus dem Namen, darin die Anfangsbuchstaben. */
export function StudioEmblem({ name, size = 22 }: { name: string; size?: number }) {
  const h = hash(name);
  const hue = h % 360;
  const letters = name.split(/\s+/).filter((w) => /^[A-ZÄÖÜ]/.test(w)).slice(0, 2).map((w) => w[0]).join("") || name.slice(0, 1);
  const fill = hsl(hue, 55, 42);
  const edge = hsl(hue, 60, 24);
  const shapes = [
    <path key="s" d="M3 3h18v9c0 5-4 8-9 10C7 20 3 17 3 12z" />,
    <circle key="c" cx="12" cy="12" r="10" />,
    <path key="h" d="M12 2l9 5v10l-9 5-9-5V7z" />,
    <path key="d" d="M12 1.5l10.5 10.5L12 22.5 1.5 12z" />,
    <rect key="r" x="2.5" y="2.5" width="19" height="19" rx="4" />,
  ];
  return (
    <svg className="emblem" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <g fill={fill} stroke={edge} strokeWidth="1.5">{shapes[(h >>> 8) % shapes.length]}</g>
      <text x="12" y="15.5" textAnchor="middle" fontSize={letters.length > 1 ? 8.5 : 10} fontWeight="800" fill="#fff">{letters}</text>
    </svg>
  );
}

/** Wetter für einen Trend: Sonne (im Kommen), Wolken (normal), Regen (aus der Mode). */
export function WeatherIcon({ kind, size = 34 }: { kind: "up" | "flat" | "down"; size?: number }) {
  return (
    <svg className={`wx wx-${kind}`} viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      {kind === "up" && (
        <g>
          <g stroke="#f2a516" strokeWidth="2" strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="16" y1="3" x2="16" y2="7" transform={`rotate(${a} 16 16)`} />)}
          </g>
          <circle cx="16" cy="16" r="7" fill="#ffc83d" stroke="#e39a12" />
        </g>
      )}
      {kind !== "up" && (
        <g>
          {kind === "flat" && <circle cx="21" cy="11" r="5.5" fill="#ffc83d" stroke="#e39a12" />}
          <path d="M8 22a5 5 0 0 1 1-9.9A7 7 0 0 1 22.5 13 4.5 4.5 0 0 1 24 22z" fill={kind === "down" ? "#8d99a8" : "#e8edf3"} stroke={kind === "down" ? "#5d6876" : "#9aa6b4"} />
          {kind === "down" && (
            <g stroke="#3d8bd9" strokeWidth="2" strokeLinecap="round">
              <line x1="11" y1="25" x2="9.5" y2="29" /><line x1="16.5" y1="25" x2="15" y2="29" /><line x1="22" y1="25" x2="20.5" y2="29" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
