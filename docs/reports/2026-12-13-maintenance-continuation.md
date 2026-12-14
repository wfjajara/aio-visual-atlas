# Relatorio datado — continuacao da manutencao 2026-12-13 (aio-visual-atlas)

Evidencia imutavel deste ciclo. O estado vivo e resolvido em
`docs/operations/backlog.md`; correcoes futuras viram arquivo novo
nesta pasta (ver `docs/reports/README.md`).

## Escopo

Continuacao do ciclo de manutencao/estrutura iniciado em 2026-12-12
(revisao multi-lente) e na onda estate de 2026-12-13, com revisao da
equipe AIOX (arquitetura + seguranca + qualidade/DevOps). Nenhum codigo
de produto foi alterado: `main` segue bootstrap documental, unico
executavel proprio e o gate estrutural `scripts/verify.mjs`.

## O que foi aplicado neste ciclo

- **Verify endurecido (P2 + VA-7/VA-8)** em `scripts/verify.mjs`:
  presenca obrigatoria de `docs/security/README.md` e
  `docs/reports/README.md`; deteccao de U+FFFD; links obrigatorios e
  ordem das 7 secoes em `docs/README.md`; IDs de ADR duplicados;
  conteudo do `.nvmrc` (pin de dev 24, piso `engines` <= pin); SHAs
  full (40 hex) somente no ADR-0001 (VA-7); paths absolutos de usuario
  local em `scripts/`/`spike/` tracked, com excecao nomeada ao `.cmd`
  morto conhecido (VA-8).
- **Docs P0**: `docs/README.md` reescrito no template de 7 secoes, com
  tabela de spikes como subsecao e excecao ADR declarada ate a Fase 1
  (VA-5a); criada `docs/reports/README.md` declarando a excecao do
  relatorio de 2026-12-12 (removido da arvore publica em 2026-12-13);
  frase de `ARCHITECTURE.md` que fundia ADR com evidencia datada
  corrigida; SHAs removidos de `docs/README.md`/`ARCHITECTURE.md`
  (fonte unica = ADR-0001, VA-7).
- **Backlog** reestruturado em Estado atual / Registro datado /
  Pendente (externo); secao `## Baseline` removida; VA-5a, VA-6a, VA-7
  e VA-8a fechados como aplicados; VA-5b, VA-6b, VA-8b, Fase 1/2,
  ADR-0002 e itens de seguranca ficam como pendentes externos com
  criterio de conclusao.
- **Seguranca**: `SECURITY.md` corrigido para a visibilidade real do
  repo (publico) + Private Vulnerability Reporting; nota de que
  `"private": true` no `package.json` e trava anti-publish do npm, nao
  visibilidade; `docs/security/README.md` corrigido ("sem codigo de
  produto" -> gate + `.cmd` morto documentado) com CI de minimo
  privilegio.
- **CI**: actions pinadas por SHA (checkout/setup-node v7, conferidos
  contra as tags via API em 2026-12-13); filtros `paths:` removidos dos
  gatilhos (verify roda em qualquer push/PR para `main`).
- **Higiene**: `git fetch --prune` (refs stale removidas); deletadas
  as 2 branches remotas de PRs ja merged (setup-node-7 #19 e
  security/private-audit-docs-2026-12-13 #29). Branches spike
  intocadas, conforme `docs/operations/spikes-disposition.md`.
- **Contagens corrigidas**: Dependabot recontado via API em
  2026-12-13 — 30 alertas abertos (22 high, 8 medium); numeros stale
  (64 / 26+38) corrigidos em `aiox-runtime.md` e `verification.md`.

## Evidencia verificada (2026-12-13)

- Repo `wfjajara/aio-visual-atlas`: visibilidade **publica** (API);
  Private Vulnerability Reporting `{"enabled": true}` (API);
  secret scanning, push protection e Dependabot security updates
  habilitados (API `security_and_analysis`).
- Dependabot: 30 alertas `state=open` (API, recontado neste ciclo).
- Actions pinadas em `ci.yml` conferem com as tags `v7` de
  `actions/checkout` e `actions/setup-node` (API de refs).
- Ultimo run de CI citavel em `main`: `49171413981` success
  (push do commit `05a6688`, 2026-12-13).
- `git fetch --prune`: removeu as refs locais stale das branches
  deletadas acima; nada de spike foi tocado.
- Gate local: `node scripts/verify.mjs` — ver resultado registrado no
  backlog apos este relatorio (ALL OK esperado com `.nvmrc` = 24).

## Pendente (externo, nao omitido)

VA-5b (mover ADR ou excecao permanente), VA-6b (elevar piso
`engines`), VA-8b/Fase 2 (destino do `.cmd` morto), Fase 1 (promocao
do prototipo canonico), ADR-0002, branch protection (S-2),
visibilidade definitiva (S-1), triagem Dependabot vendor (S-3), poda
de `.env.example` (S-5), CodeQL (S-7) e triagem das branches
fechadas-nao-merged. Detalhes e criterios: secao
`## Pendente (externo)` em `docs/operations/backlog.md`.
