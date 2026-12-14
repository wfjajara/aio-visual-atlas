# Verification — aio-visual-atlas

## Comandos

```bash
npm run verify              # gate estrutural (estrutura + encoding + git hygiene)
node scripts/verify.mjs     # equivalente direto
```

## O que o verify cobre

- Arquivos obrigatorios do padrao P1/P2 existem (inclui
  `docs/security/README.md` e `docs/reports/README.md` ou excecao declarada).
- Docs vivas decodificam em UTF-8 estrito (sem BOM/mojibake) e sem o padrao
  de acento perdido (`?` literal — classe de defeito vista em repos irmaos)
  nem caractere de substituicao (U+FFFD).
- `.env` nao rastreado pelo git.
- `.nvmrc` pinado em Node 24 (pin de dev; `engines` e o piso `>=20`).
- `docs/README.md` com os 3 links obrigatorios (backlog, verification,
  SECURITY) e as 7 secoes do template P0 na ordem.
- Sem ID de ADR duplicado; SHAs full (40 hex) somente no ADR-0001 (VA-7).
- Sem path absoluto de usuario local em `scripts/`/`spike/` tracked
  (excecao nomeada: `.cmd` morto conhecido, VA-8).

## O que o verify NAO cobre (honesto)

- **Nao ha suite de testes propria em `main`** — nao existe o que rodar.
  A suite Python de 23 casos e o harness Node de 8 casos vivem na branch
  spike N3; o snapshot N2 registra browser **NOT TESTED**. A promocao do
  prototipo (Fase 1) exige rodar a suite de 23 casos contra os arquivos
  exatos a serem merged, com SHA-256 registrado — nao e o gate local padrao.
- Comportamento de browser (viewport real Android/iOS, leitor de tela, WCAG):
  nao coberto em nenhum lugar hoje (apenas emulacao Chromium nas spikes).
- Lado AIOX vendorizado: deps/health-dashboard sao escopo vendor (backlog).
- CI remota: `ci.yml` roda so o gate estrutural, em qualquer push/PR para
  `main` (sem filtro de paths desde 2026-12-13), actions pinadas por SHA.
  Ultimo run verde citavel: `49171413981` (push `main@05a6688`,
  2026-12-13). Nao reportar "CI verde" sem run id.

## Baseline registrada

- 2026-12-12 (raio-x): encoding dos docs proprios valido em bytes (UTF-8
  estrito, zero BOM repo-wide); index uniformemente LF; worktree misto por
  idade de arquivo (`.gitattributes` novo fixa a politica sem renormalizar
  em massa nesta onda). Runtime oficial de tooling: Node 24 (`.nvmrc`).
- O unico executavel proprio em `main`
  (`spike/n3/EXECUTAR-SUITE-N3-23-CASOS-V5.cmd`) esta **morto**: paths
  absolutos hardcoded inexistentes e pre-check que falha contra o worktree
  ativo. Documentado no backlog; destino decidido na Fase 2 (dedupe).
