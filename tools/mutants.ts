// Mutations-Zwillinge: prüft, ob die Tests wichtiger Regeln anschlagen, wenn deren Code absichtlich falsch ist.
// Ein Zwilling ersetzt genau eine Textstelle in einer Quelldatei, startet nur die zugehörigen Tests und stellt die Datei
// danach immer wieder her (auch bei Abbruch). Ein Zwilling, bei dem alle Tests grün bleiben, gilt als „übersehen“.
// Der Gedanke (Tabelle Zwilling → Test, der fallen muss; erst ein Lauf ohne Zwilling) stammt aus
// cranebeaker/coop-anything, tools/mutants (Commit 0d47b39, MIT); der Code hier ist neu geschrieben.
// Aufruf: npm run mutants            (alle Zwillinge)
//         npm run mutants -- FRM-R41 (nur Zwillinge, deren ID oder Regel den Text enthält)
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

interface Twin {
  id: string;
  /** Regel-ID aus der Spezifikation. */
  rule: string;
  file: string;
  /** Muss genau einmal in der Datei stehen. */
  find: string;
  replace: string;
  /** Testdateien, von denen mindestens ein Test fallen muss. */
  tests: string[];
}

const FIN = "src/sim/systems/finanzen.ts";
const NUM = "src/sim/num.ts";
const FIN_T = "tests/unit/finanzen.test.ts";
const NUM_T = "tests/property/num.property.test.ts";

const twins: Twin[] = [
  {
    id: "insolvenz-einen-monat-spaeter", rule: "FRM-R41", file: FIN,
    find: "if (f.insolvencyMonths >= preset(state, data).insolvencyToleranceMonths) {",
    replace: "if (f.insolvencyMonths > preset(state, data).insolvencyToleranceMonths) {",
    tests: [FIN_T],
  },
  {
    id: "insolvenz-zaehler-ohne-ruecksetzen", rule: "FRM-R41", file: FIN,
    find: "  } else {\n    f.insolvencyMonths = 0;\n  }",
    replace: "  } else {\n  }",
    tests: [FIN_T],
  },
  {
    id: "mindestwertung-nie", rule: "PRD-R52", file: FIN,
    find: "return m !== null && themeFitBp >= BP_ONE ? m : null;",
    replace: "return null;",
    tests: [FIN_T],
  },
  {
    id: "mindestwertung-erst-ueber-passung-1", rule: "PRD-R52", file: FIN,
    find: "return m !== null && themeFitBp >= BP_ONE ? m : null;",
    replace: "return m !== null && themeFitBp > BP_ONE ? m : null;",
    tests: [FIN_T],
  },
  {
    id: "mindestwertung-beim-release-vergessen", rule: "PRD-R52", file: "src/sim/systems/produkte/release.ts",
    find: "computeScore(data, quality, qNormBp, trendBp, mood, minScore(state, data, quality.themeFitBp))",
    replace: "computeScore(data, quality, qNormBp, trendBp, mood, null)",
    tests: [FIN_T],
  },
  {
    id: "mindestnenner-vergessen", rule: "TEC-R82", file: NUM,
    find: "const mag = Math.max(Math.abs(b), minDen);",
    replace: "const mag = Math.max(Math.abs(b), 1);",
    tests: [NUM_T],
  },
  {
    id: "nenner-vorzeichen-vergessen", rule: "TEC-R82", file: NUM,
    find: "return b < 0 ? -mag : mag;",
    replace: "return mag;",
    tests: [NUM_T],
  },
];

function runTests(files: string[]): boolean {
  const r = spawnSync("npx", ["vitest", "run", "--reporter=dot", ...files], { stdio: "pipe", encoding: "utf8" });
  return r.status === 0;
}

const filter = process.argv[2];
const chosen = twins.filter((t) => !filter || t.id.includes(filter) || t.rule.includes(filter));

// Erst ohne Zwilling: Jede beteiligte Testdatei muss grün sein, sonst sagt ein Fehlschlag nichts.
for (const file of [...new Set(chosen.flatMap((t) => t.tests))]) {
  if (!runTests([file])) {
    console.error(`Ohne Zwilling schon rot: ${file}. Erst die Tests reparieren.`);
    process.exit(2);
  }
}

let restore: (() => void) | null = null;
for (const sig of ["SIGINT", "SIGTERM"] as const) process.on(sig, () => { restore?.(); process.exit(130); });

const rows: { twin: Twin; caught: boolean }[] = [];
for (const twin of chosen) {
  const original = readFileSync(twin.file, "utf8");
  const hits = original.split(twin.find).length - 1;
  if (hits !== 1) {
    console.error(`${twin.id}: Textstelle ${hits}-mal in ${twin.file} gefunden (erwartet genau einmal).`);
    process.exit(2);
  }
  restore = () => writeFileSync(twin.file, original);
  try {
    writeFileSync(twin.file, original.replace(twin.find, twin.replace));
    rows.push({ twin, caught: !runTests(twin.tests) });
  } finally {
    restore();
    restore = null;
  }
}

for (const { twin, caught } of rows) console.log(`${caught ? "erkannt  " : "ÜBERSEHEN"}  ${twin.rule.padEnd(8)} ${twin.id}`);
const missed = rows.filter((r) => !r.caught).length;
console.log(`\n${rows.length - missed} von ${rows.length} Zwillingen erkannt.`);
process.exit(missed > 0 ? 1 : 0);
