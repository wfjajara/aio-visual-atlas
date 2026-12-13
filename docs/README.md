# Docs index — aio-visual-atlas

> Estado honesto: `main` e **bootstrap documental**. Nao ha produto
> executavel, `package.json` de produto nem suite de testes propria em
> `main`. Os prototipos validados vivem em branches spike (abaixo).

## Operacao / status
- [Backlog / pendencias](operations/backlog.md)
- [Verification (gate estrutural e cobertura)](operations/verification.md)
- [Environment baseline](operations/env-baseline.md)
- [AIOX runtime policy](operations/aiox-runtime.md)
- [Disposicao das spikes (preservadas, sem merge/delete)](operations/spikes-disposition.md)

## Arquitetura
- [Architecture](architecture/ARCHITECTURE.md) — o que o repo e, opcoes
  avaliadas (A/B/C) e plano em fases (Opcao C recomendada; Fase 0 aplicada).
- [ADR-0001 — freeze das spikes e demo canonica provisoria](architecture/adr-0001-spike-freeze-and-canonical-demo.md)
- [Technical proposal v0.1](architecture/technical-architecture-proposal-v0.1.md)
  — proposta original, decisao pendente (gates da secao 8 nao ratificados).

## Spike branches (prototipos fora de main)

| Branch | Conteudo | SHA congelado (ADR-0001) |
|---|---|---|
| `origin/spike/n3-knowledge-map-2026-11-26` | Mapa N3 vanilla (fontes split) + suíte Python 23 casos + plano de teste | `2c877400426a48037eef2904fbf0c5bf8e55257e` |
| `origin/spike/n2-static-prototype-2026-11-25` | Prototipo estatico N2 vanilla (10 materiais sinteticos) | `50a182ba2967efdf11dccb3a02c3f1d73b6086c8` |
| `origin/n3-prototype-work` | Variante N3 single-file (terceira implementacao) | `9942d35b33d2db24d45c69a5df5c78c39927350b` |
| `origin/spike/n3-validation-v5` | Worktree ativo de validacao (protegido de triage) | — (vivo) |

Nenhuma foi merged ou deletada nesta onda. Promocao para `main` e a Fase 1
do plano (gateada pela suite registrada, contra os arquivos exatos).

## Fora de docs/
- [SECURITY (reporte de vulnerabilidade)](../SECURITY.md) — politica de reporte;
  nao confundir com modelo de ameacas.
- [CHANGELOG](../CHANGELOG.md) · [CONTRIBUTING](../CONTRIBUTING.md)
- Aviso: `.aiox-core/`, `.claude/`, `.agents/` etc. sao runtime AIOX
  vendorizado (L1/L2) — nao editar a mao.

> Convencao: `operations/` = fonte viva; `reports/` = evidencia datada
> (nao reescrever, so acrescentar novos reports).
