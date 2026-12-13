# Segurança — aio-visual-atlas

> Descreve as regras já declaradas no README raiz (2026-12-13). Política de
> reporte de vulnerabilidade: ver `../../SECURITY.md`.

- Acesso negado por padrão e fail-closed: referências a sistemas-fonte são
  somente leitura/autorizadas; este repo não contém credenciais nem dados de
  produção.
- As spikes N2/N3 são protótipos em branches congeladas (ADR-0001); código
  executável não vive em `main`.
- Nunca commitar `.env` com valores reais.
