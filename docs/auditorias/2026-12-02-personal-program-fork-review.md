# Revisão da cópia pessoal de programas — 02/12/2026

## Resumo executivo

A funcionalidade está proposta na PR #289, ainda aberta e em draft. O commit final da branch é `7f40e36fd8af08369c60d67f17adeac6fe506f00`, mas a PR aponta para uma base antiga (`0bad43be7f8af6aeee7c47e4a5859c0c9f58d5fc`) e está marcada como `mergeable=false / dirty`. O CI daquele commit passou em 27/11/2026 (JavaScript run `46056966794`, PostgreSQL run `46056966776`); isso não valida a integração com o `main` atual.

A proposta não foi integrada nem implantada. A migration `20261127200000_athlete_personal_program_fork.sql` não foi aplicada no Supabase de produção durante esta revisão.

## Prévia somente leitura no Supabase de produção

Consulta executada em 02/12/2026, sem DDL/DML:

| Verificação | Resultado |
|---|---:|
| Programas cadastrados | 11 |
| Cópias ativas com `source_program_id` | 3 |
| Chaves duplicadas atleta/origem entre cópias ativas | 0 |
| Atletas com mais de um programa ativo na mesma categoria | 0 |
| Cópias ativas de programas compartilhados atribuídos ao atleta | 0 |
| Cópias ativas de outras origens | 3 |
| Cópias ativas cuja origem é pública | 3 |
| Cópias ativas cuja origem não está ativa | 0 |

Os três registros existentes são cópias de programas públicos, não cópias de programas atribuídos por profissionais. Portanto, a criação do índice único parcial proposto não encontra duplicidade na fotografia consultada. Ainda assim, a consulta deve ser repetida imediatamente antes de qualquer aplicação.

**Implicação importante:** `source_program_id` já é usado pela RPC existente `nexfit_copy_public_program`. O novo índice e a nova RPC de cópia atribuída compartilham essa mesma relação. A revisão e os testes precisam preservar a compatibilidade com cópias de modelos públicos, inclusive tentativas concorrentes de cópia. Não tratar `source_program_id` como campo exclusivo da nova funcionalidade.

A consulta reproduzível está em `supabase/operations/20261127200000_athlete_personal_program_fork_preflight.sql`. Ela contém somente SELECTs e foi adicionada ao workflow PostgreSQL para validação de sintaxe/compatibilidade no banco efêmero.

## Revisão estática da proposta #289

### Pontos positivos observados

- A RPC nova verifica `auth.uid()`, exige que a origem pertença ao atleta e tenha sido criada por outra pessoa, e bloqueia a personalização de uma cópia já derivada.
- A origem é bloqueada com `FOR UPDATE`; a busca idempotente e o índice parcial procuram impedir cópias ativas duplicadas por atleta/origem.
- A cópia mantém as identidades de treinos e exercícios e copia os campos de composição/instrução existentes em `training_exercises`.
- Sessões e séries não são copiadas nem movidas; a fixture SQL verifica que o histórico permanece na origem.
- A função usa `SECURITY DEFINER` com `search_path = ''`, referências de objetos qualificadas e revogação de `PUBLIC/anon`, concedendo execução a `authenticated` e `service_role`.
- A atualização da RPC de confirmação exclui da verificação de conflito apenas o programa de origem da cópia pessoal.

### Pendências antes de reabrir a proposta para integração

1. **Rebase e revisão contra o código atual:** a branch é de 27/11 e o `main` avançou substancialmente, incluindo extrações de módulos do shell e novas correções. Não fazer merge da PR #289 como está; portar/reaplicar os trechos necessários em branch nova, preservando os módulos e contratos atuais.
2. **Compatibilidade com cópias públicas:** a migration cria índice único que também abrange cópias públicas existentes. A fotografia atual não tem duplicatas, mas é necessário testar que a RPC `nexfit_copy_public_program` continua funcionando e que uma corrida concorrente resulta em erro controlado, sem cópias parciais.
3. **Cache offline:** na versão antiga da branch, a filtragem do programa de origem ocorre no caminho online que prepara `offlineSnapshots`, mas o caminho de renderização exclusivamente offline lê `cached` e retorna antes dessa filtragem. Depois de criar uma cópia pessoal, o cache pode continuar exibindo também o programa compartilhado original. Corrigir e cobrir os dois caminhos antes de integrar.
4. **Substituição de treino:** `replaceSubworkout` verifica sessões/séries, renomeia o treino e remove exercícios em chamadas separadas. Se a remoção falhar após o rename, a versão pendente fica parcialmente atualizada. O histórico não é apagado, mas a operação não é atômica. Manter a proteção existente; uma RPC/transação para atomicidade exige desenho e aprovação de schema separados.
5. **Testes de concorrência e contrato:** a fixture existente cobre a cópia sequencial e idempotência, mas não duas chamadas concorrentes nem conflito com `nexfit_copy_public_program`. Os testes JS são principalmente assertions estruturais/regex e não exercitam o DOM ou o cliente Supabase real.
6. **Validação PostgREST:** PostgreSQL efêmero não substitui chamadas autenticadas com JWTs distintos no Supabase. O projeto atualmente disponível é o de produção; não usar produção para testes de escrita e não criar/contratar projeto de teste sem aprovação.
7. **ACL/RPC após hardening:** validar na cadeia completa, incluindo a migration `20261124000100_harden_public_schema_privileges.sql`, que a substituição de `nexfit_confirm_program_version` preserva o bloqueio de `anon/PUBLIC`, o `search_path` vazio e o acesso esperado apenas para `authenticated`/papéis operacionais.
8. **Substituição da migration em ambientes divergentes:** a instalação depende de colunas e índices existentes e o histórico de migrations do projeto real já apresentou divergências. Não executar automaticamente a migration nova nem editar o tracker para fazê-la parecer aplicada.

## Próximas ações seguras

- Manter a PR #289 em draft até a atualização/revisão contra o `main` atual.
- Reaplicar a feature em branch atualizada e corrigir primeiro o filtro do cache offline.
- Estender a fixture PostgreSQL para cópias públicas, duplicidade e chamadas concorrentes quando o ambiente de teste suportar duas transações independentes.
- Repetir a prévia read-only imediatamente antes de qualquer janela de implantação.
- Exigir backup recuperável, ensaio em cópia restaurada, revisão independente, plano de rollback e aprovação explícita antes de aplicar a migration no Supabase real.

## Limites desta revisão

- Consultas ao Supabase de produção foram exclusivamente `SELECT`.
- Nenhuma linha, função, índice, policy, grant ou migration foi alterada no banco.
- Nenhuma mudança de código da PR #289 foi integrada ou publicada.
- A aprovação dos workflows antigos não representa validação no `main` atual nem validação manual da experiência do usuário.


## Atualização após a PR #534 — 02/12/2026

A PR #534 foi integrada em `main` no commit `f1f80687a5a2859dbb5a863583199589a1fc02d2`, com CI JavaScript/Chromium aprovado (run `46870490383`). A atualização foi limitada ao cache/lista de treinos:

- O módulo `src/workouts/workout-offline-snapshot-builder.js` agora identifica origens atribuídas substituídas por cópias pessoais ativas do mesmo atleta.
- A lista online remove a origem atribuída quando há uma cópia pessoal ativa.
- A renderização offline filtra snapshots antigos antes de exibi-los; a atualização online também remove snapshots antigos da origem antes de reconstruir o cache.
- Cópias públicas, programas de outros atletas e origens de cópias pessoais arquivadas permanecem visíveis conforme esperado.
- Testes cobrem ownership, status ativo/arquivado, snapshots obsoletos e isolamento entre atletas. A PR #536 complementou a proteção calculando as origens ocultadas a partir da lista completa de programas antes de restringir a lista visível aos programas ativos com versão vigente, evitando que um registro de cópia incompleto reexiba a origem.
- Nenhuma RPC, migration, tabela, policy, grant ou dado Supabase foi alterado.

### Nova verificação da compatibilidade com cópias públicas

A leitura da migration existente `20261122000700_public_program_models.sql` confirmou que `nexfit_copy_public_program(uuid)`:

1. Não procura primeiro uma cópia ativa com o mesmo `athlete_id + source_program_id`; uma segunda chamada sequencial é barrada pelo conflito de categoria, não tratada como idempotente.
2. Não bloqueia a origem nem usa outro lock explícito para serializar cópias concorrentes.
3. Insere a cópia com `source_program_id`, portanto será abrangida pelo índice único parcial proposto na migration da cópia pessoal.

Com o índice proposto, chamadas concorrentes para a mesma origem não devem criar duplicatas, mas uma delas pode terminar em erro de unicidade em vez de devolver o ID da cópia já criada. A implementação final precisa adaptar a RPC pública para procurar/reutilizar a cópia existente antes da validação de categoria e serializar a criação por atleta/origem; o conflito de categoria deve continuar valendo para origens diferentes. Cobrir chamadas simultâneas com transações independentes, não apenas chamadas sequenciais.

A RPC pública atual também copia menos campos de `training_exercises` e não propaga `identity_id`. Não alterar esse contrato incidentalmente: definir e testar a compatibilidade antes de qualquer migração, especialmente para cópias públicas já existentes que compartilhem `source_program_id` com a nova operação de cópia pessoal.

### Estado após a atualização

- A correção do filtro offline foi integrada pela PR #534; portanto, esse item deixa de bloquear o rebase da funcionalidade.
- A PR #289 original continua draft e baseada em commit/base antigos. Não integrar diretamente.
- A migration `20261127200000_athlete_personal_program_fork.sql` continua não aplicada.
- Ainda faltam adaptação/idempotência da RPC pública, testes de concorrência entre cópias públicas e pessoais, validação de categoria concorrente, auditoria ACL da RPC de confirmação e testes PostgREST com JWTs em homologação.
- Nenhuma validação de produção ou entre contas foi executada nesta atualização.
