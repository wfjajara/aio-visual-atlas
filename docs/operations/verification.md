# Verification — aio-visual-atlas

## Comandos

```bash
npm run verify              # gate estrutural (estrutura + encoding + git hygiene)
node scripts/verify.mjs     # equivalente direto
```

## O que o verify cobre

- Arquivos obrigatorios do padrao P1 existem.
- Docs vivas decodificam em UTF-8 estrito (sem BOM/mojibake) e sem o padrao
  de acento perdido (`?` literal — classe de defeito vista em repos irmaos).
- `.env` nao rastreado pelo git.

## O que o verify NAO cobre (honesto)

- **Nao ha suite de testes propria em `main`** — nao existe o que rodar.
  A suite Python de 23 casos e o harness Node de 8 casos vivem na branch
  spike N3; o snapshot N2 registra browser **NOT TESTED**. A promocao do
  prototipo (Fase 1) exige rodar a suite de 23 casos contra os arquivos
  exatos a serem merged, com SHA-256 registrado — nao e o gate local padrao.
- Comportamento de browser (viewport real Android/iOS, leitor de tela, WCAG):
  nao coberto em nenhum lugar hoje (apenas emulacao Chromium nas spikes).
- Lado AIOX vendorizado: deps/health-dashboard sao escopo vendor (backlog).
- CI remota: este repo nao tinha workflows ate esta onda; o `ci.yml` novo
  roda so o gate estrutural. Nao reportar "CI verde" sem run executada.

## Baseline registrada

- 2026-12-12 (raio-x): encoding dos docs proprios valido em bytes (UTF-8
  estrito, zero BOM repo-wide); index uniformemente LF; worktree misto por
  idade de arquivo (`.gitattributes` novo fixa a politica sem renormalizar
  em massa nesta onda). Runtime oficial de tooling: Node 24 (`.nvmrc`).
- O unico executavel proprio em `main`
  (`spike/n3/EXECUTAR-SUITE-N3-23-CASOS-V5.cmd`) esta **morto**: paths
  absolutos hardcoded inexistentes e pre-check que falha contra o worktree
  ativo. Documentado no backlog; destino decidido na Fase 2 (dedupe).
