# Architecture — aio-visual-atlas

Documento vivo de arquitetura. A proposta original
(`technical-architecture-proposal-v0.1.md`) segue como input decisao-pendente;
decisoes estruturais ficam em ADRs (`docs/architecture/adr-*.md`, fonte unica
dos SHAs congelados — ver ADR-0001); evidencia datada de ciclos fica em
`docs/reports/`.

## O que o repo e

A **casa dedicada** da capacidade Visual Atlas (navegacao visual governada
sobre arquitetura/conhecimento/dependencias/evidencias do AIO Digital
Office). Principios do README que valem para qualquer implementacao:
experiencia de navegacao, **nao fonte da verdade**; sistemas de origem
mantem autoridade; acesso **denied-by-default/fail-closed**; evolucao
estaged N1 (documental) → N5 (integracao governada); dado sintetico nos
prototipos, com separacao confirmado × inferido e proveniencia por item.

## Estado real (2026-12-12)

| Peca | Onde | Estado |
|---|---|---|
| `main` | este repo | Bootstrap documental honesto: README de governanca, proposta v0.1 (decisao pendente), backlog. **Sem produto executavel, sem suite, sem CI ate esta onda.** |
| Prototipo N2 | branch `spike/n2-static-prototype-2026-11-25` | Vanilla estatico (10 materiais sinteticos, navegacao circular, busca, toggle); browser NOT TESTED no snapshot. |
| Prototipo N3 | branch `spike/n3-knowledge-map-2026-11-26` | Vanilla split + suite Python 23 casos (registro no TEST-PLAN) + harness Node 8 casos divergente + variante Android inline + 11 `.cmd`. |
| Variante N3 single-file | branch `origin/n3-prototype-work` | Terceira implementacao; delta-matrix pendente. |

SHAs congelados das tres branches: **somente** em
[ADR-0001](adr-0001-spike-freeze-and-canonical-demo.md) (VA-7, fonte unica).
| Worktree de validacao | branch `spike/n3-validation-v5` | **Ativo** — protegido de qualquer triage. |
| `.cmd` em `main` | `spike/n3/EXECUTAR-SUITE-N3-23-CASOS-V5.cmd` | Morto: paths absolutos quebrados. |

As exclusoes da proposta (sem backend/db/auth/persistencia/rede) foram
**honradas** por todas as spikes (zero fetch/XHR/WebSocket) — o desvio foi
so de stack: vanilla no-build em vez de React+TS+Vite, Python em vez de
Vitest, e N3 construido alem do incremento N2-only do plano.

## Opcoes avaliadas (raio-x 2026-12-12)

| Opcao | Resumo | Veredito |
|---|---|---|
| A — Congelar como repo de docs | Manter bootstrap documental; opcionalmente dobrar docs na casa canonica e arquivar. | So se o CEO decidir abandonar a casa dedicada. Congelar hoje ratifica a perda do prototipo validado. |
| B — Implementar per proposal (React+TS+Vite) | Pilha da proposta §2/§9 com fixtures tipadas e Vitest/Playwright. | Nao agora: viola os gates §8 (sem ratificacao/ADR) e reescreve comportamento ja validado por 23 casos. Vira ADR-0002 futuro, pos-ratificacao. |
| **C — Promover a spike vanilla canonica** | Prototipo estatico atual vira a demo canonica em `main`; duplicatas aposentadas; stack definitiva segue gated. | **Recomendada/adotada como plano.** Zero deps de runtime, reversivel, honesta com o estado governado. |

## Plano adotado (fases gateadas, reversiveis)

- **Fase 0 — Freeze + estrutura (aplicada 2026-12-12):** ADR-0001 congela
  SHAs das spikes; estrutura P0/P1 documental (index, operations,
  architecture, CHANGELOG, LICENSE); gate estrutural `npm run verify` +
  `ci.yml`; `.gitignore`/`dependabot.yml`; `.env.example` anotado como
  vendor. Nenhum codigo de spike movido.
- **Fase 1 — Promover prototipo (PR aditivo unico, gateado):** copiar so
  N2+N3 split sources + TEST-PLAN + runner Python; excluir variante
  Android inline, os 11 `.cmd`, churn de vendor. Gates pre-merge: suite
  de 23 casos verde contra os arquivos exatos (SHA-256 registrado),
  `node --check` nos JS, grep-guard de primitivas de rede, check de
  integridade de IDs do TEST-PLAN. Rollback = revert do PR aditivo.
- **Fase 2 — Dedupe:** gerar o HTML standalone Android a partir das fontes
  (ou deletar a variante); delta-matrix de `n3-prototype-work` e delecao
  da branch; deletar o `.cmd` morto de `main`. Gates: suite verde +
  paridade do gerado.
- **Fase 3 — Decisao de stack (ADR-0002, pos-ratificacao §8):** React+Vite
  vs estatico definitivo. Se React: fixtures tipadas primeiro, traduzir
  os 23 casos NAV 1:1 antes de deletar o vanilla, cutover so em paridade.

## Invariantes a preservar

- Denied-by-default/fail-closed; confirmacao humana antes de acao externa.
- Dado sintetico com proveniencia; confirmado × inferido nunca fundidos.
- Sem backend/rede/persistencia no prototipo ate N3+ governado autorizar.
- Spikes/worktrees alheios nao se deletam sem aprovacao por branch.
