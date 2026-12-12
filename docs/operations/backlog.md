# Backlog operacional - aio-visual-atlas

Documento vivo de pendencias (padrao P1 do `aio-setup-playbook/aiox/repo-structure-standard.md`).
Criado pelo ciclo diario `repo-maintainer` em 2026-12-12 (correcao documental segura, sem mudanca de produto).

## Daily inspection 2026-12-12 (repo-maintainer)

- Inspected: branch `main` sync 0/0, working tree clean, sem stash/conflitos, `.env` nao rastreado, ultimo commit `8a4c99f`. Existe pasta `docs/` propria do produto (nao forcada a taxonomia generica neste ciclo).
- **MEDIA - estrutura P0/P1 ausente**: sem `docs/README.md` (indice padrao), `docs/operations/*` (alem deste arquivo), `CHANGELOG.md`, `LICENSE`, `.editorconfig`, `.nvmrc`, `scripts/verify.*` e workflow de CI. Estruturacao em onda propria, respeitando a arquitetura do produto, com aprovacao do CEO.
- **BAIXA - worktree auxiliar**: worktree `spike/n3-validation-v5` (diretorio irmao fora de `orca/projects`) limpo e sincronizado 0/0. Apenas registrado; nenhuma acao tomada.
- **ALTA (externa, herdada)**: alertas Dependabot em snapshot vendorizado `.aiox-core/health-dashboard` — tratar via upgrade do snapshot/bind validado.

## Pendente

- [ ] **MEDIA** Onda de estruturacao P0/P1/P2 conforme `repo-structure-standard.md`, adaptada a arquitetura do Visual Atlas (CEO agenda).
- [ ] **BAIXA** Triar branches remotas spike/docs antigas com aprovacao explicita por branch.

## Baseline

- 2026-12-12: inspecao somente-leitura + este backlog. Nenhum teste/verify disponivel no repo; nenhuma logica de produto alterada.
