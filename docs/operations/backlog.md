# Backlog operacional - aio-visual-atlas

Documento vivo de pendencias (padrao P1 do `aio-setup-playbook/aiox/repo-structure-standard.md`).
Criado pelo ciclo diario `repo-maintainer` em 2026-12-12 (correcao documental segura, sem mudanca de produto).

## Daily inspection 2026-12-12 (repo-maintainer)

- Inspected: branch `main` sync 0/0, working tree clean, sem stash/conflitos, `.env` nao rastreado, ultimo commit `8a4c99f`. Existe pasta `docs/` propria do produto (nao forcada a taxonomia generica neste ciclo). (Snapshot da inspecao diaria; HEAD avancou para `18cc759` no mesmo dia e o estado atual esta na secao de revisao multi-lente abaixo.)
- **MEDIA - estrutura P0/P1 ausente**: sem `docs/README.md` (indice padrao), `docs/operations/*` (alem deste arquivo), `CHANGELOG.md`, `LICENSE`, `.editorconfig`, `.nvmrc`, `scripts/verify.*` e workflow de CI. Estruturacao em onda propria, respeitando a arquitetura do produto, com aprovacao do CEO.
- **BAIXA - worktree auxiliar**: worktree `spike/n3-validation-v5` (diretorio irmao fora de `orca/projects`) limpo e sincronizado 0/0. Apenas registrado; nenhuma acao tomada.
- **ALTA (externa, herdada)**: alertas Dependabot em manifests vendorizados — tratar via upgrade do snapshot/bind validado. (Escopo corrigido na revisao 2026-12-12: 64 alertas abertos no GitHub = 26 no lock `.aiox-core` + 38 no health-dashboard, incluindo 1 critical `cross-spawn` com PR #4 aberto; fila de 15 PRs dependabot.)

## Pendente

- [x] **MEDIA** Onda de estruturacao P0/P1 adaptada (CEO autorizou 2026-12-12): docs index/operations/architecture + ADR-0001 de freeze, CHANGELOG, LICENSE proprietaria, .editorconfig/.nvmrc/.gitattributes, `scripts/verify.mjs` estrutural, `ci.yml`, `dependabot.yml`. Ver secao de revisao abaixo.
- [ ] **BAIXA** Triar branches remotas spike/docs antigas com aprovacao explicita por branch.

## Revisao multi-lente 2026-12-12 (raio-x)

- Inventario/auditoria/revisao completos em `docs/reports/REVIEW-2026-12-12-INVENTORY-AUDIT.md`; plano (Opcoes A/B/C, fases 0-3) em `docs/architecture/ARCHITECTURE.md`; freeze das spikes em `docs/architecture/adr-0001-spike-freeze-and-canonical-demo.md`.
- **Discovery principal:** `main` nao tem produto executavel (bootstrap documental honesto); prototipos validados N2/N3 vanilla vivem em branches spike nao merged (3 variantes divergentes). Nenhum codigo de spike foi movido nesta onda — promocao gateada pela suite de 23 casos (Fase 1 do plano).
- Corrigido: `.gitignore` de credenciais/Python, `.env.example` anotado como template de vendor (codigo proprio usa zero vars), gate estrutural `npm run verify` + `ci.yml`, Node 24 pinado (tooling), `dependabot.yml` agrupado, `.gitattributes`/`.editorconfig` (EOL de `.cmd` preservado), `core-config.yaml` Windows, README com links de status, footer da proposta com addendum datado, backlog com escopo Dependabot corrigido (64 alertas).
- **Dependabot (externa):** 15 PRs abertos sobrepostos; fix nao-breaking do health-dashboard aplicado como commit proprio. Majors do runtime (glob14/tar8) e duplicados: triagem explicita pendente; critical `cross-spawn` = PR #4 prioritario.
- **Decisoes CEO:** destino das branches spike (promover via Fase 1 x arquivar) e da variante `n3-prototype-work`; `.cmd` morto de `main` (deletar na dedupe ou corrigir p/ paths relativos); plano p/ protection/secret-scanning; canal de reporte em SECURITY.md; LICENSE (declarada proprietaria por padrao — decisao reversivel).
- **Nunca na rotina:** deletar branches spike (worktree ativo `spike/n3-validation-v5` protegido); rodar o `.cmd` da `main` (paths hardcoded quebrados); editar vendor L1/L2.

## Revisao de arquitetura 2026-12-13 (registrado, aplicar em ciclo proprio)

- **VA-5 (baixa)** Taxonomia ADR: ADR-0001 vive em `docs/architecture/` (sem `docs/adr/`), mas `ARCHITECTURE.md` diz que decisoes vao para "ADRs/`docs/reports/`". Decidir na promocao Fase 1: criar `docs/adr/` movendo com links, ou documentar a excecao no README.
- **VA-6 (baixa)** Coerencia Node: `.nvmrc`=24, `engines>=20`, verify so checa existencia do `.nvmrc`. Assertir conteudo do `.nvmrc` (e piso do engines) no verify quando o pin for confirmado.
- **VA-7 (baixa)** Tabela de SHAs das spikes triplicada (ADR-0001, README, ARCHITECTURE, spikes-disposition). ADR-0001 como fonte unica dos SHAs; demais so branch+status+link.
- **VA-8 (baixa, junto da Fase 2)** Guard de path hardcoded: quando o `.cmd` morto for deletado, adicionar check no verify de que nenhum arquivo tracked em `scripts/`/`spike/` contem `C:\Users\` (hoje falharia contra o `.cmd` ainda tracked).

## Baseline

- 2026-12-12: inspecao somente-leitura + este backlog. Nenhum teste/verify disponivel no repo; nenhuma logica de produto alterada.

## Registro 2026-12-13 (onda estate - manutencao)

- [x] **Secret scanning + push protection + Dependabot security updates habilitados** no GitHub (security_and_analysis = enabled nos tres) e Dependabot alerts ativados - ver padrao em aio-setup-playbook/aiox/repo-structure-standard.md (secao seguranca de repositorio).
- [x] **PRs draft obsoletos de 2026-11-27 fechados como superseded** quando aplicavel (conteudo ja incorporado em main); nenhum merge forcado.
- [x] **Correcoes seguras desta onda** aplicadas e verificadas localmente (verify ALL OK onde existe).
