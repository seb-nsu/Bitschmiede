# Bitschmiede

Arbeitstitel bis 04.11.2026: „Game Studio Tycoon“ (Name gibt es schon als echte Spielreihe).

Wirtschaftssimulation: ein Spiele- und Engine-Studio von 1980 bis 2040 – Spiele und Engines entwickeln und lizenzieren, Marken aufbauen und handeln, Live-Betrieb, Konkurrenz mit Charakter.

> **English:** Business simulation game: run a game and engine studio from 1980 to 2040. Built in stages against a binding specification with rule IDs. The documents and the game texts are in German.

**Im Browser spielen:** https://seb-nsu.github.io/Bitschmiede/ · **Für Windows herunterladen:** [neueste Version](https://github.com/seb-nsu/Bitschmiede/releases/latest) (ZIP entpacken, `Bitschmiede.exe` doppelklicken)

![Zentrale mit Kennzahlen, Bühne und wartender Entscheidung](shots/p-zentrale.png)

![Projektansicht mit Phasen, Prognose und offenen Bugs](shots/p-projekte.png)

Die Bilder zeigen einen frühen Stand mit dem Arbeitstitel „Game Studio Tycoon“; neue Bilder folgen mit dem nächsten Release (`npm run ui:smoke` bzw. Bildschirmfotos aus dem Browser).

## Meine Rolle und wichtigste Entscheidungen

Ich bin Projektleiter und Product Owner dieses Projekts. Design-Dokument, Spezifikation, Etappenplan und Abnahme stammen von mir; den Code haben KI-Agenten (Claude Code) nach meiner Spezifikation geschrieben.

| Entscheidung | Begründung | Nachzulesen in |
| --- | --- | --- |
| Verbindliche Spezifikation mit Regel-IDs | Jede Regel ist in Tests, Code und Commits wiederzufinden | [S00 Übersicht](docs/spec/S00-Uebersicht-und-Abgleich.md) |
| Eine Abgleichstabelle entscheidet Widersprüche (A01–A47) | Widersprüche zwischen den Spezifikationen werden einmal und sichtbar gelöst | [S00, Abgleich](docs/spec/S00-Uebersicht-und-Abgleich.md#abgleich-zwischen-den-spezifikationen) |
| Offene Fragen werden dokumentiert, nicht still entschieden | Fehlt etwas in der Spezifikation, gilt die kleinste plausible Annahme, im Code markiert | [Offene Fragen](docs/OFFENE-FRAGEN.md) |
| Bau in Etappen, nichts wird vorgebaut | Jede Etappe hat einen Umsetzungsplan und wird einzeln abgenommen | [Roadmap](docs/ROADMAP.md) |
| Balancing über automatische Simulationsläufe | Alle Balancing-Zahlen liegen in Daten, nicht im Code; Bots spielen ganze Läufe durch | [Balancing-Bericht](reports/simulate.md) |
| Keine echten Firmen-, Marken- oder Personennamen | Das Spiel ist frei von fremden Rechten | [Projektregeln](CLAUDE.md) |

- **Konzept:** [Design-Dokument](docs/design/Design-Dokument.md) · [Spezifikation S00–S14](docs/spec/)
- **Planung:** [Roadmap bis 2.0](docs/ROADMAP.md) · [Umsetzungsplan Etappe 1](docs/UMSETZUNGSPLAN-Etappe-1.md)
- **Abnahme:** [Spieltest 1.0](docs/SPIELTEST-1.0.md) · [externer Prüfbericht](docs/archiv/Pruefbericht-3-Fable.md)

## Inhalt

| Pfad | Was |
| --- | --- |
| `CLAUDE.md` | Projektregeln für Claude Code |
| `docs/STARTAUFTRAG-Etappe-0.md` | Erster Auftrag: Prototyp der Kernschleife (abgeschlossen) |
| `docs/design/Konzept-Prototyp-0b.md` | Prototyp-Schritt 0b: Entscheidungen, Personen, Aufträge (abgeschlossen) |
| `docs/UMSETZUNGSPLAN-Etappe-1.md` | Etappe 1 „Kern“: Teilschritte, Entscheidungen, Stand |
| `docs/UMSETZUNGSPLAN-Etappe-2.md` | Etappe 2 „Engines“: Teilschritte, Annahmen, Stand |
| `docs/UMSETZUNGSPLAN-Etappe-3.md` | Etappe 3 „KI und Lizenzen“: Teilschritte, Annahmen, Stand |
| `docs/UMSETZUNGSPLAN-Etappe-4.md` … `-6c.md` | Etappen 4 „Marketing und Release“, 4b „Spielgefühl“, 5 „Live-Betrieb“, 6a „Ausbau I“, 6b „Ausbau II“, 6c „Entwicklung ausbauen“ |
| `docs/ROADMAP.md` | Gebaute Etappen, offene Punkte, Weg zu 1.0 und Updates nach 1.0 |
| `docs/SPIELTEST-1.0.md` | Plan für den Spieltest mit zwei Personen vor Early Access |
| `docs/MODDING.md`, `docs/TEXTE.md` | Mods für Daten; Regeln für Spieltexte |
| `docs/design/Design-Dokument.md` | Vision, Systeme, Begründungen |
| `docs/spec/S00-Uebersicht-und-Abgleich.md` | Konventionen, Glossar, Abgleich A01–A47 |
| `docs/spec/S01` … `S14`, `Datenblatt-Startwerte.md` | Verbindliche Spezifikation |
| `docs/analyse/` | Recherche (reale Spieleentwicklung, Übernahmen) |
| `docs/archiv/` | Dritter Prüfbericht mit Umsetzungsstatus |
| `docs/OFFENE-FRAGEN.md` | Offene Punkte und Annahmen |
| `tools/bots.ts`, `tools/simulate.ts` | Bot-Strategien und Headless-Lauf 1980–2000 |
| `reports/simulate.md`, `reports/bench.md` | Letzter Balancing-Bericht und Leistungsmessung |

## Stand

Alle Etappen für den Umfang von 1.0 sind gebaut (Übersicht in [docs/ROADMAP.md](docs/ROADMAP.md)):

- **1 Kern:** Projekte, Wertung mit Aufschlüsselung, Finanzen, Bühne, Speichern mit Autosave und Ironman
- **2 Engines:** acht Module, technische Schuld, Fremdmodule, Marken mit Franchise-Cockpit
- **3 KI und Lizenzen:** Welt bis 2040 mit KI-Studios, Rivalen, Lizenzmarkt, Teams, Produzenten, Büro
- **4 Marketing und Release:** Interesse, Messen, Release-Paket, Vertrieb, Preisaktionen, Ziele, Szenarien, Spielende
- **4b Spielgefühl:** Bühne mit Leben, Momente, Symbole, Musik, 15 Genres und 60 Themen
- **5 Live-Betrieb:** Bugs und Patches, DLC, MMO, F2P, Live-Service, Early Access, Merchandising
- **6a/6b Ausbau:** Ereignisketten, Marktphasen, Publisher-Verhandlung, Standorte, Zukunftsepoche ab 2025, Börsengang, Übernahmen
- **6c Entwicklung ausbauen:** große Projekte und AAA, Fachteams, Auftragsspiele, freies Startjahr, Lernpfad, Handbuch

Seit 27.11.2026 gibt es eine Windows-Version zum Herunterladen (Workflow `release.yml` bei einem Tag `v*`), und
`check.yml` führt `npm run check` bei jedem Push aus. Aktuelle Etappe ist der Abschluss von 1.0. Offen sind vor
allem der Spieltest mit zwei Personen ([docs/SPIELTEST-1.0.md](docs/SPIELTEST-1.0.md)) und das Geld-Balancing bis
2040; Balancing-Fragen stehen in `docs/OFFENE-FRAGEN.md`.

Quelle der Dokumente: Claude Docs „Game Studio Tycoon – Design-Dokument“, Stand 29.10.2026. Änderungen am Design ab jetzt in diesem Repository pflegen.

## Befehle

```bash
npm install
npm run desktop      # Prototyp als Desktop-App (Electron): baut und öffnet das Fenster
npm run desktop:start  # Desktop-App ohne neuen Build starten
npm run dev          # Prototyp im Browser (Vite, für die Entwicklung)
npm run itch         # Browser-Build als ZIP für itch.io (release/bitschmiede-web.zip)
npm run check        # lint, typecheck, test, determinism, golden
npm run simulate     # Headless-Lauf 1980–2000 mit Bot-Strategien, Bericht in reports/simulate.md
npm run golden:update  # Golden-Runs bewusst neu freigeben (mit Begründung im Commit)
npm run bench        # Leistungsmessung, Bericht in reports/bench.md
npm run tables       # Nachschlagetabellen neu erzeugen (src/sim/tables)
```

## Lizenz

Code: [MIT](LICENSE). Grafik und Ton stammen aus freien Paketen unter CC0; jede Datei steht mit Quelle in [public/CREDITS.md](public/CREDITS.md).
