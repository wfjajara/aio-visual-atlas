# AIOX runtime policy — aio-visual-atlas

- **Versao instalada:** 5.4.1 (`project-development`), via commit `143f291`
  (`.aiox-core/version.json`).
- **Fonte:** Synkra AIOX (`aiox-core install --quiet --merge`).
- **Modelo:** snapshot copiado (1.191 arquivos em `.aiox-core/` + dirs de
  agentes), **nao** submodule — upgrade de framework e re-vendor manual.
- **Politica:** nao editar manualmente artefatos gerados do runtime;
  atualizar via AIOX. Conteudo proprio vai em `docs/`, `scripts/`,
  `.github/workflows/` (e, futuramente, no prototipo promovido).
- **Excecao L3 padronizada (2026-12-12):** flags do `core-config.yaml` para
  este Windows — `docker_mcp: false`, `coderabbit_integration: false`
  (mesmo padrao dos demais repos AIO).
- **Verificacao:** `type .aiox-core\version.json` (Windows) / conferir
  `version` e `mode`.
- **Deps do snapshot:** `.aiox-core` (26 alertas no GitHub) e
  health-dashboard (38, incl. 1 critical `cross-spawn`) sao escopo vendor —
  remediacao via upgrade do snapshot ou PRs Dependabot triados
  (`dependabot.yml` agrupado criado nesta onda), nao edicao manual de lock
  sem teste. Nao ha manifesto de produto na raiz: os unicos manifests sao
  vendorizados (o `package.json` raiz atual e so tooling do gate).
