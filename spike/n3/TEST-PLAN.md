# Visual Atlas N3 — roteiro de validação funcional

**Branch:** `spike/n3-knowledge-map-2026-11-26`  
**Escopo:** `spike/n3/knowledge-map.html`  
**Estado:** NAV-001–NAV-015 executados em Chromium headless/Playwright; todos aprovados nesta rodada, com limitação de teste em dispositivo físico.

## Pré-condições
- Recuperar HTML, CSS e JS da branch indicada; carregar o HTML no Chromium e injetar os arquivos CSS/JS recuperados.
- Não conectar Source Systems nem inserir dados reais.
- Registrar navegador, versão, viewport e data do teste.

## Casos de teste

| ID | Cenário | Procedimento | Resultado esperado |
|---|---|---|---|
| NAV-001 | Inicialização | Abrir a página | Contexto Global, organização selecionada e mapa renderizado sem erro |
| NAV-002 | Contexto Projeto | Selecionar Projeto | Mostrar a instância Visual Atlas e entidades do escopo de projeto |
| NAV-003 | Contexto Módulo | Selecionar Módulo | Exibir seletor de módulos e a lista M01–M14 |
| NAV-004 | Módulo individual | Selecionar M08 | Exibir somente organização e M08; painel identifica M08 |
| NAV-005 | Todos os módulos | Selecionar Todos os módulos | Exibir os 14 módulos e relações declaradas |
| NAV-006 | Filtro por tipo | Selecionar Módulo no filtro de tipo | Exibir apenas entidades de tipo módulo |
| NAV-007 | Busca | Buscar por M10 ou trecho do nome | Reduzir entidades sem perder contexto |
| NAV-008 | Seleção | Selecionar um nó | Atualizar painel com descrição, relações, fonte e limites |
| NAV-009 | Voltar/avançar | Navegar entre contextos e entidades; usar Anterior e Próximo | Restaurar contexto, módulo, filtro, busca e seleção |
| NAV-010 | Limpar seleção | Acionar Limpar seleção | Painel informa ausência de seleção sem quebrar mapa |
| NAV-011 | Limpar filtros | Alterar filtros e acionar Limpar filtros | Retornar ao contexto Global e estado inicial |
| NAV-012 | Responsividade | Testar 360px, 390px, tablet e desktop | Controles e painel utilizáveis sem sobreposição ou corte |
| NAV-013 | Teclado | Navegar com Tab, Enter e Espaço nos nós | Foco visível e seleção por teclado |
| NAV-014 | Integridade documental | Inspecionar IDs, fontes e ressalvas | Não apresentar relação inferida como confirmada nem fixture como integração real |
| NAV-015 | Atalho para Global | Em Projeto ou Módulo, acionar Voltar ao Global; depois usar Anterior/Próximo | O retorno ao Global é registrado e pode ser percorrido pelo histórico |

## Registro de resultados
Para cada caso: **PASS / FAIL / BLOCKED**, evidência (captura ou log), ambiente, data, observações e defeito relacionado.

## Critério de aceite
- NAV-001 a NAV-011 aprovados sem erro de runtime.
- NAV-012 e NAV-013 aprovados nos viewports/dispositivos testados.
- NAV-014 aprovado: proveniência e limites de interpretação visíveis.
- Nenhuma falha crítica ou perda de contexto.
- Testes não executados devem permanecer PENDENTES; não inferir aprovação por inspeção de código.

## Limites atuais
O protótipo usa dados locais demonstrativos. Não implementa autenticação, autorização efetiva, persistência, sincronização, consultas externas ou integração com o aplicativo principal. A conclusão deste roteiro não promove automaticamente a maturidade N3; a promoção depende de critérios e evidências documentados.


## Execução registrada — 26/11/2026

**Ambiente:** Chromium 144.0.7559.96 (Debian GNU/Linux 13), Playwright Python, execução headless. Os conteúdos HTML/CSS/JS foram recuperados diretamente da branch GitHub e carregados no contexto do navegador; o HTML foi inserido com `set_content` e os arquivos CSS/JS injetados como ativos locais. A navegação por `file://` e por servidor HTTP localhost foi bloqueada pelo ambiente; por isso, o teste cobre runtime/interação do conteúdo carregado, mas não valida a hospedagem/servidor de preview.

**Viewports:** 360×800, 390×844, 768×1024 e 1440×1000.

| ID | Resultado | Evidência / observação |
|---|---|---|
| NAV-001 | PASS | Inicialização Global; 6 entidades e organização selecionada. |
| NAV-002 | PASS | Contexto Projeto; 5 entidades e Visual Atlas no resumo. |
| NAV-003 | PASS | Contexto Módulo; 14 módulos e organização exibidos. |
| NAV-004 | PASS | M08 selecionado; organização e M08; painel identifica M08. |
| NAV-005 | PASS | M01–M14 selecionados individualmente; todos os módulos disponíveis em conjunto. |
| NAV-006 | PASS | Filtro tipo Módulo retorna 14 entidades do tipo módulo. |
| NAV-007 | PASS | Busca M10 retorna uma entidade correspondente. |
| NAV-008 | PASS | Seleção atualiza descrição, relações, fonte e limites. |
| NAV-009 | PASS | Histórico Anterior/Próximo restaura contexto e entidade selecionada. |
| NAV-010 | PASS | Limpar seleção atualiza painel sem quebrar o mapa. |
| NAV-011 | PASS | Limpar filtros retorna ao estado Global inicial. |
| NAV-012 | PASS | Sem overflow horizontal do documento nos quatro viewports; mapa móvel com rolagem interna horizontal e indicação visual. |
| NAV-013 | PASS | Foco visível e seleção de nós por Enter e Espaço. |
| NAV-014 | PASS | Proveniência/limites presentes; M01 descreve AIO Hub como autoridade institucional, não orquestrador operacional; aviso de protótipo sem conexões visível. |
| NAV-015 | PASS | Atalho Voltar ao Global registra histórico; Anterior/Próximo percorre Projeto e Global. |
| RUNTIME | PASS | Nenhum erro de JavaScript em runtime ou erro de console. |

**Resultado consolidado:** 16 verificações PASS (15 casos NAV + runtime), 0 FAIL.

**Ajuste visual decorrente da inspeção:** o mapa em telas móveis passou a usar uma área de rolagem horizontal interna, mantendo a escala dos nós e textos; foi incluída a orientação “Deslize horizontalmente para explorar o mapa”. O documento não apresenta overflow horizontal global nos viewports testados.

**Limitações remanescentes:** não houve teste em aparelho Android físico, Safari/iOS, leitor de tela ou tecnologia assistiva; os viewports móveis são simulações de Chromium. O ambiente de hospedagem/preview não foi validado. Os dados permanecem locais/demonstrativos, sem autenticação, backend, Source Systems, persistência, sincronização ou integração com o aplicativo principal. Estes resultados não promovem automaticamente a maturidade N3.


## Acessibilidade e consistência do pacote Android — 2026-11-26

Verificações estáticas após correções:

- [x] Região de histórico utiliza elemento semântico `nav`.
- [x] Nós interativos expõem estado de seleção por `aria-pressed`.
- [x] A ação Limpar seleção redefine `aria-pressed` para `false`.
- [x] Alvos de controles comuns e botões de histórico têm dimensões mínimas declaradas de 44px.
- [x] JavaScript incorporado no HTML autônomo coincide com `knowledge-map.js`.
- [x] CSS incorporado no HTML autônomo coincide com `knowledge-map.css`.
- [x] Catálogo M01–M14, limite do histórico, ausência de chamadas de rede e aviso de protótipo permanecem.

Resultado desta rodada de consistência estática: **12 PASS, 0 FAIL**.

Limite: inspeção estática; não substitui teste com leitor de tela, auditoria automatizada WCAG, navegação real em Android físico ou novo teste dinâmico em navegador.


## Navegação contextual por relações — 2026-11-26

### Implementação nesta rodada

- Relações exibidas no painel de detalhes agora são controles navegáveis, com rótulo acessível e destino explícito.
- Ao navegar para uma entidade, o protótipo seleciona automaticamente o contexto adequado (Global, Projeto ou Módulo), limpa filtros incompatíveis e seleciona o destino.
- A navegação registra o novo estado no histórico da sessão.
- Relações mantêm sua classificação documental: Confirmada ou Inferida.
- Os controles de relação têm alvo mínimo de 44px e foco visível.
- O pacote HTML autônomo incorpora a mesma versão dos arquivos CSS e JavaScript separados.

### Casos de verificação estática acrescentados

- [ ] A entidade selecionada expõe relações como botões acessíveis.
- [ ] Cada botão de relação navega para a entidade de destino correta.
- [ ] Navegação entre Global, Projeto e Módulo ajusta o contexto sem perder o destino.
- [ ] Filtros incompatíveis são limpos ao mudar de contexto.
- [ ] A navegação contextual entra no histórico e pode ser revertida/avançada.
- [ ] O estado Confirmada/Inferida é visível no painel.
- [ ] HTML autônomo e ativos separados permanecem idênticos.

### Limites

Os casos acima descrevem o comportamento a validar. A implementação e sua consistência estática serão verificadas por inspeção de código e readback. Não declarar teste dinâmico, leitor de tela ou Android físico sem execução real.


## Tentativa de execução dinâmica da navegação contextual — 26/11/2026

**Estado:** BLOCKED — nenhum caso dinâmico novo foi marcado como PASS.

**Escopo tentado:** abrir relações no painel; navegar entre Global, Projeto e Módulo; confirmar limpeza de filtros; percorrer Anterior/Próximo; verificar rótulos Confirmada/Inferida; inspecionar teclado, foco e responsividade.

**Ambiente:** Chromium e Playwright estão instalados no executor isolado, mas esse executor não consegue resolver/acessar GitHub pela rede. O navegador conectado também não está disponível nesta sessão porque não há contexto de navegador de origem conectado. Os arquivos foram lidos pelo conector GitHub, mas não foi possível transferi-los para o executor de navegador sem uma via de acesso autorizada.

**Lacuna de cobertura identificada por inspeção do fixture:** todas as relações atualmente declaradas no array local usam `status: "confirmed"`. Portanto, não há fixture `inferred` para exercitar dinamicamente o rótulo e a apresentação “Inferida”. Não criar uma relação inferida artificial sem base documental; preparar fixture explicitamente demonstrativa somente se houver fundamento e identificação clara.

**Resultado:** testes dinâmicos de navegação contextual permanecem PENDENTES/BLOCKED. As verificações estáticas anteriores (14 PASS, 0 FAIL) permanecem válidas apenas como inspeção estática e não foram convertidas em testes dinâmicos.

**Próximo passo:** disponibilizar os arquivos da branch ao executor Chromium/Playwright por um caminho de teste autorizado, sem publicação/hosting externo; então executar os casos definidos acima e registrar evidências por caso. Manter N3 NÃO PROMOVIDO.

**Limites preservados:** nenhum merge, deploy, publicação, integração, gasto, upgrade ou alteração no aplicativo principal Base44.


## Executor automatizado preparado — 26/11/2026

Foi adicionado o runner Playwright `spike/n3/run-context-navigation-tests.mjs`, com oito casos dinâmicos previstos:

1. Abrir relação para capacidade transversal.
2. Transição Global → Projeto.
3. Limpeza de filtros incompatíveis.
4. Histórico voltar/avançar.
5. Contexto Módulo e retorno ao Global.
6. Apresentação honesta dos estados disponíveis (fixture atual somente Confirmada).
7. Foco e ativação por teclado.
8. Viewport móvel, sem overflow horizontal global e com rolagem interna do mapa.

**Execução prevista:** em ambiente que já possua Playwright instalado, na raiz do repositório:

```bash
node spike/n3/run-context-navigation-tests.mjs
```

Ou informar o caminho do HTML autônomo como primeiro argumento.

**Estado:** runner criado e commitado; ainda NÃO EXECUTADO. A criação do executor não equivale a teste dinâmico. A ausência de fixture Inferida permanece registrada e o runner verifica que não se apresente uma relação inferida inexistente.

**Limite:** não instalar dependências, iniciar Actions, consumir minutos de CI ou publicar o HTML para obter ambiente de execução sem confirmação explícita de que não haverá custo. N3 permanece NÃO PROMOVIDO.


## Teste dinâmico exploratório — 26/11/2026

**Ambiente:** Python Playwright 1.57.0; Chromium 144.0.7559.96 (Debian GNU/Linux 13); viewport desktop 1440×1000 e móvel 390×844.

**Resultado da sessão:** 8 PASS / 0 FAIL / 0 erros de página.

- NAV-DYN-001 — abrir relação para capacidade transversal: PASS.
- NAV-DYN-002 — transição Global → Projeto: PASS.
- NAV-DYN-003 — limpeza de filtros incompatíveis: PASS.
- NAV-DYN-004 — histórico voltar/avançar: PASS.
- NAV-DYN-005 — contexto Módulo e retorno ao Global: PASS.
- NAV-DYN-006 — estados apresentados coerentes com fixture (somente Confirmada; nenhuma Inferida inventada): PASS.
- NAV-DYN-007 — foco e ativação por teclado: PASS.
- NAV-DYN-008 — viewport móvel, ausência de overflow global e rolagem interna: PASS.

**Limite de evidência importante:** a sessão foi executada por `page.set_content` sobre uma cópia local reconstruída a partir do conteúdo HTML retornado pela leitura GitHub, porque a navegação `file://` é bloqueada pelo ambiente. O arquivo local não passou na comparação SHA-1 de blob contra o HTML canônico da branch (blob remoto conhecido: `397944a3f680c3205d84408d9792831174c4f412`; cópia local: `742b53e282d2d9665c6d7ca023b5ae109882d94f`). Portanto, os oito PASS são evidência dinâmica exploratória do comportamento reproduzido, **não** certificação do byte exato do artefato da branch.

Foi adicionado também o runner Python `spike/n3/run-context-navigation-tests.py` para permitir repetição em ambiente com Playwright Python e Chromium. O runner versionado ainda não foi executado como arquivo independente nesta sessão. O runner Node anterior também permanece não executado.

**Próxima validação necessária:** executar o runner Python sobre o HTML exato recuperado da branch e conferir seu SHA-1 de blob antes da execução. Manter os resultados exploratórios separados dos resultados do artefato canônico.

**Estado de maturidade:** não promover N3. Sem fixture Inferida com proveniência; sem teste em Android físico, Safari/iOS, leitor de tela, integração, backend ou Source Systems.


## Reexecução ampliada — 26/11/2026

**Ambiente:** Python Playwright disponível no executor local; Chromium do sistema; HTML autônomo montado com `page.set_content`. Viewports testados: 320, 360, 390, 600, 768, 1024 e 1440 px.

**Resultado acumulado desta rodada ampliada:** 14 PASS / 0 FAIL / 0 erros de página / 0 requisições externas.

Além dos oito cenários NAV-DYN-001–008 já registrados, foram exercitados:
- NAV-EXT-001 — ativação de nó pela barra de espaço: PASS.
- NAV-EXT-002 — limpar seleção e atualizar `aria-pressed`: PASS.
- NAV-EXT-003 — botão “Voltar ao Global”: PASS.
- NAV-EXT-004 — redefinir filtros e contexto: PASS.
- NAV-EXT-005 — sete larguras de viewport sem overflow horizontal global: PASS.
- NAV-EXT-006 — nenhuma requisição externa: PASS.

**Identidade do artefato:** o HTML montado a partir do arquivo disponibilizado no ambiente continua com Git blob SHA-1 `742b53e282d2d9665c6d7ca023b5ae109882d94f`, diferente do blob canônico atual na branch `397944a3f680c3205d84408d9792831174c4f412`. Portanto, os 14 PASS representam teste dinâmico repetido e ampliado da cópia local do protótipo; não certificam o byte exato do HTML remoto da branch.

O runner Python versionado foi ampliado de oito para 14 casos e inclui captura de requisições externas. Seu código foi atualizado, mas ainda não foi executado como arquivo independente a partir do repositório. É necessária a repetição com o artefato byte a byte idêntico ao blob remoto para fechar essa lacuna.

**Próximos passos técnicos sem nova aprovação dentro do escopo já aprovado:** resolver a transferência íntegra do blob da branch para o executor; executar o runner versionado sobre esse arquivo e conferir o Git blob SHA-1 antes/depois; depois, realizar testes de compatibilidade em Android físico e tecnologias assistivas, se houver ambiente acessível sem custos. Não criar fixtures Inferidas sem fonte documental.

**Estado:** runner ampliado IMPLEMENTADO; 14 testes na cópia local TESTED; código e plano aguardam readback final; N3 continua NÃO PROMOVIDO. Sem Actions/CI, instalações adicionais, custos, merge, deploy ou alterações no Base44 principal.


## Execução canônica do runner versionado — 26/11/2026

**Resultado:** 14 PASS / 0 FAIL / 0 erros de página / 0 requisições externas.

**Identidade do HTML:** o arquivo de entrada foi recuperado pelo blob SHA `397944a3f680c3205d84408d9792831174c4f412`. O conteúdo foi gravado no executor e o Git blob SHA-1 foi recalculado localmente a partir dos bytes UTF-8; resultado idêntico: `397944a3f680c3205d84408d9792831174c4f412`. Assim, esta rodada elimina a divergência de identidade da rodada exploratória anterior.

**Runner efetivamente executado:** `spike/n3/run-context-navigation-tests.py`, blob SHA `6775ed0142e2cdb97d49c3b11efc0741917fbd4f`, recuperado da branch e executado como arquivo Python independente contra o HTML canônico verificado. Código de saída 0.

**Ambiente:** Python 3.13.5; Playwright Python 1.57.0; Chromium 144.0.7559.96; Debian GNU/Linux 13; viewport inicial 1440×1000. Testes de responsividade em 320, 360, 390, 600, 768, 1024 e 1440 px.

**Cobertura:** NAV-DYN-001 a NAV-DYN-008 e NAV-EXT-001 a NAV-EXT-006. Inclui navegação por relações, transições Global/Projeto/Módulo, filtros, histórico, M01 e papel do AIO Hub, estados das relações, foco/teclado, mapa móvel, aria-pressed, retorno ao Global, redefinição de filtros, sete larguras e ausência de requisições externas.

**Resultado por categoria:** todas as 14 verificações PASS; nenhum erro de página; nenhuma requisição externa observada.

**Limites que permanecem:** validação em Chromium desktop/headless; não substitui teste em Android físico, Safari/iOS, leitor de tela ou auditoria WCAG completa. A fixture atual só contém relações Confirmadas; não se criou relação Inferida sem proveniência. Protótipo continua local, sem backend, autenticação, persistência, Source Systems, integração ou sincronização.

**Estados:** IMPLEMENTED — runner de 14 casos já versionado; TESTED — runner versionado executado contra HTML com SHA exato; VERIFIED — SHA recalculado e resultado/arquivos lidos; SYNCED — não declarado. N3 NÃO PROMOVIDO.


## Ajuste de acessibilidade e reexecução — 26/11/2026

A inspeção da árvore de acessibilidade do Chromium identificou que os nomes acessíveis dos botões de relação apresentavam o estado técnico em inglês (`confirmed`) e não incluíam explicitamente o tipo de vínculo. Foi corrigido em ambos os artefatos de execução (`knowledge-map.js` e `knowledge-map-android.html`): os rótulos agora anunciam o destino, o vínculo e a classificação em português — “vínculo [descrição]; classificação confirmada/inferida”.

**Teste adicional:** NAV-A11Y-001 — verifica que o nome acessível contém “vínculo” e “classificação confirmada”, e não contém o literal técnico “confirmed”.

**Reexecução do runner versionado:** 15 PASS / 0 FAIL / 0 erros de página / 0 requisições externas; código de saída 0. O runner foi atualizado para 15 casos e executado contra o HTML revisado com identidade verificada.

**Identidade do HTML revisado:** Git blob SHA-1 local recalculado `88dba4b456fd650abf79932aa0a69210634a0e43`, idêntico ao blob recuperado da branch. **Runner revisado:** blob SHA `f7fc7e04866b4b3a02b714344d175cd48e9ee969`. **JS revisado:** blob SHA `fadb8824a60555c4781d898331f36761bac3322f`.

**Estados:** IMPLEMENTED — rótulos acessíveis localizados e runner ampliado; TESTED — 15 casos no HTML canônico revisado; VERIFIED — hashes locais e readback GitHub a confirmar nesta atualização; SYNCED — não declarado. N3 NÃO PROMOVIDO.

**Limitações:** ainda sem Android físico, Safari/iOS, leitor de tela real ou auditoria WCAG completa. A inspeção da árvore de acessibilidade foi realizada no Chromium, não em tecnologia assistiva. Sem backend, autenticação, persistência, Source Systems, integração ou sincronização.


## Correção de histórico de seleção e regressão — 26/11/2026

A revisão funcional encontrou um defeito: ao restaurar do histórico um estado em que a seleção havia sido limpa, `render()` selecionava automaticamente a primeira entidade visível. A condição foi corrigida para preservar `selected === null` e somente substituir uma seleção não nula quando ela deixa de pertencer ao contexto visível.

**Arquivos atualizados:** `knowledge-map.js` (blob SHA `c25da43bde3d2494da232185e69d8d22028dbe34`) e `knowledge-map-android.html` (blob SHA `937ef659d81cad0288a58dd0db5b57b3f8429bd0`). O runner foi ampliado para 17 casos (blob SHA `971bd45fe891a799bdad1cb04781125c19658a34`).

**Novos casos:**
- NAV-HIST-001 — limpar seleção, voltar e avançar no histórico; o estado sem seleção deve ser preservado.
- NAV-HIST-002 — selecionar novamente uma entidade após a limpeza.

**Resultado da regressão:** 17 PASS / 0 FAIL / 0 erros de página / 0 requisições externas; código de saída 0. Runner versionado executado contra o HTML revisado; Git blob SHA-1 local recalculado `937ef659d81cad0288a58dd0db5b57b3f8429bd0`, idêntico ao blob do GitHub.

**Estados:** IMPLEMENTED — correção do histórico e dois novos testes; TESTED — 17 casos no HTML canônico; VERIFIED — SHA local conferido e readback GitHub a confirmar nesta atualização; SYNCED — não declarado. N3 NÃO PROMOVIDO.

**Limites:** ainda sem Android físico, Safari/iOS, leitor de tela real ou auditoria WCAG completa. Protótipo sem backend, autenticação, persistência, Source Systems, integração ou sincronização.


## Auditoria de acessibilidade e regressão ampliada — 26/11/2026

Foram acrescentados dois testes automatizados ao runner:
- NAV-A11Y-002 — árvore de acessibilidade expõe rótulos de contexto, tipo, busca, histórico e nós; link de salto e botões de relação exibem foco visível de 2 px.
- NAV-A11Y-003 — controles visíveis e nós interativos têm dimensões mínimas de 44 px.

**Resultado da execução do runner versionado:** 19 PASS / 0 FAIL / 0 erros de página / 0 requisições externas; código de saída 0. O caso NAV-A11Y-002 foi isolado em uma página limpa para testar corretamente o primeiro foco de teclado, sem herdar o foco deixado por cenários anteriores.

**Runner atualizado:** `spike/n3/run-context-navigation-tests.py`, blob SHA `849be7edebcedefcc12d0024bfdc1d45dc15b851`. HTML sob teste permaneceu no blob SHA `937ef659d81cad0288a58dd0db5b57b3f8429bd0`; JS em `c25da43bde3d2494da232185e69d8d22028dbe34`.

**Achados:** foco visível verificado em link de salto e botão de relação; árvore de acessibilidade do Chromium expõe os controles/nós esperados; alvos interativos visíveis acima do mínimo de 44 px. Isto não equivale a auditoria WCAG completa nem a teste com leitor de tela.

**Estados:** IMPLEMENTED — suíte ampliada para 19 casos; TESTED — 19 PASS no HTML canônico; VERIFIED — runner/HTML/JS recuperados e hashes conferidos; SYNCED — não declarado. N3 NÃO PROMOVIDO.

**Limites:** sem Android físico, Safari/iOS, leitor de tela real ou axe/pa11y (não instalados; nenhuma instalação adicional foi feita). Sem backend, autenticação, persistência, Source Systems, integração ou sincronização.


## Validação da versão modular HTML/CSS/JS — 26/11/2026

A versão separada foi alinhada com a versão autônoma: o histórico agora usa uma região `nav` nomeada, mantendo os mesmos controles e a mesma função de navegação.

**Caso adicionado:** NAV-BUILD-001 — recupera os três arquivos separados da branch, confirma o landmark de navegação, monta HTML+CSS+JS localmente, abre o mapa, confirma as seis entidades iniciais e aciona uma relação contextual.

**Resultado do runner versionado:** 20 PASS / 0 FAIL / 0 erros de página / 0 requisições externas; código de saída 0. O runner executou tanto a versão autônoma quanto a montagem modular com os ativos recuperados.

**Identidade dos ativos modulares conferida localmente:**
- `knowledge-map.html`: `f00e18a3cc96e3e093886856da95e88bce9d28a2`
- `knowledge-map.css`: `76950fc6c6c7410125c39d2d9f415d115313b898`
- `knowledge-map.js`: `c25da43bde3d2494da232185e69d8d22028dbe34`
- HTML autônomo de referência: `937ef659d81cad0288a58dd0db5b57b3f8429bd0`
- Runner atualizado: `8f603ab8d7acca87c367689b549b6f46b5b30f10`

Os Git blob SHA-1 dos três ativos modulares foram recalculados localmente e coincidiram com os blobs retornados pelo GitHub.

**Estados:** IMPLEMENTED — landmark semântico alinhado e teste modular adicionado; TESTED — 20 PASS no pacote autônomo e montagem modular; VERIFIED — identidade dos quatro ativos conferida e readback GitHub/Notion a confirmar nesta atualização; SYNCED — não declarado. N3 NÃO PROMOVIDO.

**Limites:** montagem local via `page.set_content`; não comprova hospedagem, caminhos relativos em produção ou execução em servidor real. Ainda sem Android físico, Safari/iOS, leitor de tela real ou auditoria WCAG completa. Sem backend, autenticação, persistência, Source Systems, integração ou sincronização.

## Suporte a alto contraste e cores forçadas — 26/11/2026

A folha de estilos recebeu regras para `prefers-contrast: more` e `forced-colors: active`. O objetivo é reforçar bordas, legibilidade, foco e distinção dos elementos quando o sistema operacional/navegador solicita contraste ampliado ou substituição de cores.

**Verificações isoladas realizadas:** Chromium headless com emulação de `forced_colors='active'` aplicou as cores de sistema aos controles e aos elementos SVG; emulação de `contrast='more'` aplicou borda de 2 px ao controle de verificação. Não foram observados erros na página mínima de teste.

**Limite de evidência:** as verificações foram realizadas em fixture HTML mínima com as novas regras CSS, não no protótipo completo. Não equivalem a teste em Windows High Contrast Mode, Android, tecnologia assistiva, leitor de tela ou auditoria WCAG. Não declarar conformidade WCAG.

**CSS:** `spike/n3/knowledge-map.css`, blob SHA `a28349fc504fa8aa7386a89884eff5416591b1bd`; commit `2457ad78ecb5f5ed51c3baa131ef1b04a3499f77`. Readback GitHub confirmou o blob e a presença das duas media queries.

**Estados:** IMPLEMENTED — regras CSS de contraste; TESTED — emulação isolada das duas media features; VERIFIED — readback GitHub do CSS; SYNCED — não declarado. N3 NÃO PROMOVIDO.

**Próximo passo:** integrar as regras ao protótipo completo no executor Chromium e validar visualmente/funcionalmente em forced-colors e prefers-contrast, caso o ambiente permita sem custo. Manter testes físicos e tecnologia assistiva como limitações explícitas.

## Revisão integrada de consistência dos ativos — 26/11/2026

**Escopo:** inspeção cruzada, somente leitura, dos ativos modulares recuperados diretamente da branch atual.

**Blobs verificados por fetch:**
- HTML `knowledge-map.html`: `f00e18a3cc96e3e093886856da95e88bce9d28a2`
- JavaScript `knowledge-map.js`: `c25da43bde3d2494da232185e69d8d22028dbe34`
- CSS `knowledge-map.css`: `a28349fc504fa8aa7386a89884eff5416591b1bd`
- Runner Python: `8f603ab8d7acca87c367689b549b6f46b5b30f10`

**Verificações estáticas cruzadas:**
- HTML referencia os arquivos CSS e JavaScript separados: PASS.
- Todos os IDs usados por `getElementById` no JS existem no HTML: PASS.
- IDs duplicados no HTML: nenhum.
- CSS contém regras de `forced-colors`, `prefers-contrast`, `prefers-reduced-motion` e layout móvel do mapa: PASS.
- Runner versionado contém 20 identificadores de casos distintos (NAV-DYN-001–008, NAV-EXT-001–006 e NAV-A11Y/HIST/BUILD adicionais): PASS.

**Limite desta rodada:** tentativa de transferência direta dos ativos para executor local falhou por indisponibilidade de resolução DNS para `raw.githubusercontent.com`. O navegador conectado também não está disponível nesta sessão. Portanto, esta rodada é inspeção estática cruzada dos conteúdos obtidos pelo GitHub MCP; não é execução do runner, não é teste dinâmico integrado e não substitui a rodada anterior de 20 PASS relatada no registro histórico.

**Estados:** IMPLEMENTED — suporte CSS de contraste já incorporado; TESTED — verificações estáticas cruzadas PASS; VERIFIED — blob SHAs obtidos diretamente da branch e consistência entre HTML/JS/CSS conferida; SYNCED — não declarado. N3 NÃO PROMOVIDO.

**Próxima ação:** quando um executor com acesso aos arquivos exatos estiver disponível, executar o runner versionado e os testes integrados de contraste sobre o protótipo completo. Não usar CI paga, serviço externo, upgrade ou publicar o protótipo para contornar o bloqueio.


## Testes integrados de contraste — 26/11/2026

O runner Playwright foi ampliado de 20 para 22 casos, adicionando:

- **NAV-ACCESS-001 — forced-colors:** abre o protótipo completo, emula `forced_colors="active"` e verifica a ativação da media query, cores de fundo/texto, preenchimento/contorno dos nós SVG e borda dos controles de relação.
- **NAV-ACCESS-002 — prefers-contrast:** abre o protótipo completo, emula `contrast="more"` e verifica a ativação da media query, borda de 2 px nos controles de relação e reforço do contorno dos nós.

**Runner atualizado:** `spike/n3/run-context-navigation-tests.py`; blob SHA `f6dd6ca9d702e98a19fcec70c9ca06286bec6438`; commit `804a0d768d83c7a5e1c548adf724a35e6136a893`.

**Estado desta atualização:** IMPLEMENTED — dois casos de regressão adicionados ao runner versionado. TESTED — PENDENTE; não declarar PASS antes de executar os 22 casos sobre os ativos exatos. VERIFIED — pendente de readback dos dois arquivos. SYNCED — não declarado. N3 permanece NÃO PROMOVIDO.

**Bloqueio de execução:** os impedimentos anteriores de DNS no executor local e ausência de contexto de navegador conectado permanecem. Não usar CI paga, hospedagem pública, serviço pago, upgrade ou integração para contornar o bloqueio.

**Próximo passo:** recuperar os ativos da branch em executor Chromium/Playwright autorizado, executar o runner completo e registrar o resultado real por caso. Se a emulação não for suportada pela versão instalada do Playwright/Chromium, registrar BLOCKED/UNSUPPORTED, sem converter em PASS.


## Correção de sincronização do HTML autônomo — 26/11/2026

Durante a revisão estática do runner foi identificado que o arquivo usado por padrão na execução (`knowledge-map-android.html`) ainda não continha as duas media queries de contraste existentes no CSS separado. Assim, os novos testes NAV-ACCESS-001/002 seriam executados sobre uma versão autônoma desatualizada e poderiam falhar por divergência de ativos, não pelo comportamento do CSS atual.

**Correção:** as regras completas `@media (prefers-contrast: more)` e `@media (forced-colors: active)` foram incorporadas ao bloco `<style>` do HTML autônomo, sem alterar o JavaScript.

**Evidências após readback:**
- HTML autônomo: commit `9ccc80a6b7d29f48f30c8996d2ba4ab68c5b3164`; blob SHA `f3c6eddf8533b1521bebc8178f5859bb15699502`.
- CSS separado: blob SHA `a28349fc504fa8aa7386a89884eff5416591b1bd`.
- JavaScript separado: blob SHA `c25da43bde3d2494da232185e69d8d22028dbe34`.
- Verificação estática confirmou que o HTML autônomo contém ambas as media queries, que o sufixo de regras de contraste corresponde exatamente ao CSS separado e que o JavaScript incorporado contém o código atual do arquivo separado.
- Runner permanece com 22 casos, incluindo NAV-ACCESS-001/002.

**Estados:** IMPLEMENTED — sincronização CSS corrigida; VERIFIED — readback e comparação de conteúdo confirmados; TESTED — execução dinâmica dos 22 casos ainda PENDENTE; SYNCED — não declarado. N3 NÃO PROMOVIDO.

**Nota de qualidade:** a discrepância foi descoberta antes da execução integrada, evitando atribuir um eventual resultado negativo ao comportamento do protótipo sem antes alinhar os artefatos.


## Verificação do ambiente local de emulação — 26/11/2026

Foi confirmado neste executor que `/usr/bin/chromium` e Playwright para Python estão instalados. Uma fixture HTML mínima foi executada localmente para validar suporte da API de emulação:

- `forced_colors="active"`: media query ativa; cores computadas de sistema aplicadas (fundo branco e borda preta no controle de teste).
- `contrast="more"`: media query ativa; largura de borda de 2 px no controle de teste.

**Interpretação:** TESTED — PASS apenas para a fixture mínima e suporte da API de emulação neste Chromium. Isto não é execução do protótipo Visual Atlas nem dos 22 casos do runner.

**Bloqueio refinado:** o navegador e Playwright locais estão disponíveis, mas o executor não resolve `github.com`/hosts de conteúdo GitHub; portanto, os arquivos privados exatos da branch ainda não podem ser transferidos para esse ambiente. O navegador conectado também permanece indisponível sem contexto de origem. Não contornar com CI paga, sandbox/serviço externo, publicação, upgrade ou integração não autorizada.

**Próxima ação:** obter uma via autorizada e sem custo adicional para disponibilizar localmente os quatro artefatos exatos (HTML autônomo, HTML separado, CSS, JS e runner), então executar os 22 casos. Até lá, manter TESTED do protótipo como PENDENTE.


## Verificação de alvos interativos em viewports móveis — 2026-11-26

A revisão do runner identificou que NAV-A11Y-003 verificava alvos mínimos de 44 px somente no viewport desktop em que a página estava ao fim dos testes. Para evitar extrapolar essa evidência para dispositivos móveis, foi acrescentado:

- **NAV-ACCESS-003:** mede botões, seletores, campos visíveis e nós interativos nos viewports de 320, 360, 390 e 600 px; qualquer alvo abaixo de 44 × 44 px reprova o caso. O viewport é restaurado para 1440 px ao final.

**Runner:** atualizado na branch isolada; agora contém 23 casos. A alteração está IMPLEMENTED, mas o novo caso e os demais 22 casos permanecem aguardando execução dinâmica sobre os ativos exatos.

**Limite:** medições em viewports simulados de Chromium não substituem teste em Android físico, Safari/iOS ou tecnologia assistiva. Não declarar PASS antes da execução.

**Estados:** IMPLEMENTED — caso NAV-ACCESS-003 adicionado; TESTED — PENDENTE; VERIFIED — readback dos novos arquivos pendente; SYNCED — não declarado. N3 NÃO PROMOVIDO.


## Reconciliação da suíte Node V3 com a suíte Python completa — 26/11/2026

Esta nota preserva os registros históricos anteriores e esclarece o escopo dos executores atualmente versionados.

### Matriz de cobertura reconciliada

| Executor | Casos cobertos | Resultado comprovado nesta rodada |
|---|---|---|
| Node/Playwright — run-context-navigation-tests.mjs | NAV-DYN-001 a NAV-DYN-008 (8 casos) | 8 PASS / 0 FAIL, executados pelo CEO no Chromium local em worktree isolado V3, commit 38fcd6f0f77f375b277da7102c01124090603523. |
| Python/Playwright — run-context-navigation-tests.py | 23 casos: NAV-DYN-001–008, NAV-EXT-001–006, NAV-A11Y-001–003, NAV-HIST-001–002, NAV-BUILD-001 e NAV-ACCESS-001–003 | PENDENTE de execução integral nesta rodada. |

Os oito casos Node correspondem ao primeiro grupo NAV-DYN da suíte Python. Eles não cobrem os 15 casos adicionais dos grupos NAV-EXT, NAV-A11Y, NAV-HIST, NAV-BUILD e NAV-ACCESS. Portanto, o resultado V3 não pode ser apresentado como 23 PASS nem como aprovação integral do plano N3.

### Fonte canônica e evidência

- Runner Python de 23 casos: spike/n3/run-context-navigation-tests.py, blob SHA cba8d15a0ac65edfdba514cc9c01ab2ac53f6ff7.
- Runner Node de 8 casos, com seletor .relation-link corrigido: spike/n3/run-context-navigation-tests.mjs, blob SHA 5a7e91add957e09a0a03f02806a6e6d0ce524d6a.
- Plano reconciliado: spike/n3/TEST-PLAN.md.
- Executor preparado para a suíte completa: spike/n3/EXECUTAR-SUITE-N3-23-CASOS-V4.cmd, criado no commit 338d0f944021c8e5dcdcb9aacf6d385163ab85df.

### Próxima validação

A V4 cria worktree separado, preserva as pastas V1–V3 e o repositório original, instala Playwright Python somente em .python-packages dentro da pasta isolada e executa o runner Python versionado contra o HTML autônomo, usando o Chromium local informado por CHROMIUM_PATH. Não baixa browser nem usa CI, serviço pago, deploy ou publicação. Se o Python 3 não estiver disponível pelo launcher py, o script interrompe sem instalar Python globalmente.

### Estados

- APPROVED: execução local e isolada de testes N3 dentro do escopo já autorizado.
- IMPLEMENTED: executor V4 criado; esta matriz de cobertura adicionada ao plano.
- TESTED: suíte Node de 8 casos — 8 PASS / 0 FAIL; suíte Python de 23 casos — ainda PENDENTE.
- VERIFIED: readback GitHub dos runners e do plano necessário para esta reconciliação; readback da nova versão V4 pendente.
- SYNCED: não declarado.
- N3: NÃO PROMOVIDO.

Os 15 casos adicionais não serão considerados aprovados por equivalência presumida. O resultado completo só será registrado após execução real e inspeção do resumo, erros de página e requisições externas.


## Correção dos alvos de toque dos links de navegação — 26/11/2026

A revisão estática identificou uma lacuna na cobertura de NAV-A11Y-003/NAV-ACCESS-003: os seletores mediam botões, campos, seletores e nós SVG, mas não os links HTML. O protótipo possui dois links de navegação — “Pular para o conteúdo” e “Voltar aos dez materiais” — cujo CSS anterior não garantia altura mínima de 44 px.

**Correção implementada na branch isolada:**
- `.skip-link` agora usa `inline-flex`, alinhamento central e `min-height: 44px`, inclusive quando recebe foco.
- `.back-link` agora usa `inline-flex`, alinhamento central e `min-height: 44px`.
- HTML autônomo atualizado com as mesmas regras do CSS separado.
- NAV-A11Y-003 e NAV-ACCESS-003 agora incluem `a:visible` na medição de alvos, abrangendo os links de salto e retorno.
- O total da suíte permanece em 23 casos; nenhum teste foi removido.

**Limite:** alteração IMPLEMENTED no repositório; os testes dinâmicos continuam pendentes até execução do runner sobre os ativos exatos. A inspeção estática desta correção não equivale a teste de browser.

**Estados:** APPROVED — dentro do escopo de revisão/correção da branch isolada; IMPLEMENTED — CSS, HTML autônomo e runner atualizados; TESTED — PENDENTE de execução dinâmica; VERIFIED — readback dos três ativos e comparação HTML/CSS/runner pendentes nesta atualização; SYNCED — não declarado. N3 NÃO PROMOVIDO.

## Reexecução final da suíte completa N3 — 26/11/2026

**Fonte do resultado:** confirmação do CEO após execução local do executor de recuperação na worktree V5. O runner corrigido foi aplicado à V5; o backup do arquivo anterior foi preservado ao lado do runner.

**Correção coberta nesta execução:** NAV-ACCESS-002 agora interpreta a largura de borda SVG removendo a unidade CSS antes da conversão numérica (`Number.parseFloat`), evitando o erro anterior ao tentar converter diretamente o texto `3px` para `float`.

### Resultado por caso

| ID | Resultado |
|---|---|
| NAV-DYN-001 | PASS |
| NAV-DYN-002 | PASS |
| NAV-DYN-003 | PASS |
| NAV-DYN-004 | PASS |
| NAV-DYN-005 | PASS |
| NAV-DYN-006 | PASS |
| NAV-DYN-007 | PASS |
| NAV-DYN-008 | PASS |
| NAV-EXT-001 | PASS |
| NAV-EXT-002 | PASS |
| NAV-EXT-003 | PASS |
| NAV-EXT-004 | PASS |
| NAV-EXT-005 | PASS |
| NAV-EXT-006 | PASS |
| NAV-A11Y-001 | PASS |
| NAV-A11Y-002 | PASS |
| NAV-A11Y-003 | PASS |
| NAV-HIST-001 | PASS |
| NAV-HIST-002 | PASS |
| NAV-BUILD-001 | PASS |
| NAV-ACCESS-001 | PASS |
| NAV-ACCESS-002 | PASS |
| NAV-ACCESS-003 | PASS |

**Resultado consolidado reportado:** 23 PASS / 0 FAIL / 0 erros de página / 0 requisições externas. A suíte terminou com sucesso.

### Estados e limitações de evidência

- **IMPLEMENTED:** correção do runner versionada na branch N3; commit `75ddb409d7dfb9561192c538a07238a82930fd67`; blob SHA do runner `34c3b7f061ede8a12d98173e23234c83f7eadafd`.
- **TESTED:** execução local completa reportada pelo CEO: 23/23 PASS, sem falhas, erros de página ou requisições externas.
- **VERIFIED:** o readback GitHub confirmou a versão corrigida do runner; aplicação na worktree V5 e preservação do backup foram reportadas pelo CEO. Não houve inspeção independente do filesystem local nesta atualização.
- **SYNCED:** não declarado.
- **N3:** o gate da suíte automatizada de 23 casos está aprovado. Isso não equivale a promoção institucional automática de N3, merge, publicação ou deploy.

**Limites preservados:** Chromium/Playwright local e viewports simulados; não substitui teste em Android físico, Safari/iOS, leitor de tela real ou auditoria WCAG completa. O protótipo continua sem backend, autenticação efetiva, persistência, Source Systems, integração ou sincronização.

### Retificação de estado

Esta seção supersede as notas anteriores deste plano que marcavam a execução dos 23 casos como PENDENTE ou NAV-ACCESS-002 como FAIL. Os registros anteriores permanecem no histórico como diagnóstico da primeira execução e correção subsequente.

**Próximo passo técnico:** consolidar a matriz de evidências e reconciliar os demais critérios de maturidade/promoção N3. Não realizar merge, promoção, publicação ou deploy sem a decisão institucional correspondente do CEO.

## Matriz de reconciliação dos critérios de evolução N3 — 26/11/2026

**Referência normativa:** AIO-DO-VISUAL-ATLAS-EVOLUTION-001, seção 5 (N3 — Atlas Inteligente) e seção 6 (regras de qualidade). Esta matriz avalia o N3 próprio do produto Visual Atlas; não altera a escala institucional de maturidade do AIO Digital Office.

| Critério N3 | Evidência observada | Estado reconciliado | Lacuna / limite |
|---|---|---|---|
| Mapa de conhecimento com entidades e relações | Protótipo contém 6 entidades-base e catálogo dos 14 módulos; entidades têm ID, tipo, escopo, descrição, estado, fonte e limite interpretativo. Relações possuem origem, destino, rótulo, classificação e fonte. | IMPLEMENTED no protótipo; TESTED no escopo automatizado | Dados e relações são fixtures estáticas. Não há ingestão nem atualização dinâmica de fontes. A completude uniforme de evidência, data e versão por entidade/relação não foi demonstrada. |
| Navegação contextual | Contextos Global, Projeto e Módulo; filtro, busca, seleção, navegação por relações, retorno ao Global e histórico de sessão. | IMPLEMENTED e TESTED no protótipo | Histórico é apenas da sessão e não persiste após fechar a página. Não há autorização real por identidade, escritório, projeto ou recurso. |
| Separação entre confirmado e inferido | Modelo de relação contém status; interface distingue “Confirmada” e “Inferida” e possui estilos/legenda para ambas. | PARCIALMENTE IMPLEMENTED; cobertura parcial | As relações atuais da fixture estão classificadas como confirmadas. O runner verifica esse estado no contexto Projeto, mas não exercita uma relação inferida real. A semântica de inferência ainda não foi demonstrada ponta a ponta. |
| Proveniência e limites de interpretação | Painel apresenta fonte e limite por entidade; relações carregam referência de fonte; aviso declara protótipo local sem conexões. | PARCIALMENTE IMPLEMENTED e TESTED no escopo estático | Fontes são rótulos textuais estáticos, não consultas nem links verificáveis para cada evidência. Frescor, validade, versão, fontes consultadas/não consultadas e autorização da fonte não são resolvidos dinamicamente. |
| Qualidade de interação, responsividade e acessibilidade automatizada | 23 casos cobrem navegação, histórico, sete larguras, teclado, árvore acessível do navegador, foco, alvos de 44 px, forced-colors, prefers-contrast e build HTML/CSS/JS separado. | TESTED: 23/23 PASS reportados | Emulação Chromium/Playwright não substitui Android físico, Safari/iOS, leitor de tela real, testes com usuários nem auditoria WCAG completa. |
| Isolamento local e ausência de chamadas externas | NAV-EXT-006 e execução final reportam zero requisições externas; HTML identifica explicitamente o protótipo como local/sem conexões. | TESTED no cenário local | Não demonstra segurança de conectores, backend, autenticação, persistência ou Source Systems; esses componentes não existem neste protótipo. |

### Fronteira de escopo entre níveis

- **N3:** escopo próprio é mapa de conhecimento + navegação contextual + relações classificadas e contextualizadas. A suíte automatizada aprovada valida interações locais específicas, não a completude de todas as regras de qualidade da evolução.
- **N4:** Evidence Explorer, rastreabilidade sustentada por fontes/versões/validade e Dependency Intelligence. Não declarar implementado ou testado por esta suíte.
- **N5:** integração governada e leitura autorizada de Source Systems, análise de impacto e atualização conforme contratos/políticas. Não implementado nem autorizado por este registro.
- Backend, autenticação efetiva, persistência e integrações permanecem não implementados no protótipo. Não os apresentar como entregas concluídas; também não confundir a ausência desses componentes de níveis posteriores com falha dos 23 testes locais.

### Conclusão técnica e recomendação

1. **Gate automatizado:** APROVADO — 23/23 PASS, 0 FAIL, 0 erros de página e 0 requisições externas, conforme resultado local reportado pelo CEO.
2. **Protótipo N3:** demonstrador local IMPLEMENTED; suíte automatizada TESTED; documentação do resultado VERIFIED por readback GitHub/Notion.
3. **Critérios funcionais N3 completos:** PARCIALMENTE EVIDENCIADOS. A navegação contextual está demonstrada; o mapa usa fixtures estáticas; a classificação de relações inferidas e a proveniência completa ainda não foram exercitadas de ponta a ponta.
4. **Recomendação técnica:** manter o estado como **“N3 — spike/demonstrador validado; promoção institucional pendente”**. Não recomendar promoção integral com base somente na suíte 23/23. A próxima validação técnica deve fechar a cobertura de relações inferidas e a rastreabilidade/proveniência das entidades e relações no escopo N3, sem conectar Source Systems nem introduzir backend.
5. **Decisão reservada ao CEO:** promoção institucional, mudança de baseline, merge, publicação e deploy. Nenhuma dessas ações foi executada ou presumida.

### Estados

- **APPROVED:** direção N3 e limites de evolução, conforme AIO-DO-VISUAL-ATLAS-EVOLUTION-001.
- **IMPLEMENTED:** demonstrador local e runner versionado na branch isolada.
- **TESTED:** suíte automatizada 23/23 reportada pelo CEO; execução não foi repetida nesta reconciliação.
- **VERIFIED:** plano e fontes consultados por readback GitHub; registro canônico Notion será confirmado por readback após esta inserção.
- **SYNCED:** não declarado.
- **PROMOÇÃO N3:** não realizada; aguarda decisão institucional do CEO.

**Preservação:** esta matriz é aditiva e não altera os registros históricos da execução, o código do protótipo, branches, worktrees ou o repositório original.
