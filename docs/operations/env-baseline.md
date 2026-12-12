# Environment baseline — aio-visual-atlas

Fonte unica de ambiente deste repo. O `.env.example` anotado aponta para ca.

## Codigo proprio em `main`

**Usa zero variaveis de ambiente.** Nao ha produto executavel em `main`;
o `.env.example` e o template generico AIOX de tooling de agente local
(18 chaves: LLMs, Supabase, ClickUp etc.) — **nada disso e lido pelo
Visual Atlas**. Fica anotado como template de vendor (nao podado nesta
onda) porque o `.env` local o espelha e tooling AIOX pode consumi-lo;
poda exige confirmar quais chaves o snapshot le (ver backlog).

## Variaveis reais das spikes (fora de `main`, documentadas pela 1a vez)

| Variavel | Onde | Efeito |
|---|---|---|
| `CHROMIUM_PATH` | runner Python (spike N3, 23 casos) | Executavel Chromium usado pelo Playwright |
| `AIO_CHROMIUM_EXECUTABLE_PATH` | runner Node (spike N3, 8 casos) | Equivalente no harness Node |
| `PYTHONPATH` | `.cmd` da suite | Localiza o runner no worktree da spike |

Nenhuma dessas estava no `.env.example` generico. Sao variaveis de teste
local de spike — nao runtime de produto.

## Arquivos locais

- `.env` — local, **gitignored**, nunca commitar (o verify falha se rastreado).
- `.env.example` — template de vendor anotado; sem valores reais.
