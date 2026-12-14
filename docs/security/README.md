# Segurança — aio-visual-atlas

> Descreve as regras ja declaradas no README raiz (2026-12-13). Politica de
> reporte de vulnerabilidade: ver `../../SECURITY.md` (repo **publico**;
> `"private": true` no `package.json` e so a trava anti-publish do npm).

- Acesso negado por padrao e fail-closed: referencias a sistemas-fonte sao
  somente leitura/autorizadas; este repo nao contem credenciais nem dados de
  producao.
- `main` nao tem codigo de produto: so o gate estrutural
  `scripts/verify.mjs` e docs. As spikes N2/N3 sao prototipos em branches
  congeladas (ADR-0001); o unico executavel legado em `main` e o `.cmd`
  morto em `spike/n3/` (paths locais hardcoded, documentado como nunca
  executar — destino e decisao Fase 2 do CEO).
- CI com minimo privilegio: `permissions: contents: read`,
  `persist-credentials: false`, actions pinadas por SHA.
- Secret scanning + push protection + Dependabot security updates
  habilitados no GitHub (verificado via API em 2026-12-13); alertas
  Dependabot abertos sao majoritariamente vendor `.aiox-core/` (triagem no
  backlog).
- Nunca commitar `.env` com valores reais (o verify falha se rastreado).
