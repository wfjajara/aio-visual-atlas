# Contribuindo

- Branches curtas a partir da branch padrão (`feat/<slug>` ou `fix/<slug>`); PRs pequenos e com prazo.
- Nunca commite segredos, tokens ou arquivos `.env`.
- Rode o gate local antes de abrir o PR: `npm run verify` (estrutura + guards de encoding; `main` ainda não tem produto executável nem suíte de testes própria — spikes vivem em branches). Node oficial: 24 (`.nvmrc`).
- Merge somente com checks verdes (revisão manual explícita do mantenedor + `npm run verify` verde local). Não edite manualmente o runtime vendorizado (`.aiox-core/`, `.agents/`, `.claude/` etc.) — ver `docs/operations/aiox-runtime.md`.
