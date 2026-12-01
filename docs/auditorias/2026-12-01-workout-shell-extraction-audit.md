# Auditoria do shell de musculação — 01/12/2026

## Escopo

Revisão estática dos helpers e fluxos ainda presentes em `musculacao.js` após as 53 extrações/migrações incrementais registradas no roadmap. O objetivo é identificar fronteiras puras que ainda tragam benefício real, sem deslocar efeitos colaterais para módulos que deveriam ser determinísticos.

## Resultado

A revisão não identificou outra função pura de tamanho e responsabilidade suficientes para justificar uma extração isolada imediata. Os helpers puros de maior valor no fluxo de sessão já foram separados: validação de entradas, construção do registro da série, payload de início, plano de séries, resumo de conclusão, agregação de cargas anteriores e resolução dos metadados de orientação.

Os trechos restantes mais próximos de uma extração têm dependências ou efeitos colaterais que tornam uma divisão mecânica arriscada:

| Fluxo | Responsabilidades que permanecem no shell | Motivo para não extrair agora |
|---|---|---|
| `preloadPreviousLoads` | Consultas a sessões, exercícios e séries; validação da conta ativa; tratamento de falhas; atualização do estado | A agregação pura já está em `workout-previous-loads-builder.js`; o restante é integração com banco e identidade da sessão |
| `renderSessionStep` | Leitura do cache local, recuperação de orientação, DOM, modal, eventos e renderização | A resolução pura dos metadados foi extraída na etapa 52; o restante coordena navegador e interface |
| `adjustLoad` | Leitura/escrita de input, estado de cargas, feedback visual e persistência | É um handler de interface com efeitos colaterais, não uma regra isolada |
| `startExerciseTimer`, `pauseExerciseTimer`, `tickExerciseTimer` | Intervalos, relógio, DOM, persistência e conclusão automática de série | O cálculo de tempo decorrido já está isolado; os handlers precisam permanecer próximos do ciclo de vida do timer |
| `persistWorkoutState`, `restoreWorkoutState`, `clearPersistedWorkout` | localStorage, identidade do atleta, serialização, restauração e compatibilidade offline | São fronteiras de persistência e segurança de sessão; extração exige desenho conjunto e testes de integração real |
| `queueWorkoutCancellation`, `syncPendingWorkoutCancellations`, `syncPendingWorkout` | Locks entre contextos, fila, chamadas remotas, retry, idempotência e troca de conta | O risco está na coordenação e nos efeitos distribuídos, não em uma transformação pura isolada |
| `findNewWorkoutPersonalRecords` | Consultas históricas, checagem de identidade/sincronização e delegação ao detector puro | A detecção já pertence ao módulo de recordes; a função restante é adaptador de dados autenticados |
| CRUD de programas, treinos e exercícios | Banco, permissões locais, diálogos, formulários, eventos e navegação | Extrações devem ocorrer por fluxo completo e com regressões específicas, não por helpers triviais |

O único helper de estado quase puro observado (`sessionStorageKeyFor`) é pequeno demais para justificar um novo módulo e pode permanecer local até surgir uma fronteira maior de persistência.

## Decisão

- Não realizar extrações adicionais de baixo valor apenas para reduzir o tamanho do arquivo.
- Manter consultas, validação de identidade, persistência, locks, timers, sincronização e transições de sessão no shell até existir uma fronteira de integração testável.
- Direcionar a próxima etapa para testes de integração em navegador real do ciclo offline: salvar série, recarregar/reabrir, reconectar e retomar sincronização sem duplicação.
- Não alterar schema, migrations, RLS, permissões ou formato dos dados persistidos nesta auditoria.

## Limitações

Esta é uma auditoria estática apoiada pela suíte automatizada atual. Não substitui execução em Chrome/Android, Safari/iOS, PWA instalado, duas abas ou dois dispositivos. O roteiro manual existente permanece em `docs/testes/roteiro-integracao-sync-offline-browser.md`.
