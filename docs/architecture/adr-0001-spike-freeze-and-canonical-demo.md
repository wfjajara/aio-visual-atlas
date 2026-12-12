# ADR-0001 — Freeze das spikes e demo canônica provisória

- **Status:** Accepted (freeze + estrutura, 2026-12-12)
- **Data:** 2026-12-12
- **Relacionados:** `technical-architecture-proposal-v0.1.md` (§8 gates),
  `ARCHITECTURE.md`, `../reports/REVIEW-2026-12-12-INVENTORY-AUDIT.md`

## Contexto

A proposta v0.1 pede 5 gates (ratificar stack/escopo → ADR → scaffold →
testes → N3+ fora do incremento). Nenhum gate foi ratificado em repo, mas
prototipos N2/N3 vanilla foram construidos em branches spike — incluindo
N3, explicitamente fora do incremento N2 — com uma suite Python de 23
casos registrada localmente. `main` permaneceu bootstrap documental com um
`.cmd` morto como unico executavel proprio. Tres implementacoes N3
divergentes coexistem sem promocao em nenhum lugar.

## Decisao

1. **Stack definitiva segue pendente** (gate §8 intacto; React+TS+Vite e
   apenas a recomendacao da proposta, nao decisao).
2. **A demo canonica provisoria e o prototipo vanilla ja validado**
   (N3 split sources + N2), a ser promovida na Fase 1 do plano —
   nao um rewrite.
3. **Freeze de evidencia:** os SHAs abaixo sao a referencia congelada;
   qualquer promocao roda a suite contra os arquivos exatos vindos deles.
4. Nenhuma branch spike e deletada por esta ADR (worktree ativo
   `spike/n3-validation-v5` expressamente protegido).

| Artefato | Branch | SHA |
|---|---|---|
| Mapa N3 + suite Python 23 casos | `origin/spike/n3-knowledge-map-2026-11-26` | `2c877400426a48037eef2904fbf0c5bf8e55257e` |
| Runner Python (blob, per TEST-PLAN.md) | (mesma branch) | `34c3b7f…` |
| Prototipo estatico N2 | `origin/spike/n2-static-prototype-2026-11-25` | `50a182ba2967efdf11dccb3a02c3f1d73b6086c8` |
| Variante N3 single-file | `origin/n3-prototype-work` | `9942d35b33d2db24d45c69a5df5c78c39927350b` |

## Consequencias

- Promocao (Fase 1) e PR aditivo unico e revertivel; gates pre-merge em
  `ARCHITECTURE.md` (suite 23 casos + SHA-256 + `node --check` + grep de rede).
- A variante Android hand-inline e os 11 `.cmd` **nao** sao promovidos;
  viram geracao/dedupe na Fase 2 ou aposento.
- A decisao de stack vira ADR-0002, somente pos-ratificacao do CEO
  (proposal §8.1) — se React, portacao com paridade 1:1 dos casos NAV.

## Alternativas consideradas

- **A (congelar como docs):** rejeitada por ora — enterraria prototipo
  comportamental validado; revisitar so por decisao explicita de abandonar
  a casa dedicada.
- **B (implementar React ja):** rejeitada por ora — viola os proprios gates
  e reescreve comportamento validado com risco de regressao.
