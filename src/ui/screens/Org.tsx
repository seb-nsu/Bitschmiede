// UI-R21: Firma = Organigramm. Das Studio oben, darunter je ein Knoten für jedes laufende Projekt, das Engine-Team,
// Aufträge und freie Leute, jeweils mit Köpfen. Reine Anzeige; zugewiesen wird weiter über die Listen darunter
// (UI-R22, Menü-Alternative).
import type { ViewModel } from "../../sim/view/view";
import type { T } from "../texts";
import { Icon } from "../icons";
import { GameCover } from "../cover";
import { Heads } from "./Pulse";

interface Node { key: string; label: string; ids: number[]; genre?: string; theme?: string; id?: number; kind: "project" | "engine" | "contract" | "free" }

export function OrgChart({ view, t }: { view: ViewModel; t: T }) {
  const of = (kind: string, id?: number) => view.people.filter((p) => p.assignment?.kind === kind && (id === undefined || p.assignment.id === id)).map((p) => p.id);
  const nodes: Node[] = [
    ...view.active.map((p) => ({ key: `p${p.id}`, label: p.title, ids: of("project", p.id), genre: p.genre, theme: p.theme, id: p.id, kind: "project" as const })),
    ...(view.engine ? [{ key: "engine", label: t("team.engine"), ids: of("engine"), kind: "engine" as const }] : []),
    { key: "contract", label: t("org.contracts"), ids: of("contract"), kind: "contract" as const },
    { key: "free", label: t("team.free"), ids: view.people.filter((p) => p.assignment === null).map((p) => p.id), kind: "free" as const },
  ].filter((n) => n.ids.length > 0 || n.kind === "project");
  return (
    <figure className="org" aria-label={t("org.title")}>
      <div className="org-root">
        <strong>{t("ranking.you")}</strong>
        <span className="small muted">{t("office.current.short", { office: t(`office.${view.office.id}`), n: view.people.length })}</span>
      </div>
      <ul className="org-children">
        {nodes.map((n) => (
          <li key={n.key} className={`org-node org-${n.kind}`}>
            <div className="org-box">
              {n.kind === "project" && n.genre && n.theme && n.id !== undefined
                ? <GameCover id={n.id} title={n.label} genre={n.genre} theme={n.theme} epoch={view.stage.epoch} width={34} />
                : <span className="org-badge" aria-hidden="true">{n.kind === "engine" ? <Icon kind="area" id="technik" size="1.4em" /> : n.kind === "contract" ? "§" : "…"}</span>}
              <span className="org-label"><strong>{n.label}</strong><span className="small muted">{t("org.people", { n: n.ids.length })}</span></span>
            </div>
            {n.ids.length > 0 && <Heads ids={n.ids} view={view} />}
          </li>
        ))}
      </ul>
    </figure>
  );
}
