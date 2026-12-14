# Docs index — aio-visual-atlas

## Estado honesto

`main` e **bootstrap documental**. Nao ha produto executavel, `package.json`
de produto nem suite de testes propria em `main`. Os prototipos validados
vivem em branches spike (abaixo). O unico executavel proprio e o gate
estrutural `scripts/verify.mjs`; o `.cmd` em `spike/n3/` esta morto
(documentado) e nunca deve ser executado a partir da `main`.

## Operação / status

- [Backlog / pendencias](operations/backlog.md)
- [Verification (gate estrutural e cobertura)](operations/verification.md)
- [Environment baseline](operations/env-baseline.md)
- [AIOX runtime policy](operations/aiox-runtime.md)
- [Disposicao das spikes (preservadas, sem merge/delete)](operations/spikes-disposition.md)

## Arquitetura

- [Architecture](architecture/ARCHITECTURE.md) — o que o repo e, opcoes
  avaliadas (A/B/C) e plano em fases (Opcao C recomendada; Fase 0 aplicada).
- [ADR-0001 — freeze das spikes e demo canonica provisoria](architecture/adr-0001-spike-freeze-and-canonical-demo.md)
  — **fonte unica** dos SHAs congelados das spikes (VA-7); os demais docs
  linkam para ca em vez de repetir SHAs.
- [Technical proposal v0.1](architecture/technical-architecture-proposal-v0.1.md)
  — proposta original, decisao pendente (gates da secao 8 nao ratificados).

> **Excecao ADR declarada (VA-5a, 2026-12-13):** ate a promocao Fase 1, os
> ADRs vivem planos em `docs/architecture/` (sem `docs/architecture/adr/`
> nem indice proprio). Mover para `architecture/adr/` com `README.md`
> indice (ID/titulo/status/arquivo) ou declarar excecao permanente e
> decisao da Fase 1. O guard em `scripts/verify.mjs` ja falha em IDs
> duplicados.

### Spike branches (prototipos fora de main)

| Branch | Conteudo | SHA congelado |
|---|---|---|
| `origin/spike/n3-knowledge-map-2026-11-26` | Mapa N3 vanilla (fontes split) + suite Python 23 casos + plano de teste | ver [ADR-0001](architecture/adr-0001-spike-freeze-and-canonical-demo.md) |
| `origin/spike/n2-static-prototype-2026-11-25` | Prototipo estatico N2 vanilla (10 materiais sinteticos) | ver ADR-0001 |
| `origin/n3-prototype-work` | Variante N3 single-file (terceira implementacao) | ver ADR-0001 |
| `origin/spike/n3-validation-v5` | Worktree ativo de validacao (protegido de triage) | — (vivo) |

Nenhuma foi merged ou deletada. Promocao para `main` e a Fase 1 do plano
(gateada pela suite registrada, contra os arquivos exatos).

## Segurança

- [SECURITY (reporte de vulnerabilidade)](../SECURITY.md) — politica de
  reporte; nao confundir com o modelo de ameacas abaixo.
- [Modelo de seguranca deste repo](security/README.md) — denied-by-default,
  fail-closed, sem credenciais/dados de producao versionados.

## Reports

- [Reports](reports/README.md) — **excecao declarada:** o relatorio datado
  de 2026-12-12 foi removido da arvore publica em 2026-12-13 (higiene de
  seguranca, commit `96e0b3b`); `docs/reports/` e o destino novo da
  evidencia datada (imutavel, so acrescentar). Ver o README da pasta.

## Fora de docs/

- [README raiz](../README.md) · [CHANGELOG](../CHANGELOG.md) ·
  [CONTRIBUTING](../CONTRIBUTING.md)
- Aviso: `.aiox-core/`, `.claude/`, `.agents/` etc. sao runtime AIOX
  vendorizado (L1/L2) — nao editar a mao.

## Convenção

`operations/` = fonte viva (editavel); `reports/` = evidencia datada
(nao reescrever, so acrescentar novos reports).
