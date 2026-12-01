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

1. **Metadados do programa:** `editProgram` (aprox. linha 1182) atualiza `training_programs.title` e `training_programs.description` diretamente. Esses campos pertencem ao registro do programa, não à versão. Confirmar se a alteração global é intencional para o atleta e o personal ou se também precisa de semântica isolada/controle por proprietário.
2. **Identidade de novos registros:** os inserts de novos treinos/exercícios nem sempre enviam `identity_id` explicitamente no cliente. A geração/default/trigger no banco precisa ser confirmada na migration e no Supabase antes de assumir que todos os registros novos recebem identidade estável.
3. **Falhas durante a cópia:** a cópia da versão é feita por várias operações sequenciais no cliente, com rotina de limpeza/arquivamento em falhas. Se a limpeza falhar, o próprio código registra que a versão incompleta pode permanecer. Isso precisa de teste de falha parcial e observabilidade; não alterar para transação/RPC sem desenho e aprovação.
4. **Cobertura de testes:** a leitura estática confirma a presença do fluxo no shell, mas não comprova o comportamento com dois usuários reais, RLS, sessões históricas existentes ou falhas reais entre cada gravação. Criar testes de contrato/integrados para: preservar a versão vigente; editar/excluir apenas a cópia pendente; manter identidades e contagens; impedir duas versões pendentes; tratar falha parcial; e verificar o efeito de editar metadados do programa.
5. **Substituição isolada:** o fluxo atual permite editar/excluir treino na versão pendente e adicionar outro. A substituição de um treino mantendo o histórico dos demais precisa ser validada como cenário completo, inclusive quando o treino substituído já possui sessões.

## Próxima sequência segura

1. Inspecionar as migrations que definem `identity_id`, constraints e funções de criação/confirmação de versão.
2. Confirmar o comportamento de defaults/trigger para novos treinos e exercícios; registrar evidência antes de alterar o cliente.
3. Definir explicitamente a semântica de edição de nome/descrição do programa (global ou versionada) com base nas regras de produto e permissões atuais.
4. Adicionar testes automatizados para o fluxo de cópia/edição isolada, sem mudar schema, RLS ou sincronização.
5. Só então implementar a substituição isolada e validar contagens/histórico em banco descartável e, posteriormente, homologação.

## Limites desta auditoria

- Nenhuma migration, query, policy, grant ou dado de usuário foi alterado.
- Nenhum comportamento de produção foi declarado validado por esta leitura estática.
- Esta auditoria não autoriza alterar semântica de compartilhamento, propriedade ou histórico.
