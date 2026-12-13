# spike/n3 — HISTÓRICO (não executar)

`EXECUTAR-SUITE-N3-23-CASOS-V5.cmd` está **morto**: usa paths absolutos
hardcoded inexistentes e um pre-check que falha contra o worktree ativo
(ver `docs/operations/verification.md`). Mantido apenas como evidência do
harness da spike N3 v5.

A suíte de 23 casos vive na branch spike N3; promoção exige rodá-la contra
os arquivos exatos a serem merged, com SHA-256 registrado.
