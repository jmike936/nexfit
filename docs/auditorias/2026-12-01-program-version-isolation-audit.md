# Auditoria de isolamento de versões de programas — 01/12/2026

## Escopo

Leitura estática de `musculacao.js` na branch `main`, sem executar consultas, migrations ou alterações no Supabase. O objetivo é mapear o comportamento já implementado antes de avançar a Prioridade 1 do roadmap.

## Fluxo observado

- `ensurePendingProgramVersion` (aprox. linha 676) reabre o programa, reutiliza uma versão pendente existente ou chama `newVersion` para preparar uma cópia antes da edição.
- `newVersion` (aprox. linha 859) impede criar outra versão quando já existe uma pendente, calcula o próximo número, cria a versão e copia os treinos e exercícios da versão vigente.
- Na cópia, os registros de treino mantêm `identity_id`; os exercícios também mantêm `identity_id`, `catalog_exercise_id`, posição, séries, descanso e metadados de orientação. Isso sustenta a correspondência histórica entre versões.
- `openIsolatedWorkoutEdit` e `openIsolatedExerciseEdit` (aprox. linhas 693–704) localizam os registros correspondentes na versão pendente por identidade estável. A edição/exclusão é aplicada à cópia pendente, não ao registro da versão vigente.
- `renderSubworkouts` (aprox. linha 977) soma sessões por `identity_id`; usa título apenas como fallback para registros legados sem identidade estável.
- `editSubworkout` (aprox. linha 1209) atualiza diretamente o treino atualmente aberto. O isolamento depende, portanto, de o fluxo de entrada ter preparado/selecionado corretamente a versão pendente.

## Pontos que exigem decisão ou validação

1. **Metadados do programa:** `editProgram` atualiza `training_programs.title` e `training_programs.description`. A migration `20261122000200_training_core_schema.sql` confirma que esses campos pertencem a `training_programs`; `training_program_versions` possui `change_note`, mas não `title`/`description`. Portanto, o contrato atual é global por programa, não versionado. Isso é uma constatação do schema/código, não uma decisão de produto sobre se esse comportamento é o desejado. Não alterar semântica sem aprovação.
2. **Identidade de novos registros:** resolvido no schema versionado: a migration `20261122001200_stable_training_identities.sql` adiciona `identity_id uuid not null default gen_random_uuid()` às tabelas `training_subworkouts` e `training_exercises`, além de índices únicos por versão/subtreino. O cliente pode omitir a coluna ao criar registros e o banco gera UUID. A leitura do arquivo não comprova que a migration foi aplicada ao projeto Supabase de produção; isso depende do histórico real de migrations.
3. **Falhas durante a cópia:** a cópia da versão é feita por várias operações sequenciais no cliente, com rotina de limpeza/arquivamento em falhas. Se a limpeza falhar, o próprio código registra que a versão incompleta pode permanecer. Isso precisa de teste de falha parcial e observabilidade; não alterar para transação/RPC sem desenho e aprovação.
4. **Cobertura de testes:** a PR #512 adiciona testes de contrato JS e SQL em PostgreSQL efêmero para defaults de identidade, preservação de identidades na cópia, unicidade por versão/subtreino e escopo global dos metadados. A cobertura ainda não prova RLS no Supabase real, dois usuários reais, sessões históricas reais ou falhas entre cada gravação. Aguardar CI antes de considerar esses contratos automatizados aprovados.
5. **Substituição isolada:** o fluxo atual permite editar/excluir treino na versão pendente e adicionar outro. A substituição de um treino mantendo o histórico dos demais precisa ser validada como cenário completo, inclusive quando o treino substituído já possui sessões.

## Próxima sequência segura

1. Verificar o histórico de migrations do projeto Supabase para confirmar a aplicação da migration de identidades; não executar SQL em produção como parte desta auditoria.
2. Aguardar CI da PR #512 para validar os contratos de identidade e metadados em PostgreSQL efêmero.
3. Definir com clareza de produto se a edição global de nome/descrição é a experiência desejada; não versionar metadados sem aprovação.
4. Criar cobertura para falhas parciais e isolamento entre contas/RLS em ambiente descartável.
5. Só então implementar/validar a substituição isolada de treinos e confirmar contagens/histórico.

## Limites desta auditoria

- Nenhuma migration, query, policy, grant ou dado de usuário foi alterado.
- Nenhum comportamento de produção foi declarado validado por esta leitura estática.
- Esta auditoria não autoriza alterar semântica de compartilhamento, propriedade ou histórico.
