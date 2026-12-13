#!/usr/bin/env node
// Structural gate for aio-visual-atlas. main is a docs-only bootstrap (no own
// test suite/product yet — see docs/operations/verification.md), so this gate
// checks structure + encoding + git hygiene. Zero dependencies (stdlib only).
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

// 1) required files (P1 standard surface for a docs/bootstrap repo)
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
  ".github/workflows/ci.yml",
  ".github/dependabot.yml",
];
for (const rel of required) ok(`exists ${rel}`, fs.existsSync(path.join(root, rel)));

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
];
// Dated evidence reports: strict UTF-8 decode only (content is frozen history;
// mojibake/link guards apply to living docs above).
const datedReports = ["docs/reports/REVIEW-2026-12-12-INVENTORY-AUDIT.md"];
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

// 3) .env must exist only as an untracked local file, never in git
const trackedEnv = run("git", ["ls-files", "--", ".env"], { cwd: root });
ok(".env not tracked by git", trackedEnv.status === 0 && trackedEnv.stdout.trim() === "");

console.log("NOTE  no own test suite on main by design (spike suites live on branches; promotion gated by docs/architecture/ARCHITECTURE.md Fase 1)");
console.log(failed === 0 ? "\nALL OK" : `\n${failed} CHECK(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
