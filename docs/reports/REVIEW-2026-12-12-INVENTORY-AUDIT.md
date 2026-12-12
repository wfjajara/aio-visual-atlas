# REVIEW-2026-12-12 — Inventario, auditoria multi-lente e revisao (aio-visual-atlas)

> Relatorio formal da rodada de 2026-12-12 (CEO: todos os repos passam pelo
> processo completo; pendencias autorizadas). Evidencia ponto-no-tempo:
> nao reescrever. Plano vivo: `../architecture/ARCHITECTURE.md` + ADR-0001.
> Pendencias vivas: `../operations/backlog.md`.

## 1. Inventario

| Item | Evidencia |
|---|---|
| Versionados | 1.521 arquivos; proprios em `main` ≈ 5 (README, proposta, backlog, SECURITY/CONTRIBUTING/CODEOWNERS do sweep, `.cmd` spike); `.aiox-core` 1.191 + dirs de agentes ≈ 99% |
| Produto | **Bootstrap documental** — governanca Visual Atlas (N1→N5), sem executavel/suite/CI em `main`. Prototipos N2/N3 vanilla validados vivem em branches spike nao merged |
| Testes | Nenhum em `main`. Spike N3: suite Python 23 casos + harness Node 8 casos divergentes; N2: browser NOT TESTED |
| Git | `main` @ `18cc759`, 0/0 no inicio; HEAD alternativo de spike em worktree `spike/n3-validation-v5` (ativo, protegido) |
| Branches remotas | 21 heads: spikes `n2`/`n3`/`n3-prototype-work`/`n3-validation-v5` orfas (sem PR), 15 dependabot nao merged, draft docs #1. **Nenhuma merged alem de `main`** |
| CI | Sem `.github/workflows/` pre-rodada; runs recentes = dinamicos Dependabot/Dependency Graph (success). Custom workflows faturaveis: nenhum |
| Segredos | `.env` local ignorado/nao versionado, historico limpo; `.env.example` generico AIOX (18 chaves nao usadas; vars reais das spikes indocumentadas ate esta onda) |
| Deps/vulns | Sem manifesto de produto na raiz. Vendor: `.aiox-core` 26 alertas GH (local: 3); health-dashboard 38 GH (local: 14, **1 critical `cross-spawn`**) |

## 2. Auditoria (3 lentes independentes, read-only)

1. **Codigo/arquitetura/produto** — CRITICA: sem produto executavel em
   `main` (proposta declara IMPLEMENTED: no); unico executavel proprio
   (`.cmd` V5) morto por paths hardcoded. ALTA: 3 implementacoes N3 + 1 N2
   divergentes fora de `main`, gates §8 da proposta nao ratificados mas N3
   construido alem do escopo N2-only; testes bifurcados (23 Python × 8 Node),
   11 `.cmd` como "harness". Positivo: exclusoes sem-rede honradas, disciplina
   de dado sintetico/proveniencia excelente.
2. **Git/CI/deps** — CRITICA: 1 critical + 40 high abertos no GitHub sem
   remediacao merged (fix `cross-spawn` = PR #4 na fila de 15). ALTA:
   `.gitignore` vaza por variante; zero CI/protection em `main`; 15 PRs
   dependabot sobrepostos sem config. refs locais stale (7 branches novas).
3. **Estrutura/docs** — encoding limpo em bytes (UTF-8 estrito, zero BOM;
   mojibake de terminal e artefato de codepage); P0/P1 ausente; EOL sem
   politica (index LF uniforme; `.cmd` batch fragil sob clone LF); backlog
   com escopo Dependabot subdimensionado e snapshots stale.

## 3. Sugestoes de arquitetura da equipe (resumo)

Opcoes completas em `../architecture/ARCHITECTURE.md`: **A** congelar como
docs (so por decisao explicita de abandono); **B** implementar React+TS+Vite
per proposal (rejeitada por ora: viola os gates §8 e reescreve validado);
**C (adotada)** promover a spike vanilla canonica como demo provisorio —
Fase 0 (freeze/ADR-0001 + estrutura) aplicada nesta rodada; Fases 1-3
(promocao gateada pela suite, dedupe, ADR-0002 de stack) planejadas no
backlog. Nenhum codigo de spike foi movido deliberadamente: promover sem
rodar a suite de 23 casos contra os arquivos exatos trocaria evidencia por risco.

## 4. Revisao — correcoes aplicadas nesta rodada (autorizadas pelo CEO)

| Sev. | Achado | Correcao |
|---|---|---|
| CRITICA (produto) | Prototipos validados fora de `main`, sem referencia canonica | ADR-0001 com freeze por SHA (N3 `2c87740…`, N2 `50a182b…`, variante `9942d35…`); plano de promocao gateado documentado; nenhuma branch tocada |
| ALTA | `.gitignore` latente | `.env.*` (+`!.env.example`), credenciais, `__pycache__/`/`*.pyc`/`.venv/`, `coverage/` |
| ALTA | `.env.example` estrangeiro | Anotado no topo: codigo proprio usa zero vars; generico = vendor tooling; vars reais das spikes em `env-baseline.md` |
| MEDIA | Sem gate algum | `scripts/verify.mjs` estrutural (`npm run verify`) + `ci.yml` (verify em PR/push main); `package.json` minimo de tooling |
| MEDIA | EOL sem politica | `.gitattributes` (`*.cmd`/`*.ps1` CRLF) + `.editorconfig`; sem renormalizacao em massa nesta onda |
| MEDIA | P0/P1 ausente | docs index + operations (verification/env/aiox-runtime), architecture + ADR-0001, CHANGELOG, LICENSE proprietaria, `.nvmrc` (24, tooling) |
| MEDIA | Docs stale/imprecisas | README com secao de links/status; footer da proposta com addendum datado; backlog com escopo Dependabot corrigido (64 alertas) e secao de revisao; CONTRIBUTING com o gate real |
| Config | Flags legadas Docker/CodeRabbit | `core-config.yaml`: ambas `false` p/ este Windows (CEO) |
| Higiene | Refs locais stale | `git fetch --prune` (local apenas) |

Separado: `npm audit fix` nao-breaking no health-dashboard vendorizado
(lockfile-only) — ver commit proprio. Nao tocado: codigo das spikes
(branches intactas, worktree ativo protegido), `.cmd` morto de `main`
(decisao de dedupe na Fase 2), PRs Dependabot (triagem no backlog), vendor
L1/L2 (exceto 2 flags L3 + lockfile do audit fix).

## 5. Evidencia

- `node scripts/verify.mjs` → **ALL OK** (estrutura, UTF-8 estrito dos docs
  vivos, `.env` nao rastreado; nota explicita de que nao ha suite em `main`).
- YAML de `ci.yml` + `dependabot.yml` parseado OK.
- `git check-ignore`: `.env.production`, `.npmrc`, `credentials.json`,
  `secrets.json`, `id_rsa`, `__pycache__/`, `.venv/`, `coverage/` ignorados;
  `.env.example` rastreado.
- Health-dashboard vendorizado: **14 → 2** alertas apos audit fix nao-breaking
  (1 high + 1 moderate remanescentes; majors via triagem).
- CI remota custom: **nao observada** (workflow criado nesta onda; runs
  dinamicos anteriores do Dependabot eram success). Nao afirmar "CI verde".
- Branches: **nenhuma deletada** (nenhuma merged alem de `main`; spikes
  preservadas por decisao/ADR-0001).
- Rotina diaria formalizada no playbook (commit proprio) + registro Notion
  `AIO All-Repos Sync`.

## 6. Pendencias (backlog vivo)

- **CEO/produto:** ratificar gates §8 (stack + escopo) → ADR-0002; destino
  das spikes (promover Fase 1 x arquivar) e da variante single-file.
- **Externo:** triagem Dependabot (15 PRs; #4 `cross-spawn` prioritario;
  majors glob14/tar8 so com CI/teste do runtime); plano p/ protection e
  secret scanning; canal de reporte em SECURITY.md; LICENSE definitiva.
- **Fases 1-3:** promocao gateada do prototipo; dedupe (gerar variante
  Android, deletar `.cmd` morto e variante single-file apos delta-matrix);
  `requirements.txt` pinado no runner promovido.
