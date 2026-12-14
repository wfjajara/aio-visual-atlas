#!/usr/bin/env node
// Structural gate for aio-visual-atlas. main is a docs-only bootstrap (no own
// test suite/product yet — see docs/operations/verification.md), so this gate
// checks structure + encoding + git hygiene. Zero dependencies (stdlib only).
// Hardened 2026-12-13 (AIOX continuation): P2 must-fail checks from the
// aio-setup-playbook repo-structure-standard (security/reports presence,
// U+FFFD, docs/README required links + 7-section order, duplicate ADR ids,
// .nvmrc pin content) plus VA-7 (full SHAs only in ADR-0001) and VA-8
// (hardcoded local-user paths in own scripts/spike, named exception).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
let failed = 0;

function ok(name, cond, detail = "") {
  console.log(`${cond ? "OK" : "FAIL"}  ${name}${detail ? ` - ${detail}` : ""}`);
  if (!cond) failed++;
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opts });
  return { status: r.status ?? 1, stdout: r.stdout || "", stderr: r.stderr || "" };
}

// 1) required files (P1/P2 standard surface for a docs/bootstrap repo)
const required = [
  "README.md",
  "package.json",
  ".nvmrc",
  ".editorconfig",
  "CHANGELOG.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "LICENSE",
  ".env.example",
  "scripts/verify.mjs",
  "docs/README.md",
  "docs/architecture/ARCHITECTURE.md",
  "docs/architecture/adr-0001-spike-freeze-and-canonical-demo.md",
  "docs/architecture/technical-architecture-proposal-v0.1.md",
  "docs/operations/backlog.md",
  "docs/operations/verification.md",
  "docs/operations/env-baseline.md",
  "docs/operations/aiox-runtime.md",
  "docs/security/README.md",
  "docs/reports/README.md",
  ".github/workflows/ci.yml",
  ".github/dependabot.yml",
];
for (const rel of required) ok(`exists ${rel}`, fs.existsSync(path.join(root, rel)));

// 1b) Node pin coherence (VA-6): .nvmrc is the dev pin (24, ratified in
// verification.md); package.json engines is the compatibility floor (>=20).
const nvmrc = fs.existsSync(path.join(root, ".nvmrc"))
  ? fs.readFileSync(path.join(root, ".nvmrc"), "utf8").trim()
  : "";
ok(".nvmrc pins Node 24 (dev pin)", nvmrc === "24", `found "${nvmrc}"`);
let enginesNode = "";
try {
  enginesNode = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))?.engines?.node || "";
} catch {}
const enginesMajor = Number((enginesNode.match(/(\d+)/) || [])[1] || NaN);
ok("package.json engines floor present and <= pin", enginesMajor >= 1 && enginesMajor <= 24, `engines.node="${enginesNode}"`);

// 1c) duplicate ADR ids (P2): one sequence per repo, never reused.
const ADR_FILE = "docs/architecture/adr-0001-spike-freeze-and-canonical-demo.md";
const adrIds = new Map();
const archDir = path.join(root, "docs/architecture");
if (fs.existsSync(archDir)) {
  for (const f of fs.readdirSync(archDir)) {
    const m = f.match(/^adr-(\d+)-.*\.md$/i);
    if (!m) continue;
    const id = String(parseInt(m[1], 10));
    if (!adrIds.has(id)) adrIds.set(id, []);
    adrIds.get(id).push(f);
  }
}
const dupAdr = [...adrIds.entries()].filter(([, v]) => v.length > 1).map(([k, v]) => `${k}:${v.join(",")}`);
ok("no duplicate ADR ids", dupAdr.length === 0, dupAdr.join(", "));

// 2) strict UTF-8 + living-docs mojibake guard
const livingDocs = [
  "README.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "docs/README.md",
  "docs/operations/backlog.md",
  "docs/operations/verification.md",
  "docs/operations/env-baseline.md",
  "docs/operations/aiox-runtime.md",
  "docs/architecture/ARCHITECTURE.md",
  "docs/architecture/adr-0001-spike-freeze-and-canonical-demo.md",
  "CHANGELOG.md",
  "docs/operations/spikes-disposition.md",
  "docs/security/README.md",
  "docs/reports/README.md",
];
// Dated evidence reports: strict UTF-8 decode only (content is frozen history;
// mojibake/link guards apply to living docs above). Missing dated report is
// NOT silently ok for the newest one when present in this list's siblings:
// the dir itself is required via docs/reports/README.md above.
const datedReports = ["docs/reports/2026-12-13-maintenance-continuation.md"];
const decoder = new TextDecoder("utf-8", { fatal: true });
for (const rel of livingDocs) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) continue;
  let text = null;
  try {
    text = decoder.decode(fs.readFileSync(p));
  } catch {
    text = null;
  }
  ok(`strict UTF-8 decode ${rel}`, text !== null);
  if (text !== null) {
    const clean = text.replace(/https?:\/\/\S+/g, "");
    ok(`no lost-accent mojibake in ${rel}`, !/[A-Za-z]\?[a-z]/.test(clean));
    ok(`no U+FFFD replacement char in ${rel}`, !text.includes("�"));
    // VA-7: full 40-hex frozen SHAs live only in ADR-0001 (single source).
    if (rel !== ADR_FILE) {
      ok(`no full SHA outside ADR-0001 in ${rel}`, !/[0-9a-f]{40}/.test(clean));
    }
    // internal markdown links must resolve (skip http/#anchor/mailto)
    const broken = [];
    for (const m of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const link = m[1];
      if (/^(https?:\/\/|#|mailto:)/.test(link)) continue;
      const target = link.split("#")[0];
      if (!target) continue;
      if (!fs.existsSync(path.resolve(path.dirname(p), decodeURIComponent(target)))) broken.push(link);
    }
    ok(`internal links resolve in ${rel}`, broken.length === 0, broken.join(", "));
  }
}
for (const rel of datedReports) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) continue;
  let decodes = true;
  try {
    decoder.decode(fs.readFileSync(p));
  } catch {
    decodes = false;
  }
  ok(`strict UTF-8 decode ${rel}`, decodes);
}

// 2b) docs/README.md: P0 template — required links + 7 sections in order.
const docsReadmePath = path.join(root, "docs/README.md");
if (fs.existsSync(docsReadmePath)) {
  const t = fs.readFileSync(docsReadmePath, "utf8");
  for (const need of ["operations/backlog.md", "operations/verification.md", "SECURITY.md"]) {
    ok(`docs/README links ${need}`, t.includes(need));
  }
  const headings = [
    "## Estado honesto",
    "## Operação / status",
    "## Arquitetura",
    "## Segurança",
    "## Reports",
    "## Fora de docs/",
    "## Convenção",
  ];
  const idx = headings.map((h) => t.indexOf(h));
  ok(
    "docs/README 7 sections present in order",
    idx.every((i) => i >= 0) && idx.every((v, i) => i === 0 || v > idx[i - 1]),
    headings.filter((h, i) => idx[i] < 0).join(", ")
  );
}

// 3) .env must exist only as an untracked local file, never in git
const trackedEnv = run("git", ["ls-files", "--", ".env"], { cwd: root });
ok(".env not tracked by git", trackedEnv.status === 0 && trackedEnv.stdout.trim() === "");

// 4) VA-8: no hardcoded local-user absolute paths in own scripts/spike.
// Named exception: the dead .cmd runner (removal/parametrization is a CEO
// Fase-2 decision; removing the exception is part of that same change).
const KNOWN_DEAD_CMD = "spike/n3/EXECUTAR-SUITE-N3-23-CASOS-V5.cmd";
const trackedOwn = run("git", ["ls-files", "--", "scripts", "spike"], { cwd: root });
const pathHits = [];
for (const rel of trackedOwn.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)) {
  if (rel.replace(/\\/g, "/") === KNOWN_DEAD_CMD) continue;
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) continue;
  const body = fs.readFileSync(p, "utf8");
  if (/[A-Za-z]:[\\/]Users[\\/]/.test(body)) pathHits.push(rel);
}
ok("no hardcoded local-user paths in scripts/spike (except named dead .cmd)", pathHits.length === 0, pathHits.join(", "));

console.log("NOTE  no own test suite on main by design (spike suites live on branches; promotion gated by docs/architecture/ARCHITECTURE.md Fase 1)");
console.log(failed === 0 ? "\nALL OK" : `\n${failed} CHECK(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
