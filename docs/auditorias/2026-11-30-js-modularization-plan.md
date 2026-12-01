# Plano incremental de modularização JavaScript

**Data:** 30/11/2026  
**Escopo:** preparar a migração dos scripts da raiz para `src/` sem alterar comportamento, contratos globais, funcionamento offline ou ordem de inicialização.

## Estado atual

- A aplicação é estática/PWA e é servida diretamente da raiz; não há etapa de bundling documentada.
- `index.html` contém um bloco inline grande e carrega scripts clássicos externos. O escopo global desses scripts é parte do contrato atual: handlers HTML e módulos consultam funções/objetos em `window`.
- Já existem módulos separados na raiz, incluindo `workout-sync-core.js`, `exercise-evolution-core.js`, `exercise-plateau.js`, `evolution-periods.js`, `workout-personal-records.js`, `musculacao.js`, `workout-history.js`, `exercise-evolution.js` e `exercise-library.js`.
- Os dois módulos *core* usam uma fábrica compatível com CommonJS para testes Node e expõem APIs globais no navegador. Isso permite testes isolados, mas ainda não estabelece uma fronteira ES Module.
- `sw.js` mantém uma lista explícita de arquivos do shell e usa URLs versionadas por query string. Mover arquivos sem atualizar essa lista e validar a instalação do cache pode quebrar o uso offline.
- O CI executa ESLint, testes Node e verificações de sintaxe. Os testes dos módulos puros não substituem a validação de carregamento no navegador.

## Princípios obrigatórios

1. Fazer migração mecânica e incremental; não combinar mudança de diretório com refatoração de lógica.
2. Preservar inicialmente os scripts clássicos, nomes globais, handlers HTML, ordem dos scripts e APIs em `window`.
3. Não converter `index.html` para `type="module"` até inventariar e eliminar/encapsular explicitamente as dependências de escopo global.
4. Não alterar dados, SQL, políticas RLS, autenticação ou contratos Supabase como parte da movimentação de arquivos.
5. Cada etapa deve atualizar em conjunto as referências HTML, ESLint/CI, testes que carregam arquivos por caminho e a lista do Service Worker.
6. Atualizar identificadores PWA/cache somente quando houver alteração executável publicada; tarefas de inventário/documentação não incrementam versão.
7. Manter rollback simples: cada PR deve poder ser revertida sem exigir migrations ou transformação de dados.

## Sequência proposta

### Etapa 1 — módulos puros e independentes

- Começar pelos módulos menores sem DOM e sem dependência do shell, confirmando cada candidato por leitura integral e testes: `evolution-periods.js`, `exercise-plateau.js` e funções puras exportadas por `exercise-evolution-core.js`.
- Mover um arquivo por PR para `src/` (ou subpasta de domínio), mantendo temporariamente um caminho de compatibilidade quando consumidores externos ainda dependerem do caminho antigo.
- Atualizar os caminhos de `require()` nos testes e o lint; validar API pública, resultados e sintaxe antes/depois.

### Etapa 2 — módulos core com ponte global

- Migrar `workout-sync-core.js` e `workout-personal-records.js` somente após mapear todos os consumidores em `musculacao.js`, HTML e testes.
- Preservar explicitamente os nomes globais `NexfitWorkoutSyncCore` e `NexfitWorkoutPersonalRecords` durante a transição.
- Não alterar semântica de sincronização, identidade do atleta, persistência local ou fila offline.

### Etapa 3 — módulos de interface

- Migrar separadamente `exercise-library.js`, `workout-history.js` e `exercise-evolution.js`, respeitando a ordem de carregamento e as funções compartilhadas documentadas na auditoria do escopo global.
- Adicionar testes de contrato para os pontos de entrada globais e os eventos/handlers consumidos pelo HTML.
- Deixar `musculacao.js` e o script inline para etapas posteriores, pois concentram o fluxo principal e mais dependências compartilhadas.

### Etapa 4 — script principal e fronteiras

- Reduzir primeiro os handlers inline e substituir atributos `onclick` por listeners explícitos em mudanças pequenas.
- Agrupar funções do shell em módulos por responsabilidade, expondo uma fachada de compatibilidade enquanto houver consumidores legados.
- Só então avaliar ES Modules nativos ou bundling; comparar impacto em cache, carregamento, CSP e suporte offline antes de escolher.

## Checklist de validação por PR

- [ ] Testes Node existentes e novos contratos passam.
- [ ] ESLint e verificação de sintaxe passam para os caminhos novos e removidos.
- [ ] Todos os caminhos de scripts em `index.html`, testes e documentação foram atualizados.
- [ ] `sw.js` pré-cacheia os arquivos novos e deixa de referenciar caminhos removidos; a instalação do shell não falha se um arquivo estiver ausente.
- [ ] Nenhum handler inline ou referência `window.*` perde seu consumidor.
- [ ] Teste de regressão confirma inicialização autenticada, navegação, treino, histórico, evolução e biblioteca.
- [ ] Teste offline confirma que o shell e os módulos continuam disponíveis após instalação/atualização do Service Worker.
- [ ] Nenhuma migration, gravação no Supabase ou alteração de dados foi necessária.

## Fora do escopo desta auditoria

A auditoria não moveu arquivos nem alterou o runtime. Também não comprova execução em navegador real, Safari/iOS, Android ou PWA instalado. Esses testes continuam necessários antes de considerar a modularização concluída.

## Auditoria complementar dos próximos candidatos — 30/11/2026

A leitura integral dos dois módulos de suporte ao treino e dos seus consumidores confirmou os seguintes contratos:

### workout-sync-core.js

- É uma biblioteca de primitivas de sincronização offline, sem acesso direto ao DOM; usa uma fábrica compatível com CommonJS e publica NexfitWorkoutSyncCore no escopo global.
- O consumidor de runtime identificado é musculacao.js, que captura window.NexfitWorkoutSyncCore no início da inicialização e interrompe o carregamento se a API não estiver disponível.
- A API participa de coordenação entre abas, locks, fila de cancelamentos, validação de snapshots vinculados ao atleta, merge de séries e sincronização. A migração deve ser estritamente mecânica: nenhuma alteração de semântica, persistência, identidade ou concorrência.
- O teste tests/js/workout-sync-core.test.js importa o caminho da raiz e deverá ser atualizado. O script precisa continuar carregado antes de musculacao.js em index.html e no pré-cache do Service Worker.

### workout-personal-records.js

- É uma biblioteca pequena e independente de DOM, com fábrica CommonJS para testes e API global NexfitWorkoutPersonalRecords no navegador.
- O consumidor identificado é musculacao.js, que consulta a API durante a detecção de recordes; index.html carrega o arquivo antes de musculacao.js.
- O teste tests/js/workout-personal-records.test.js importa o caminho da raiz e deverá acompanhar eventual movimentação.
- Por ser menor e não participar da coordenação offline, é o candidato preferencial para a próxima migração mecânica após a confirmação da publicação da etapa anterior.

### Ordem e bloqueios

1. Aguardar a Vercel confirmar em produção o commit que contém a quarta migração (exercise-evolution.js). A inspeção de 30/11/2026 ainda apontou como produção o commit da terceira migração; portanto, não iniciar nova alteração executável agora.
2. Depois da confirmação, mover somente workout-personal-records.js em uma PR, preservando a API global/CommonJS e a ordem de carregamento.
3. Em PR posterior e separada, migrar workout-sync-core.js, com testes específicos para todos os contratos de sincronização e concorrência.
4. Manter musculacao.js e o script inline na raiz até que seus consumidores e efeitos colaterais sejam tratados em uma etapa própria.

Esta auditoria é documental: não altera arquivos executáveis, dados, SQL, políticas ou configuração do Supabase.

## Atualização de publicação e critérios para a próxima migração — 01/12/2026

- A quarta migração (`exercise-evolution.js`, PR #436) está confirmada em produção: o deployment `dpl_5LYKWVoRNeEvoNoDJbBvo14Gmcjb` está `READY`, branch `main`, commit `d7faff47e164e8473a74f768bcca9d5c1d5535e9`, que contém a PR #436 e a atualização documental da PR #437. Versão publicada: PWA 1.5.30 / build `20261130.029` / SW v157.
- A quinta migração (`workout-personal-records.js`, PR #438) foi integrada à `main` no commit `765e10c694294400017a8e8249aac7992796026e`, com CI aprovado. Entretanto, a consulta à Vercel ainda retorna como último deployment de produção o commit anterior `d7faff47...`; não existe deployment associado ao merge da PR #438 até esta auditoria. A versão 1.5.31 / build `20261130.030` / SW v158 não deve ser descrita como publicada.
- Não criar deployment manual nem iniciar a sexta migração executável enquanto a integração Git/Vercel não produzir e confirmar um deployment `READY` que contenha o commit `765e10c...` (ou um descendente dele). A confirmação deve incluir SHA, ambiente `production` e estado `READY`.
- A sexta migração planejada é mover apenas `workout-sync-core.js` para `src/workouts/workout-sync-core.js`. Preservar `NexfitWorkoutSyncCore`, CommonJS, a ordem de carregamento antes de `musculacao.js`, e todos os 38 testes existentes; atualizar teste `require`, ESLint, workflow de sintaxe, `index.html`, pré-cache `sw.js`, versão PWA/build e roadmap. Adicionar teste de contrato que confirme o caminho novo no HTML e no cache e ausência do caminho antigo.
- A mudança é mecânica: não alterar a lógica de locks, serialização entre abas, fila de cancelamentos, validação de ownership, sync idempotente, retries ou proteção contra troca de conta.

Esta atualização é documental e não modifica runtime, banco de dados, políticas ou dados.

## Auditoria do shell de musculação e primeira extração — 01/12/2026

- Após as oito migrações anteriores, os únicos JavaScript de runtime ainda na raiz são `musculacao.js` (aprox. 231 KB / 2.320 linhas) e `sw.js`. O shell concentra a inicialização, estado da sessão, gestão de programas, edição de exercícios, sincronização, timers e interface.
- A primeira extração deve evitar mover handlers ou estado. Foram identificados dois parsers sem dependência de DOM ou de Supabase: `parseRestSeconds(value)` e `parseRepScheme(raw)`. Ambos são usados apenas dentro do próprio `musculacao.js` para validar o descanso e o esquema de repetições.
- Extração proposta: `src/workouts/workout-input-parsers.js`, API global `NexfitWorkoutInputParsers` e export CommonJS. O shell captura os dois métodos após verificar a dependência, sem alterar os pontos de chamada nem os textos de erro.
- Carregar o parser depois do `workout-sync-core.js` e antes de `musculacao.js`; pré-cachear no Service Worker. Adicionar testes para segundos/minutos/mm:ss, limites de descanso, séries fixas, MR/AMRAP, listas explícitas, entradas inválidas, API global/CommonJS e ordem/cache.
- Não alterar regras de negócio, estado da sessão, consultas, persistência, sincronização, timers, dados ou políticas Supabase. A decomposição restante do shell deve continuar em PRs pequenas, com um contrato isolado por vez.

## Segunda extração do shell — chaves do catálogo de exercícios — 01/12/2026

- A leitura dos usos de `exerciseSearchKey` e `exerciseCatalogKey` confirmou que são funções puras, sem acesso a DOM, Supabase ou estado de sessão, usadas apenas nos fluxos de inclusão/edição de exercícios e na validação de identidade canônica.
- `exerciseSearchKey` remove diacríticos, normaliza minúsculas e espaços, mantendo a pontuação; `exerciseCatalogKey` remove caracteres não alfanuméricos e preserva os aliases históricos `leg45`, `legpress45grau`, `legpress45graus` e `agachamento`.
- Extração proposta: `src/exercises/exercise-catalog-keys.js`, API global `NexfitExerciseCatalogKeys` e CommonJS. O shell captura os métodos antes de iniciar os fluxos de treino, sem alterar chamadas existentes.
- Carregar depois de `workout-input-parsers.js` e antes de `musculacao.js`; incluir no pré-cache. Adicionar testes para acentos, espaços, pontuação, aliases, API global/CommonJS e ordem/cache.
- Manter as regras atuais de correspondência e identidade; não modificar registros existentes, catálogo, dados ou políticas Supabase.

## Terceira extração do shell — formatação de duração — 01/12/2026

- `formatWorkoutTime(seconds)` é um helper puro, sem dependência de DOM, estado ou Supabase, utilizado pela edição/visualização de programas, cronômetros da sessão e tela de conclusão.
- A extração preserva exatamente a regra atual: converter para número, usar zero para valores falsy/ inválidos, aplicar `Math.floor`, limitar o mínimo a zero e montar `MM:SS`, permitindo minutos acima de 59.
- Destino: `src/workouts/workout-time-formatters.js`, API global `NexfitWorkoutTimeFormatters` e export CommonJS. O shell captura a função antes da inicialização e mantém todos os pontos de chamada.
- Carregar após `exercise-catalog-keys.js` e antes de `musculacao.js`; incluir no pré-cache. Adicionar testes para zero/valores inválidos, segundos, minutos, frações, negativos, minutos acima de 59, API global/CommonJS e ordem/cache.
- Não alterar lógica de timer, persistência do estado, transições de série ou conclusão de treino.

## Quarta extração do shell — identidade normalizada do exercício — 01/12/2026

- `exerciseIdentity(name)` é um helper puro usado para comparar nomes de exercícios entre sessões, recuperar cargas anteriores e acompanhar a identidade do exercício durante a execução do treino.
- A função apenas converte para string, normaliza Unicode NFD, remove marcas diacríticas, colapsa espaços, remove espaços nas extremidades e aplica minúsculas em `pt-BR`. Pontuação e demais caracteres permanecem inalterados.
- Destino: `src/workouts/workout-exercise-identity.js`, API global `NexfitWorkoutExerciseIdentity` e export CommonJS. Manter os mesmos pontos de chamada dentro de `musculacao.js`.
- Carregar depois de `workout-time-formatters.js` e antes do shell; incluir no pré-cache. Adicionar testes para acentos, caixa, espaços, pontuação, valores vazios, API global/CommonJS e ordem/cache.
- Não alterar o algoritmo de correspondência de histórico, associações de catálogo, dados de sessões ou sincronização.

## Quinta extração do shell — parser de modalidade do programa — 01/12/2026

- `programCategory(description)` é um parser puro usado na listagem e gestão de programas para apresentar a modalidade registrada no marcador `[MODALIDADE: ...]`.
- A extração preserva a expressão regular case-insensitive, o trim do valor e o fallback `Musculação` quando o marcador não existe ou está vazio.
- Destino: `src/workouts/workout-program-category.js`, API global `NexfitWorkoutProgramCategory` e export CommonJS. O shell mantém os mesmos pontos de chamada.
- Carregar após `workout-exercise-identity.js` e antes de `musculacao.js`; incluir no pré-cache. Testar modalidades, caixa, espaços, fallback, API global/CommonJS e ordem/cache.
- Não alterar descrição persistida, categorias existentes, programas, consultas ou dados.

## Sexta extração do shell — normalização de texto humano — 01/12/2026

- `normalizeHumanText(value)` é uma função pura usada nos nomes de programas, treinos, exercícios e textos apresentados na gestão e execução dos treinos.
- A extração mantém exatamente a normalização NFC, o colapso de espaços, a capitalização da primeira palavra regular e a lista de siglas preservadas (`NEXFIT`, `HIIT`, `AMRAP`, `BCAA`, `TRX`, `MR`, `RM`, `PR`, `PB`, `ABC`, `API`, `CPF`, `CNPJ`, `URL`, `PDF`). Também preserva o comportamento legado em que uma sigla na primeira posição não consome a capitalização da primeira palavra regular seguinte.
- Destino: `src/workouts/workout-human-text.js`, API global `NexfitWorkoutHumanText` e export CommonJS. Manter todos os pontos de chamada do shell.
- Carregar após `workout-program-category.js` e antes de `musculacao.js`; incluir no pré-cache. Adicionar testes para título, siglas, sigla inicial, Unicode, espaços, pontuação, valores vazios, API global/CommonJS e ordem/cache.
- Não alterar nomes persistidos, catálogo, programas, consultas ou dados.

## Sétima extração do shell — mapeamento de grupos musculares — 01/12/2026

- `normalizeMuscle` e `muscleFocus` são funções puras que classificam grupos musculares a partir do título e descrição do treino; o resultado orienta a escolha de uma imagem representativa entre os exercícios cadastrados.
- A extração mantém sem alterações a lista de chaves e aliases para peito, tríceps, ombros, bíceps, costas, quadríceps, posterior, glúteos, panturrilhas e abdômen, além da ordem original dos grupos.
- Destino: `src/exercises/exercise-muscle-focus.js`, API global `NexfitExerciseMuscleFocus` e export CommonJS. `representativeImage` permanece no shell e continua consumindo o mesmo formato de arrays de aliases.
- Carregar após `workout-human-text.js` e antes de `musculacao.js`; incluir no pré-cache. Testar normalização, grupos combinados, aliases, ordem canônica, caso sem correspondência, API global/CommonJS e ordem/cache.
- Não alterar seleção de imagens, URLs, catálogo, campos musculares ou persistência.

## Oitava extração do shell — helpers de consulta ao histórico — 01/12/2026

- `workoutHistoryKey`, `lastExecutionForWorkout` e `dateLabel` formam um conjunto de helpers puros usados para associar execuções anteriores aos treinos apresentados.
- A extração preserva a prioridade da identidade estável do treino; o título normalizado é fallback apenas para registros legados sem identidade. A formatação de data permanece baseada em string ISO `YYYY-MM-DD`, sem conversão de timezone nem validação calendárica adicional.
- Destino: `src/workouts/workout-history-helpers.js`, API global `NexfitWorkoutHistoryHelpers` e export CommonJS. A construção do mapa de execuções e as consultas continuam no shell.
- Carregar após `exercise-muscle-focus.js` e antes de `musculacao.js`; incluir no pré-cache. Testar chave, lookup por identidade, fallback legado, ausência de fallback quando há identidade, ausência de histórico, formatação, API global/CommonJS e ordem/cache.
- Não alterar dados históricos, identidade persistida, consultas Supabase, ordenação ou regras de sessão.

## Consolidação de normalização de nomes na orientação de exercícios — 01/12/2026

- O carregamento de orientação em `musculacao.js` mantinha `normalizeLookupName`, com a mesma transformação já oferecida por `exerciseSearchKey` em `src/exercises/exercise-catalog-keys.js`: NFD, remoção de diacríticos, minúsculas `pt-BR`, trim e colapso de espaços.
- A consolidação remove a função local e reutiliza `exerciseSearchKey` para comparar o nome do catálogo e o nome do exercício executado. Não altera a busca por ID do catálogo, cache de imagens, URLs ou fallback offline.
- Atualizar o teste de contrato de orientação para confirmar a reutilização da API compartilhada e a ausência do helper duplicado.
- Nenhuma mudança de dados, catálogo, Supabase ou comportamento visual.

## Nona extração do shell — cálculo do cronômetro de exercício — 01/12/2026

- `exerciseTimerElapsed` calcula o tempo decorrido a partir do tempo já acumulado, do estado `running` e do timestamp `startedAt`. É uma função pura quando recebe o estado do cronômetro e o instante atual como argumentos.
- A extração preserva a regra: retornar zero sem timer; somar somente segundos inteiros desde `startedAt` quando em execução; manter o valor acumulado sem arredondamento quando pausado; limitar o resultado mínimo a zero.
- Destino: `src/workouts/workout-timer-core.js`, API global `NexfitWorkoutTimerCore` e export CommonJS. O shell passa o objeto `activeExerciseTimer` explicitamente, sem alterar o controle de intervalos ou persistência.
- Carregar após `workout-history-helpers.js` e antes de `musculacao.js`; incluir no pré-cache. Testar ausência de timer, estado pausado, execução, frações, relógio anterior ao início, valores inválidos, API global/CommonJS e ordem/cache.
- Não alterar intervalos, start/pause/resume, persistência de sessão ou conclusão automática de séries.

## Décima extração do shell — progresso das séries e exercícios — 01/12/2026

- `hasSetLog` e `exerciseProgress` são helpers puros que consultam os registros de série e calculam o status do exercício (`done`, `partial`, `skipped` ou `pending`).
- A extração preserva a comparação de `exercise_id` e `set_number`, a contagem de repetições concluídas, a regra de duração positiva para séries temporizadas, o tratamento de séries puladas e a precedência do status concluído.
- Destino: `src/workouts/workout-progress.js`, API global `NexfitWorkoutProgress` e export CommonJS. O shell passa explicitamente as coleções mutáveis de logs e chaves puladas, evitando capturar referências obsoletas.
- Carregar após `workout-timer-core.js` e antes de `musculacao.js`; incluir no pré-cache. Testar lookup, todos concluídos, parcial, todos pulados, log com zero repetições, séries temporizadas, índice ausente, API global/CommonJS e ordem/cache.
- Não alterar a persistência de logs, o fluxo de conclusão, as transições da sessão ou a sincronização.

## Décima primeira extração do shell — renderizador do mapa muscular — 01/12/2026

- `renderExecutionMuscleMap(primary, secondary)` produz o bloco HTML/SVG de ativação muscular, incluindo vistas frontal/posterior, regiões coloridas, legenda, resumo textual, avisos para metadados ausentes/não mapeados e rótulo acessível.
- A extração preserva os caminhos SVG, aliases anatômicos, classes `primary`/`secondary`, texto e avisos. O único acoplamento externo era `esc`; ele passa a ser uma dependência explícita `escapeHtml` recebida como terceiro argumento.
- Destino: `src/exercises/exercise-muscle-map.js`, API global `NexfitExerciseMuscleMap` e export CommonJS. O shell passa os mesmos arrays de músculos e o mesmo escape HTML.
- Carregar após `workout-progress.js` e antes de `musculacao.js`; incluir no pré-cache. Adicionar testes de saída SVG/ARIA, foco primário/secundário, dados ausentes, labels não mapeados, escape HTML, API global/CommonJS e ordem/cache. Atualizar o teste de contrato antigo para inspecionar o novo arquivo.
- Não alterar seleção de imagens, dados musculares, URLs, catálogo ou apresentação do mapa.
## Décima segunda extração do shell — renderização da conclusão do treino — 01/12/2026

- `renderPersonalRecordCelebration(records)` e `renderWorkoutCompletion(summary)` geram o markup da celebração de recordes e da tela de conclusão. A montagem é determinística a partir do resumo da sessão e não precisa manipular o DOM.
- A extração mantém títulos, textos de conclusão total/parcial, estatísticas, indicador de sincronização online/offline, formatação de duração/repetições/carga, rótulos dos recordes e IDs dos botões.
- Destino: `src/workouts/workout-completion-view.js`, API global `NexfitWorkoutCompletionView` e export CommonJS. `formatWorkoutTime`, `normalizeHumanText` e o escape HTML `esc` são injetados explicitamente; o shell continua responsável por atribuir `innerHTML` e conectar os handlers de navegação.
- Carregar antes de `musculacao.js` e incluir no pré-cache. Testar conclusão completa/parcial, estado sincronizado/pendente, ausência/presença de recordes, formatação, escape HTML, API global/CommonJS e ordem/cache.
- Não alterar a persistência, detecção de recordes, fluxo de finalização, consultas ou gravação de sessões.
## Décima terceira extração do shell — markup do diálogo de ações do treino — 01/12/2026

- `showWorkoutDialog` combina duas responsabilidades: gerar o HTML do diálogo e controlar sua Promise, validação de campos, foco, clique externo, Escape e Enter. Apenas a primeira parte é extraída nesta etapa.
- O novo `renderWorkoutDialogMarkup(options, escapeHtml)` mantém estrutura `role=dialog`, atributos ARIA, ícone de perigo/confirmação, textos, botões, input numérico/textual e atributos `min`, `step`, `inputmode`, `maxlength`, `autocomplete`, `placeholder` e `value`.
- Destino: `src/workouts/workout-dialog-view.js`, API global `NexfitWorkoutDialogView` e export CommonJS. A função de escape HTML existente é injetada explicitamente.
- O shell continua responsável por criar/remover o overlay, resolver a Promise, validar valores, gerenciar foco e listeners. Carregar o módulo antes de `musculacao.js` e incluir no pré-cache.
- Testar estrutura acessível, defaults, estado de perigo, campos numéricos e textuais, escaping de conteúdo/atributos, API global/CommonJS e ordem/cache.
- Não alterar validações, textos, fluxo de confirmação/cancelamento, persistência ou chamadas ao Supabase.
## Décima quarta extração do shell — controlador de feedback da execução — 01/12/2026

- `setExecutionFeedback(message, state)` atualiza o texto e o estado visual do feedback da execução de séries, cancela o timeout anterior e limpa a mensagem após 6.500 ms, exceto quando o estado é `error`.
- O controlador preserva a busca do elemento `executionFeedback`, o estado `dataset.state`, o cancelamento de timers anteriores e a proteção `isConnected` antes de limpar o texto.
- Destino: `src/workouts/workout-feedback.js`, API global `NexfitWorkoutFeedback` e export CommonJS. A fábrica recebe `getElement`, `setTimeoutFn` e `clearTimeoutFn` explicitamente; o shell fornece as dependências do navegador.
- Testar atualização de texto/estado, cancelamento e reagendamento, erro sem auto-dismiss, elemento removido, elemento ausente, API global/CommonJS e ordem/cache.
- Não alterar mensagens, ações de série, validação, gravação de logs, sincronização ou temporização do treino.
## Décima quinta extração do shell — predicado local de gestão de programas — 01/12/2026

- `canManageProgramLocally(program)` é consultado em múltiplos pontos de listagem e gestão para decidir se o usuário atual pode ver ações locais de edição/gestão.
- A extração mantém exatamente a regra existente: retornar verdadeiro quando há usuário e `program.athlete_id === user.id` ou `program.created_by === user.id`; sem usuário, retornar falso.
- Destino: `src/workouts/workout-program-access.js`, API global `NexfitWorkoutProgramAccess` e export CommonJS. O shell mantém um adaptador que fornece `userRef()` ao predicado puro.
- Testar proprietário, criador, terceiro, usuário ausente, API global/CommonJS e ordem/cache.
- Esta regra é exclusivamente um filtro local de interface; não é fronteira de autorização e não substitui políticas RLS nem verificações do servidor. Não alterar permissões persistidas, consultas ou grants.
## Décima sexta extração do shell — opções agrupadas do catálogo de exercícios — 01/12/2026

- `exerciseCatalogOptions(items, selectedId)` gera as opções do seletor nativo de exercícios usado nos formulários de criação e edição.
- A extração preserva o agrupamento por categoria, fallback `Outros`, ordenação de categorias e nomes com `localeCompare('pt-BR', { sensitivity: 'base' })`, opção inicial, seleção pelo ID e escape HTML.
- Destino: `src/exercises/exercise-catalog-options.js`, API global `NexfitExerciseCatalogOptions` e export CommonJS. O módulo recebe `normalizeHumanText` e `escapeHtml` como dependências; o shell mantém um adaptador para os dois pontos de chamada existentes.
- Testar ordenação de grupos/itens, seleção, opção inicial, escaping de categoria/nome/ID, categoria ausente, entrada vazia, API global/CommonJS e ordem/cache.
- Não alterar consultas do catálogo, persistência, filtros da biblioteca, identidade dos exercícios ou dados.
## Décima sétima extração do shell — seleção de imagem representativa do treino — 01/12/2026

- `representativeImage(workout, exercises)` escolhe a imagem de capa de um treino a partir das mídias dos exercícios e dos grupos musculares principais do catálogo.
- A extração preserva a ordem: primeiro candidato com músculos principais correspondentes ao foco do treino; se não houver, primeira imagem de demonstração do catálogo; por fim, primeira mídia do próprio exercício. Mantém o filtro HTTPS existente para formar a lista de candidatos.
- Destino: `src/exercises/exercise-representative-image.js`, API global `NexfitExerciseRepresentativeImage` e export CommonJS. O shell passa explicitamente o treino, exercícios, `catalogById`, `muscleFocus` e `normalizeMuscle`.
- Testar correspondência de foco, fallback para catálogo, fallback para mídia do exercício, ausência de fontes HTTPS, API global/CommonJS e ordem/cache.
- Não alterar consultas ao catálogo, seleção de imagens de execução, URLs armazenadas, dados ou persistência.
## Décima oitava extração do shell — builders de campos de formulário — 01/12/2026

- `field`, `editorField` e `editorArea` montam o HTML dos campos usados na criação e edição de programas, treinos e acessos profissionais.
- A extração preserva o markup básico de `field`; nos editores, mantém a normalização de valores apenas quando o ID termina em `Title` ou `Name`, o escape HTML de rótulos/valores/placeholders e os atributos de input/textarea.
- Destino: `src/workouts/workout-form-fields.js`, API global `NexfitWorkoutFormFields` e export CommonJS. O módulo recebe `normalizeHumanText` e `escapeHtml` explicitamente para os builders de edição.
- Testar markup básico, tipos e placeholders, normalização condicional, escape HTML em rótulos/valores, textarea, API global/CommonJS e ordem/cache.
- Não alterar validação de formulários, submissão, persistência, consultas, permissões ou dados.
## Décima nona extração do shell — filtros e renderização do seletor de catálogo — 01/12/2026

- `filterValues(field)` coleta valores únicos de arrays de taxonomias e `renderCatalogPicker(query)` filtra e gera a lista HTML de exercícios para o seletor.
- A extração preserva busca textual sobre nome/categoria/grupos/modalidades/equipamentos/padrões/músculos, filtros independentes de grupo/modalidade/equipamento/padrão, fallback de grupo pela categoria quando não há grupos, ordenação `pt-BR`, escaping de categoria/ID/nome e mensagem de resultados vazios.
- Destino: `src/exercises/exercise-catalog-picker.js`, API global `NexfitExerciseCatalogPicker` e export CommonJS. O módulo recebe `exerciseSearchKey`, `normalizeHumanText` e `escapeHtml`; o shell mantém a leitura dos controles, preenchimento dos selects e atualização do DOM.
- Testar coleta/deduplicação/ordenação de filtros, busca textual, filtros taxonômicos, fallback de grupo, agrupamento/ordenação, escaping, mensagem vazia, API global/CommonJS e ordem/cache.
- Não alterar carregamento do catálogo, consultas, persistência, seleção de exercícios ou dados.

## Vigésima extração do shell — seletor de catálogo na edição de exercícios — 01/12/2026

- O fluxo editExercise possui um segundo seletor de catálogo com filtros próprios para grupo, modalidade, equipamento e padrão de movimento.
- A extração preserva a leitura de taxonomias em string ou objeto com name, busca textual incluindo músculos primários/secundários, fallback de grupo pela categoria, agrupamento e ordenação pt-BR, escaping de categoria/ID/nome, mensagem vazia e atributo delegado data-edit-catalog-pick.
- Destino: ampliar src/exercises/exercise-catalog-picker.js com renderEditExerciseCatalogPicker, mantendo a API global NexfitExerciseCatalogPicker e export CommonJS. A coleta de valores de filtro reutiliza collectExerciseFilterValues.
- O shell continua responsável por ler controles, preencher selects, atualizar o DOM e tratar seleção/eventos.
- Testar filtros com relações em string/objeto, busca, fallback de grupo, escaping, markup, API global/CommonJS e contrato de integração.
- Não alterar identidade lógica do exercício, seleção persistida, histórico, consultas, atualização de registros ou dados.


## Vigésima primeira extração do shell — cartões do seletor de exercícios em execução — 01/12/2026

- renderExercisePicker combina cálculo de progresso por exercício e geração do HTML dos cartões, incluindo status, séries concluídas, resumo de séries, carga, duração, descanso e ações.
- A extração preserva rótulos Feito/Não executado/Parcial/Pendente, cores, regras de exibição dos botões, textos Continuar exercício/Iniciar exercício, SVGs, classes e atributos delegados data-begin-ex, data-mark-done e data-mark-skipped.
- Destino: src/workouts/workout-exercise-picker-view.js, API global NexfitWorkoutExercisePickerView e export CommonJS. O shell injeta exerciseProgress, formatWorkoutTime, normalizeHumanText e escapeHtml.
- O shell permanece responsável por sessionView, aviso offline, composição da página, DOM, eventos e fluxo de conclusão/cancelamento.
- Testar modos countdown/stopwatch/repetições, MR, carga, descanso, estados, escaping, botões, API global/CommonJS, ordem de carregamento e cache offline.
- Não alterar gravação de séries, cálculo de progresso, estado de sessão, sincronização, timers ou dados.


## Vigésima segunda extração do shell — markup da orientação de execução — 01/12/2026

- A montagem do conteúdo do modal de orientação reúne imagens de demonstração inicial/final, textos alternativos, resumo de grupos musculares, instruções e mapa muscular.
- A extração preserva data-guidance-src (sem carregar imagens no HTML inicial), captions, textos, IDs, classes, atributos ARIA, escaping e a composição do mapa.
- Destino: src/exercises/exercise-guidance-view.js, API global NexfitExerciseGuidanceView e export CommonJS. O shell injeta renderExecutionMuscleMap, normalizeHumanText e escapeHtml.
- O shell continua responsável por buscar dados de orientação em cache local, abrir/fechar o modal, carregar imagens sob demanda, cache de mídia, fallback offline, URLs de objeto e listeners.
- Testar imagens inicial/final, escaping, grupos musculares, instruções, mapa injetado, API global/CommonJS, ordem de carregamento e pré-cache.
- Não alterar consultas, dados do catálogo, URLs armazenadas, fluxo de treino ou persistência.


## Vigésima terceira extração do shell — markup da tela ativa de execução — 01/12/2026

- renderSessionStep calcula estado e dados da série ativa, mas a geração de host.innerHTML da tela de execução pode ser isolada como view pura.
- A extração preserva cabeçalho e progresso, dados do exercício, painel de descanso, orientação injetada, timer countdown/stopwatch, séries, repetições/MR, carga e dica da carga anterior, campos RPE/RIR, feedback e botões.
- Destino: src/workouts/workout-execution-view.js, API global NexfitWorkoutExecutionView e export CommonJS. O shell injeta normalizeHumanText, escapeHtml, formatWorkoutTime e exerciseTimerElapsed, e fornece apenas os valores calculados.
- O shell continua responsável por sessão, plano, persistência, timers, estado, listeners, DOM, gravação e sincronização das séries.
- Testar markup, escaping, progresso, descanso, countdown/stopwatch, MR, carga, RPE/RIR, estados pausado/ativo, API global/CommonJS, ordem e pré-cache.
- Não alterar cálculos, identidade, persistência, sincronização, permissões ou dados.


## Vigésima quarta extração do shell — cartões de treinos dentro de um programa — 01/12/2026

- renderSubworkouts consulta exercícios e sessões concluídas, resolve contagem histórica por identity_id (com fallback legado por título) e gera o cartão HTML de cada treino.
- A extração move somente o markup do cartão, preservando título/descrição, contagem singular/plural, ícones, nomes e identidades, resumo de séries (countdown/stopwatch/repetições/carga), descanso e atributos data-edit-sub, data-delete-sub, data-edit-ex, data-delete-ex, data-add-ex, data-start, data-workout-identity e data-exercise-identity.
- Destino: src/workouts/workout-subworkout-view.js, API global NexfitWorkoutSubworkoutView e export CommonJS. O shell injeta normalizeHumanText, escapeHtml, formatWorkoutTime, editIcon e trashIcon.
- O shell continua responsável por consultas, histórico/ownership, verificação de conta/versão, atualização do DOM e handlers.
- Testar markup, escaping, contagem singular/plural, resumos de séries, identidade, atributos de ação, API global/CommonJS, ordem e pré-cache.
- Não alterar consultas, contagem histórica, identidade, persistência, permissões, sincronização ou dados.


## Vigésima quinta extração do shell — cartões de programas públicos — 01/12/2026

- O ramo activeTrainingTab=models filtra programas públicos ativos, consulta seus treinos e exercícios, agrupa por versão e gera um cartão com categoria, descrição, contagens, prévia de treinos e ação de cópia.
- A extração move somente o markup de cada cartão, preservando o marcador [MODALIDADE:...] removido da descrição visível, categoria, contagem singular/plural de treinos e exercícios, prévia limitada aos quatro primeiros títulos, escaping e data-copy-public.
- Destino: src/workouts/public-program-card-view.js, API global NexfitPublicProgramCardView e export CommonJS. O shell injeta programCategory, normalizeHumanText e escapeHtml.
- O shell continua responsável por filtro de visibilidade/ownership, consulta, agrupamento por versão, verificação de conta, DOM e handler copyPublicProgram.
- Testar escaping, modalidade, categoria, contagens, limite da prévia, ação de cópia, API global/CommonJS, ordem e pré-cache.
- Não alterar regras de publicação, acesso, cópia de programa, identidade, consultas, persistência ou dados.


## Vigésima sexta extração do shell — cartões de treinos guardados offline — 01/12/2026

- O ramo offline de renderProgramList lê snapshots do localStorage e monta uma lista de cartões que iniciam um treino guardado no dispositivo.
- A extração move somente o markup do cartão, preservando data-offline-workout, título do treino, título do programa, contagem de exercícios, placeholder de sincronização, chevron, escaping e fallbacks Treino/Programa.
- Destino: src/workouts/workout-offline-card-view.js, API global NexfitWorkoutOfflineCardView e export CommonJS. O shell injeta normalizeHumanText e escapeHtml.
- O shell continua responsável por leitura/gravação de localStorage, validação do snapshot, modo offline, início da sessão, DOM e eventos.
- Testar IDs escapados, títulos, contagem, fallbacks, API global/CommonJS, ordem e pré-cache.
- Não alterar formato dos snapshots, armazenamento, sincronização, identidade, início do treino ou dados.


## Vigésima sétima extração do shell — cartões de treinos próprios — 01/12/2026

- O ramo online de renderProgramList consulta programas, versões, exercícios, histórico e catálogo para construir cartões de treinos próprios com imagem representativa e última execução.
- A extração move somente o markup de cada cartão, preservando imagem lazy/fallback, títulos e descrição, categoria, contagem singular/plural de exercícios, última execução, escaping, classes, aria-label e atributos data-start-training, data-version e data-workout.
- Destino: src/workouts/owned-workout-card-view.js, API global NexfitOwnedWorkoutCardView e export CommonJS. O shell injeta normalizeHumanText e escapeHtml e fornece thumbnail, categoria e data já calculadas.
- O shell continua responsável por consultas, snapshots offline, resolução de identidade/histórico, ordenação, seleção da imagem, DOM e handler runWorkoutStart/startListedWorkout.
- Testar imagem e placeholder, escaping, descrição, contagens, data de execução, atributos delegados, API global/CommonJS, ordem e pré-cache.
- Não alterar consultas, histórico, identidade, ordenação, armazenamento, permissões, sincronização ou dados.


## Vigésima oitava extração do shell — linhas de gerenciamento de programas — 01/12/2026

- renderProgramManagement filtra programas pertencentes ao usuário e ativos, gera linhas com título, categoria, status público/privado e ações de gerenciar treinos/exercícios, editar, alternar visibilidade e arquivar.
- A extração move somente a geração do markup para src/workouts/program-management-view.js, mantendo os mesmos rótulos, classes, ícones, escaping e atributos data-manage-program, data-edit-program, data-toggle-public e data-archive-program.
- API global NexfitProgramManagementView e export CommonJS. O shell injeta normalizeHumanText, escapeHtml, programCategory, editIcon e trashIcon.
- O shell continua responsável pela filtragem por ownership/status, leitura de conta e banco, atualização do DOM e associação de todos os handlers com userId/db capturados.
- Testar escaping de títulos/IDs, categoria, estados público/privado, ações delegadas, estado vazio, API global/CommonJS, ordem e pré-cache.
- Não alterar consultas, ownership, permissões, persistência, publicação, arquivamento ou dados.


## Vigésima nona extração do shell — linhas de gerenciamento de treinos — 01/12/2026

- renderTrainingManagement consulta treinos das versões ativas dos programas que o usuário pode gerenciar e gera linhas com título, programa, categoria e ações para editar/remover em uma nova versão.
- A extração move somente o markup para src/workouts/training-management-view.js, preservando mensagem introdutória, fallback Treino, escaping, ícones, rótulos e atributos data-edit-training, data-delete-training e data-training-identity.
- API global NexfitTrainingManagementView e export CommonJS. O shell injeta normalizeHumanText, escapeHtml, programCategory, editIcon e trashIcon e fornece os treinos e o mapa de programas por versão.
- O shell continua responsável por ownership/status, consultas Supabase, verificação de conta, erros de consulta, DOM e handlers que abrem a edição isolada.
- Testar escaping, fallback de título, programa sem correspondência, identidade, ações delegadas, estado vazio, API global/CommonJS, ordem e pré-cache.
- Não alterar consultas, ownership, regras de versão, persistência, permissões, sincronização ou dados.


## Trigésima extração do shell — markup do editor de programas e treinos — 01/12/2026

- showProgramEditor cria/reutiliza o overlay, insere título e campos, controla abrir/fechar, foco, submit, botão de salvar e callback assíncrono.
- A extração move somente a string de markup para src/workouts/program-editor-view.js, preservando título escapado, conteúdo de campos já preparado, classes, labels, IDs editorClose/programEditorForm/editorCancel/editorSave e texto dos controles.
- API global NexfitProgramEditorView e export CommonJS; o shell injeta escapeHtml e continua responsável por overlay, eventos, foco, validação e salvamento.
- Testar escaping do título, inclusão literal dos campos preparados, estrutura e IDs dos controles, API global/CommonJS, ordem e pré-cache.
- Não alterar validação, permissões, consultas, persistência, fluxos de edição ou dados.


## Trigésima primeira extração do shell — opções do seletor de programa — 01/12/2026

- populateProgramSelectors filtra localmente programas gerenciáveis, ativos e com versão vigente e gera as opções do select workoutProgram.
- A extração move somente a geração do HTML das opções para src/workouts/workout-program-selector-view.js, preservando placeholder, ordem de entrada, categoria, normalização do título e escaping.
- API global NexfitProgramSelectorView e export CommonJS; o shell continua responsável pelo filtro de ownership/status/versão e atualização do elemento DOM.
- Testar placeholder, rótulos/categorias, escaping de IDs e títulos, lista vazia, API global/CommonJS, ordem e pré-cache.
- Não alterar ownership, regras de versão, consultas, permissões, persistência ou dados.


## Trigésima segunda extração do shell — markup inicial da página Meus Treinos — 01/12/2026

- home monta a estrutura inicial da página Meus Treinos, incluindo tabs, busca, área de evolução, formulários para programas/treinos, gerenciamento, acesso profissional e notificações.
- A extração move somente o markup para src/workouts/workout-home-view.js, preservando IDs, labels, textos, classes, controles, estado ativo das abas e quatro campos dinâmicos renderizados pelo helper field do shell.
- API global NexfitWorkoutHomeView e export CommonJS; o shell injeta activeTrainingTab e field.
- O shell continua responsável por sessão, navegação, estado, carregamento lazy, consultas, handlers, permissões e atualização do DOM.
- Testar IDs/labels, estado ativo das abas, campos dinâmicos e seus argumentos, API global/CommonJS, ordem e pré-cache.
- Não alterar chamadas, consultas, persistência, permissões, fluxo offline ou dados.


## Trigésima terceira extração do shell — ordenação da lista de treinos — 01/12/2026

- renderProgramList ordena os cartões próprios pela data da última execução, priorizando itens sem histórico; em empate usa título com locale pt-BR e sensibilidade base.
- A extração move somente o comparador e a chamada de sort para src/workouts/workout-list-sorting.js, preservando a mutação do array original, o callback lastExecutionForWorkout e a ordem de critérios.
- API global NexfitWorkoutListSorting e export CommonJS. O shell continua responsável por consultar e construir o histórico e fornecer o callback de resolução de última execução.
- Testar ausência de histórico, datas ascendentes, desempate de título, fallback Treino, referência do array, API global/CommonJS, ordem e pré-cache.
- Não alterar consultas, identidade, histórico, ordenação por ownership, persistência, sincronização ou dados.


## Trigésima quarta extração do shell — índice de sessões a partir das atividades — 01/12/2026

- renderProgramList consulta atividades de musculação e extrai o marcador [NEXFIT_SESSION:...] das notas para relacionar a data da atividade à sessão concluída.
- A extração move somente o parser/transformador para src/workouts/workout-activity-session-index.js, preservando regex case-insensitive, captura hexadecimal/hífen, prefixo de dez caracteres, validação de formato YYYY-MM-DD e comportamento de sobrescrita de Map para IDs duplicados.
- API global NexfitWorkoutActivitySessionIndex e export CommonJS. O shell continua responsável pela consulta Supabase, validação da conta e resolução posterior do histórico.
- Testar marcadores válidos/ausentes, maiúsculas/minúsculas, datas com timestamp, formato inválido, duplicidade e entrada vazia, além de API global/CommonJS, ordem e pré-cache.
- Não alterar consultas, ownership, identidade, histórico, persistência, permissões ou dados.


## Trigésima quinta extração do shell — índice da última execução — 01/12/2026

- renderProgramList correlaciona sessões concluídas com datas de atividades, resolve a identidade do treino e mantém a última data por programa/treino.
- A extração move a transformação pura para src/workouts/workout-last-execution-index.js: indexa subtreinos por ID, normaliza o título legado, prioriza identity_id, usa legacy-title apenas quando a identidade está ausente e escolhe a data lexicograficamente mais recente.
- API global NexfitWorkoutLastExecutionIndex e export CommonJS; o shell continua responsável pelas consultas, validação de conta, mapa de datas e fornece workoutHistoryKey.
- Testar prioridade de identidade estável, fallback legado, normalização pt-BR, múltiplas sessões, ausência de data/subtreino e API global/CommonJS, ordem e pré-cache.
- Não alterar consultas, ownership, identidade, persistência, sincronização, permissões ou dados.


## Trigésima sexta extração do shell — montagem de snapshots offline de treinos — 01/12/2026

- renderProgramList agrupa treinos por versão e prepara dois modelos: dados para os cartões da lista e snapshots persistidos em localStorage para uso offline.
- A extração move a transformação para src/workouts/workout-offline-snapshot-builder.js, preservando shape de workouts, referência de program/version, exercises completos, subworkout mínimo e subworkouts sem training_exercises.
- Ao atualizar, remove snapshots antigos cujo subworkout.id corresponde ao treino e mantém os demais; ignora programas sem versionRow.
- API global NexfitWorkoutOfflineSnapshotBuilder e export CommonJS. O shell continua responsável por consultas, agrupamento, leitura/gravação de localStorage, validação de conta e handlers.
- Testar shape, remoção de training_exercises, substituição por ID, preservação de snapshots alheios, versão ausente, entradas vazias, API global/CommonJS, ordem e pré-cache.
- Não alterar esquema, persistência local, ownership, sincronização, permissões ou dados.
