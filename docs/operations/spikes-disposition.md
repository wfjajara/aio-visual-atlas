# Disposição das branches spike — Visual Atlas (2026-12-12)

Decisão registrada em 2026-12-12 (autorizada pelo usuário: "executar resolver todos"):

**As spikes são preservadas como branches remotas de arquivo — não serão mergeadas na `main` nem deletadas sem nova decisão explícita.**

A `main` permanece bootstrap, sem produto executável (ver `README.md`: "There is no runnable product on `main` yet: the validated N2/N3 vanilla prototypes live on spike branches (see ADR-0001)").

## Inventário verificado (2026-12-12, `git ls-remote`/rev-list)

> Os SHAs curtos abaixo sao o **snapshot observado em 2026-12-12** (nao-freeze).
> A referencia congelada e o ADR-0001 (`docs/architecture/adr-0001-...md`),
> fonte unica dos SHAs das spikes (VA-7).

| Branch remota | HEAD observado 2026-12-12 (snapshot) | Data | Assunto | Commits à frente da `main` |
|---|---|---|---|---|
| `spike/n2-static-prototype-2026-11-25` | `50a182b` | 2026-11-26 | Fix N2 mobile navigation using native hash links | 7 |
| `spike/n3-knowledge-map-2026-11-26` | `2c87740` | 2026-11-26 | docs(n3): reconcile Visual Atlas maturity evidence | 100 |
| `spike/n3-validation-v5` | `0881367` | 2026-12-12 | fix(aiox): drop phantom health-dashboard dist entries from install manifest | 88 |
| `n3-prototype-work` (relacionada) | `9942d35` | 2026-11-26 | feat: add local N3 knowledge map demonstration | — (preservada) |

Todas estão publicadas em `origin` (nada existe só localmente). Os clones locais são worktrees do mesmo repositório:
`orca/projects/aio-visual-atlas` (branch `main`) e `aio-visual-atlas-n3-validation-v5` (branch `spike/n3-validation-v5`).

## Regras daqui em diante

- **Não mergear** spike → `main` sem decisão de promoção registrada (ADR próprio; ver ADR-0001 citado no README).
- **Não deletar** nenhuma branch spike enquanto os commits à frente da `main` não estiverem salvos em outro lugar.
- Promoção futura de um protótipo N2/N3 exige decisão de produto explícita — esta disposição apenas encerra a ambiguidade de destino, preservando o trabalho.
