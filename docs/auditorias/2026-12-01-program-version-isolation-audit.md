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
4. **Cobertura de testes:** a PR #512 adicionou testes de contrato JS e SQL em PostgreSQL efêmero para defaults de identidade, preservação de identidades na cópia, unicidade por versão/subtreino e escopo global dos metadados; os workflows JS e PostgreSQL passaram e a PR foi integrada. A PR #513 adicionou teste de regressão para substituição isolada, preservação de sessões/séries e continuidade dos demais treinos; os workflows também passaram e a PR foi integrada. A cobertura não prova RLS no Supabase real, concorrência entre contas reais nem falhas em todas as etapas de cópia.
5. **Substituição isolada:** o fluxo existente permite remover a cópia de um treino na versão pendente e adicionar outro. `deleteSubworkout` consulta sessões pelo ID da cópia e bloqueia a exclusão se houver sessões vinculadas; depois remove apenas exercícios e o treino daquela versão. `addSubworkout` garante que a edição ocorra numa versão pendente e insere o novo treino, recebendo uma identidade nova pelo default do banco. A versão anterior, suas sessões/séries e os demais treinos copiados permanecem preservados. A PR #513 adicionou teste SQL de regressão para essa sequência e teste JS de contrato; ambos os workflows passaram e a PR foi integrada. Limite restante: a operação é feita em dois passos na interface (remover e depois adicionar), não em uma ação atômica única; interromper entre os passos pode deixar a versão pendente temporariamente sem aquele treino, mas não apaga o histórico vigente.

## Próxima sequência segura

1. Verificar o histórico de migrations do projeto Supabase para confirmar a aplicação da migration de identidades; não executar SQL em produção como parte desta auditoria.
2. PRs #512 e #513 integradas com CI JS e PostgreSQL aprovados; manter os contratos como regressão automatizada.
3. Definir com clareza de produto se a edição global de nome/descrição é a experiência desejada; não versionar metadados sem aprovação.
4. Criar cobertura para falhas parciais e isolamento entre contas/RLS em ambiente descartável.
5. Avaliar se a interface precisa de uma ação única de substituição, em vez da sequência atual de remover + adicionar; a preservação de histórico nessa sequência já tem cobertura automatizada.

## Limites desta auditoria

- Nenhuma migration, query, policy, grant ou dado de usuário foi alterado.
- Nenhum comportamento de produção foi declarado validado por esta leitura estática.
- Esta auditoria não autoriza alterar semântica de compartilhamento, propriedade ou histórico.
