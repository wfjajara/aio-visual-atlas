# Política de Segurança

## Reportando uma vulnerabilidade

Este repositório é **público** no GitHub (`wfjajara/aio-visual-atlas`).
Para reportar uma vulnerabilidade, **não abra uma issue pública** com os
detalhes: use o reporte privado do GitHub (**Security → Report a
vulnerability**, via GitHub Private Vulnerability Reporting, habilitado em
2026-12-13) ou contate o mantenedor pelo perfil
(<https://github.com/wfjajara>). Nunca inclua segredos reais — use valores
fictícios, passos para reproduzir e, se houver, logs sanitizados.

Nota: `"private": true` no `package.json` é apenas a trava anti-publish do
npm; **não** é a visibilidade do repositório GitHub (pública). O modelo de
segurança do produto está em `docs/security/README.md`.

## Versões suportadas

| Versão | Suporte |
|---|---|
| branch padrão (HEAD) | ✅ correções de segurança |
| releases antigas | ❌ |

## Escopo de interesse

- exposição de segredos em código/workflows/artefatos;
- abuso de tokens de Actions;
- bypass de autenticação/autorização ou execução remota de código via entradas não confiáveis.
