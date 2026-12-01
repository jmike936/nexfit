# Auditoria de isolamento de versões de programas — 01/12/2026

## Escopo

Leitura estática de `musculacao.js` e das migrations versionadas na branch `main`, complementada por consultas exclusivamente de leitura no Supabase real em 01/12/2026. Nenhuma migration, DDL, DML, policy, grant ou dado foi alterado. O objetivo é mapear o comportamento já implementado antes de avançar a Prioridade 1 do roadmap.

## Fluxo observado

- `ensurePendingProgramVersion` (aprox. linha 676) reabre o programa, reutiliza uma versão pendente existente ou chama `newVersion` para preparar uma cópia antes da edição.
- `newVersion` (aprox. linha 859) impede criar outra versão quando já existe uma pendente, calcula o próximo número, cria a versão e copia os treinos e exercícios da versão vigente.
- Na cópia, os registros de treino mantêm `identity_id`; os exercícios também mantêm `identity_id`, `catalog_exercise_id`, posição, séries, descanso e metadados de orientação. Isso sustenta a correspondência histórica entre versões.
- `openIsolatedWorkoutEdit` e `openIsolatedExerciseEdit` (aprox. linhas 693–704) localizam os registros correspondentes na versão pendente por identidade estável. A edição/exclusão é aplicada à cópia pendente, não ao registro da versão vigente.
- `renderSubworkouts` (aprox. linha 977) soma sessões por `identity_id`; usa título apenas como fallback para registros legados sem identidade estável.
- `editSubworkout` (aprox. linha 1209) atualiza diretamente o treino atualmente aberto. O isolamento depende, portanto, de o fluxo de entrada ter preparado/selecionado corretamente a versão pendente.

## Pontos que exigem decisão ou validação

1. **Metadados do programa:** `editProgram` atualiza `training_programs.title` e `training_programs.description`. A migration `20261122000200_training_core_schema.sql` confirma que esses campos pertencem a `training_programs`; `training_program_versions` possui `change_note`, mas não `title`/`description`. Portanto, o contrato atual é global por programa, não versionado. Isso é uma constatação do schema/código, não uma decisão de produto sobre se esse comportamento é o desejado. Não alterar semântica sem aprovação.
2. **Identidade de novos registros:** confirmado no Supabase de produção por consultas somente leitura em 01/12/2026: `training_subworkouts.identity_id` e `training_exercises.identity_id` existem como UUID `NOT NULL DEFAULT gen_random_uuid()`, e os índices únicos `training_subworkouts_version_identity_uidx` e `training_exercises_subworkout_identity_uidx` também existem. O cliente pode omitir a coluna e o banco gera UUID. **Ressalva de rastreabilidade:** `list_migrations` retornou apenas `20261127173903` e `20261127174607`. A migration `20261122001200_stable_training_identities` não aparece, embora os objetos estejam presentes. Também não aparece `20261127190000_fix_cleanup_function_search_path`; consulta somente leitura a `pg_proc` encontrou `proconfig = NULL` para `nexfit_cleanup_deleted_workout_activity()`, indicando que o `search_path` ainda não foi fixado conforme essa migration. Não reexecutar migrations nem editar o tracker. A divergência entre arquivos versionados, schema/configuração real e histórico de migrations deve ser reconciliada com cuidado antes de qualquer automação de deploy.
3. **Falhas durante a cópia:** a cópia da versão é feita por várias operações sequenciais no cliente, com rotina de limpeza/arquivamento em falhas. Se a limpeza falhar, o próprio código registra que a versão incompleta pode permanecer. A cobertura inicial proposta em `tests/js/training-version-copy-failure-contract.test.js` protege estruturalmente o escopo da limpeza, a ordem das operações e os caminhos de erro; ela não injeta falhas nem prova comportamento transacional em runtime. Próximo passo: testes de integração em ambiente descartável com falhas injetadas nas consultas, inserções, exclusões e arquivamento. Não alterar para transação/RPC sem desenho e aprovação.
4. **Cobertura de testes:** a PR #512 adicionou testes de contrato JS e SQL em PostgreSQL efêmero para defaults de identidade, preservação de identidades na cópia, unicidade por versão/subtreino e escopo global dos metadados; os workflows JS e PostgreSQL passaram e a PR foi integrada. A PR #513 adicionou teste de regressão para substituição isolada, preservação de sessões/séries e continuidade dos demais treinos; os workflows também passaram e a PR foi integrada. A cobertura não prova RLS no Supabase real, concorrência entre contas reais nem falhas em todas as etapas de cópia.
5. **Reconciliação legada:** a prévia somente leitura `supabase/operations/preview_legacy_workout_identity_reconciliation.sql` foi executada no Supabase de produção em 01/12/2026. Resultado agregado: 27 treinos elegíveis, com 4 atualizações de identidade propostas; 216 exercícios elegíveis, com 33 atualizações propostas; 33 sessões e 291 séries vinculadas aos treinos candidatos. A consulta não alterou registros. A migration `20261122001700_reconcile_legacy_workout_identities.sql` ainda não foi executada; requer backup, revisão da amostra/candidatos e decisão explícita antes de qualquer escrita.
6. **Substituição isolada:** o fluxo existente permite remover a cópia de um treino na versão pendente e adicionar outro. `deleteSubworkout` consulta sessões pelo ID da cópia e bloqueia a exclusão se houver sessões vinculadas; depois remove apenas exercícios e o treino daquela versão. `addSubworkout` garante que a edição ocorra numa versão pendente e insere o novo treino, recebendo uma identidade nova pelo default do banco. A versão anterior, suas sessões/séries e os demais treinos copiados permanecem preservados. A PR #513 adicionou teste SQL de regressão para essa sequência e teste JS de contrato; ambos os workflows passaram e a PR foi integrada. Limite restante: a operação é feita em dois passos na interface (remover e depois adicionar), não em uma ação atômica única; interromper entre os passos pode deixar a versão pendente temporariamente sem aquele treino, mas não apaga o histórico vigente.

## Próxima sequência segura

1. Reconciliar a divergência entre schema de produção (identidades e índices presentes) e o histórico retornado por `list_migrations` (apenas duas entradas); não reexecutar a migration 012 nem editar o histórico sem um plano de baseline/recuperação revisado.
2. Revisar backup e amostra dos candidatos da reconciliação legada; só executar a migration 017 após decisão explícita e plano de rollback/baseline seguro.
3. PRs #512 e #513 integradas com CI JS e PostgreSQL aprovados; manter os contratos como regressão automatizada.
4. Definir com clareza de produto se a edição global de nome/descrição é a experiência desejada; não versionar metadados sem aprovação.
5. Integrar o contrato estrutural de falhas parciais e, depois, criar testes de integração em ambiente descartável com falhas injetadas e isolamento entre contas/RLS.
6. Avaliar se a interface precisa de uma ação única de substituição, em vez da sequência atual de remover + adicionar; a preservação de histórico nessa sequência já tem cobertura automatizada.

## Limites desta auditoria

- Nenhuma migration, query, policy, grant ou dado de usuário foi alterado.
- Nenhum comportamento de produção foi declarado validado por esta leitura estática.
- Esta auditoria não autoriza alterar semântica de compartilhamento, propriedade ou histórico.
