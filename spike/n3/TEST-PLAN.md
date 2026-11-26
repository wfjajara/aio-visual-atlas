# Visual Atlas N3 — roteiro de validação funcional

**Branch:** `spike/n3-knowledge-map-2026-11-26`  
**Escopo:** `spike/n3/knowledge-map.html`  
**Estado:** roteiro preparado; execução em navegador pendente.

## Pré-condições
- Abrir o arquivo HTML por servidor estático local ou Pages de preview autorizado.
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
