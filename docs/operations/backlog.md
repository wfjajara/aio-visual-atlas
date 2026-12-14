# Backlog operacional - aio-visual-atlas

Padrao P1 do `aio-setup-playbook/aiox/repo-structure-standard.md`:
`## Estado atual` (unico bloco mutavel) → `## Registro datado`
(append-only, mais recente no topo) → `## Pendente (externo)`.

## Estado atual

- **2026-12-13 — Gate local:** `npm run verify` ALL OK (baseline pre-ciclo:
  57 OK / 0 FAIL; guard endurecido neste ciclo — ver registro abaixo).
- **CI:** ultimo run em `main` = `49171413981` success (2026-12-13,
  push `05a6688`). Nao declarar "CI verde" sem run id citado.
- **GitHub:** 0 issues / 0 PRs abertos no inicio do ciclo; secret scanning +
  push protection + Dependabot security updates habilitados; Private
  Vulnerability Reporting habilitado em 2026-12-13. Dependabot: **30 alertas
  abertos (22 high, 8 medium)** recontados via API em 2026-12-13 — maioria
  em manifests vendorizados `.aiox-core/`.
- **Bloqueios externos:** decisoes de produto/CEO em `## Pendente (externo)`.
  Nada em `main` quebra sem isso: o repo segue bootstrap documental honesto.

## Registro datado

### 2026-12-13 — Continuacao da manutencao (equipe AIOX: Aria + Seguranca + Quinn/Gage)

Relatorio completo: `docs/reports/2026-12-13-maintenance-continuation.md`.

- [x] **VA-5a (BAIXA)** Excecao ADR declarada em `docs/README.md` ate a Fase 1
  + guard de ID duplicado em `scripts/verify.mjs`. Mover ADR p/ `adr/` = VA-5b.
- [x] **VA-6a (BAIXA)** Verify assevera `.nvmrc` == `24` (pin de dev) e piso
  `engines` <= pin; `>=20` documentado como piso de compatibilidade.
- [x] **VA-7 (BAIXA)** SHAs full so no ADR-0001 (fonte unica): removidos de
  `docs/README.md` e `ARCHITECTURE.md`; `spikes-disposition.md` renomeado p/
  snapshot datado. Guard full-hex 40 em docs vivas fora do ADR-0001.
- [x] **VA-8a (BAIXA)** Guard de path hardcoded local em `scripts/`+`spike/`
  tracked, com excecao nomeada ao `.cmd` morto conhecido (VA-8b = destino).
- [x] **Verify P2 (MEDIA)** Novos must-fail: `docs/security/README.md` +
  `docs/reports/README.md` obrigatorios, U+FFFD, links obrigatorios +
  ordem das 7 secoes em `docs/README.md`, `docs/security/` em living docs.
- [x] **Docs P0 (MEDIA/ALTA-template)** `docs/README.md` reescrito nas 7
  secoes do template; criada `docs/reports/README.md` (excecao declarada:
  report 2026-12-12 removido da arvore publica em `96e0b3b`); corrigida a
  frase de `ARCHITECTURE.md` que fundia ADR com evidencia datada.
- [x] **Backlog (MEDIA)** Reestruturado neste formato; secao `## Baseline`
  removida (proibida pelo padrao e stale).
- [x] **Seguranca S-1 (MEDIA)** `SECURITY.md` corrigido p/ repo **publico** +
  canal PVR habilitado via API; nota `package.json private` != visibilidade.
- [x] **Seguranca S-6/S-7 (BAIXA)** `ci.yml`: actions pinadas por SHA
  (checkout/setup-node v7); gatilhos sem filtro `paths:` (CI roda em
  qualquer mudanca p/ `main`).
- [x] **Seguranca S-8 (INFO)** `docs/security/README.md`: "sem codigo de
  produto" corrigido (gate + `.cmd` morto documentado).
- [x] **Higiene branches** `git fetch --prune` local (11 refs stale);
  deletadas as 2 branches remotas de PRs ja merged (`setup-node-7` #19,
  `security/private-audit-docs-2026-12-13` #29) — conteudo ja em `main`.
- [x] **Dependabot recontado** via API: 30 abertos (22 high, 8 medium);
  numeros stale (64 / 26+38) corrigidos em `aiox-runtime.md`/`verification.md`.

### 2026-12-13 — Revisao de arquitetura (registrado; VA-5..VA-8 aplicados acima)

- VA-5 taxonomia ADR, VA-6 coerencia Node, VA-7 SHAs triplicados e VA-8 guard
  de path hardcoded foram classificados BAIXA pela lente de arquitetura;
  partes seguras aplicadas em 2026-12-13 (itens [x] acima), partes
  reservadas em `## Pendente (externo)`.

### 2026-12-13 — Onda estate (manutencao)

- [x] **Secret scanning + push protection + Dependabot security updates
  habilitados** no GitHub (`security_and_analysis` = enabled nos tres) e
  Dependabot alerts ativados - ver padrao em
  aio-setup-playbook/aiox/repo-structure-standard.md (secao seguranca).
- [x] **PRs draft obsoletos de 2026-11-27 fechados como superseded** quando
  aplicavel (conteudo ja incorporado em main); nenhum merge forcado.
- [x] **Correcoes seguras desta onda** aplicadas e verificadas localmente
  (verify ALL OK onde existe).

### 2026-12-12 — Revisao multi-lente (raio-x)

- Inventario/auditoria/revisao completos em
  `docs/reports/REVIEW-2026-12-12-INVENTORY-AUDIT.md` (**removido da arvore
  publica em 2026-12-13**, ver `docs/reports/README.md`); plano (Opcoes A/B/C,
  fases 0-3) em `docs/architecture/ARCHITECTURE.md`; freeze das spikes em
  `docs/architecture/adr-0001-spike-freeze-and-canonical-demo.md`.
- **Discovery principal:** `main` nao tem produto executavel (bootstrap
  documental honesto); prototipos validados N2/N3 vanilla vivem em branches
  spike nao merged (3 variantes divergentes). Nenhum codigo de spike foi
  movido nesta onda — promocao gateada pela suite de 23 casos (Fase 1).
- Corrigido: `.gitignore` de credenciais/Python, `.env.example` anotado como
  template de vendor, gate estrutural `npm run verify` + `ci.yml`, Node 24
  pinado (tooling), `dependabot.yml` agrupado, `.gitattributes`/
  `.editorconfig`, `core-config.yaml` Windows, README com links de status,
  backlog com escopo Dependabot corrigido a epoca.
- **Nunca na rotina:** deletar branches spike (worktree ativo
  `spike/n3-validation-v5` protegido); rodar o `.cmd` da `main` (paths
  hardcoded quebrados); editar vendor L1/L2.

### 2026-12-12 — Daily inspection (repo-maintainer) + estruturacao P0/P1

- [x] **MEDIA** Onda de estruturacao P0/P1 adaptada (CEO autorizou
  2026-12-12): docs index/operations/architecture + ADR-0001 de freeze,
  CHANGELOG, LICENSE proprietaria, .editorconfig/.nvmrc/.gitattributes,
  `scripts/verify.mjs` estrutural, `ci.yml`, `dependabot.yml`.
- Inspecao inicial: branch `main` sync 0/0, working tree clean, `.env` nao
  rastreado. P0/P1 ausente a epoca motivou a onda acima.

## Pendente (externo)

Decisoes/acoes que dependem do CEO ou de terceiros — com proximo passo e
criterio de conclusao. Nada aqui e omitido; enquanto nao avancar, o repo
permanece bootstrap documental estavel.

- [ ] **VA-5b** Mover ADR-0001 para `docs/architecture/adr/` com
  `README.md` indice (ID/titulo/status/arquivo), ou declarar excecao
  permanente. *Criterio:* ADR no diretorio padrao + indice linkando todos
  os arquivos + verify verde (na Fase 1 ou em onda propria aprovada).
- [ ] **VA-6b** Elevar `engines.node` de `>=20` para `>=24`? *Criterio:*
  decisao registrada; se sim, PR so de `package.json` + verify assertindo
  o novo piso.
- [ ] **VA-8b / Fase 2** Destino do `.cmd` morto de `main`: deletar na
  dedupe ou corrigir p/ paths relativos (`%~dp0`). *Criterio:* suite verde
  + excecao nomeada removida do verify na mesma mudanca. Nunca executar o
  `.cmd` atual.
- [ ] **Fase 1** Promocao do prototipo vanilla canonico: PR aditivo unico
  com suite de 23 casos verde contra os arquivos exatos (SHA-256
  registrado), `node --check`, grep-guard de rede. *Criterio:* gates de
  `ARCHITECTURE.md` Fase 1 cumpridos e registrados.
- [ ] **ADR-0002** Decisao de stack definitiva (React+TS+Vite vs estatico),
  somente pos-ratificacao dos gates da proposta v0.1 §8. *Criterio:* ADR
  aprovado pelo CEO.
- [ ] **S-2 Branch protection** `main` sem protection/ruleset (404/`[]`);
  `CODEOWNERS` nao-enforced. *Criterio:* ruleset com PR obrigatorio,
  review do CODEOWNERS, CI required, bloqueio de force-push/delecao.
- [ ] **S-1 definitivo** Visibilidade real do repo (publico hoje) e,
  se aplicavel, secret-scanning validity/non-provider checks (hoje
  disabled). *Criterio:* decisao registrada; settings via API se positivo.
- [ ] **S-3 Dependabot vendor** 30 alertas abertos (22 high, 8 medium),
  maioria em `.aiox-core/` vendorizado (congelado 5.4.1). *Criterio:*
  triagem item-a-item registrada ou vendor atualizado via sync AIOX do
  repo-fonte; nao abrir PR por copia vendorizada.
- [ ] **S-5 `.env.example`** Template amplo (16 chaves nao usadas pelo
  produto). *Criterio:* poda aprovada confirmando quais chaves o snapshot
  le; bloco do produto primeiro (spike vars em `env-baseline.md`).
- [ ] **Branches fechadas-nao-merged (14)** Dependabot/docs de PRs CLOSED
  sem merge ainda vivas no remote; triagem explicita por branch antes de
  deletar (recuperaveis via SHA do PR). *Criterio:* lista aprovada branch
  a branch. **Spikes (`spike/*`, `n3-prototype-work`) nunca deletar sem
  decisao propria registrada** (`spikes-disposition.md`).
- [ ] **S-7 CodeQL** Sem analise de code scanning (`no analysis found`).
  *Criterio:* decisao de habilitar ou excecao declarada; antes de codigo
  de produto entrar em `main`.
