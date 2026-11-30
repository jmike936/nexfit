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
