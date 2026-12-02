# Reconciliação do histórico de migrations — auditoria somente leitura

Data da auditoria: 02/12/2026  
Projeto Supabase: NEXFIT Project (`gzjikviceevnjjobhtrh`)  
Escopo: inventário do histórico e comparação de marcadores do schema; nenhuma escrita executada.

## Resultado executivo

O tracker remoto `supabase_migrations.schema_migrations` registra somente:

- `20261127173903_exercise_catalog_purposes`
- `20261127174607_exercise_catalog_demonstration_video`

O repositório contém 27 arquivos SQL de migrations após a correção do prefixo duplicado. A diferença entre o tracker e o schema real demonstra que a cadeia histórica foi aplicada por caminhos mistos (por exemplo, SQL Editor) ou que o tracker foi parcialmente preenchido. **Não é seguro executar `supabase db push`, reaplicar a cadeia, nem marcar todos os arquivos como aplicados sem uma reconciliação por migration.**

## Evidências observadas no banco

### Marcadores presentes

- Estrutura principal: `activities`, programas, versões, subworkouts, exercícios, sessões, séries, notificações e auditoria existem.
- Modelo público: `training_programs.is_public`, `source_program_id` e `nexfit_copy_public_program(uuid)` existem.
- Identidades estáveis: `identity_id` existe em treinos e exercícios.
- Catálogo e taxonomia: tabelas de catálogo, grupos, modalidades, equipamentos, padrões de movimento e finalidades existem.
- Orientação visual: colunas de instruções, dicas, erros comuns, estabilizadores, observações de segurança e URLs de mídia/vídeo existem.
- RPE/RIR: `training_set_logs.rpe` e `rir` existem.
- Storage: bucket privado `athlete-avatars` existe e há política de leitura própria.
- RLS está habilitado nas tabelas públicas inventariadas.
- As RPCs `SECURITY DEFINER` auditadas não permitem execução por `anon` nem por `PUBLIC`.

Esses marcadores comprovam presença de partes do schema, não provam que cada migration foi executada com o conteúdo atual nem validam por si só backfills de catálogo/identidade.

### Divergências e pendências

1. **Histórico incompleto:** 2 versões registradas contra 27 arquivos no repositório.
2. **Hardening de ACLs não está integralmente refletido:** 18 tabelas públicas ainda permitem `SELECT` ao papel `anon`, embora o arquivo versionado `20261124000100_harden_public_schema_privileges.sql` contenha `REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon`. RLS está habilitado, mas a concessão direta diverge do estado esperado pelo arquivo.
3a. **Capacidade do executor verificada:** a sessão SQL atual é `postgres` (`rolsuper=false`), não é membro de `supabase_admin`; `supabase_admin` existe e é superuser. Portanto, a conexão disponível não consegue alterar com segurança o default ACL desse papel. A migration já emite warning nesse cenário; a correção requer executor autorizado como `supabase_admin` ou procedimento suportado pelo provedor. Não tentar contornar por grants amplos.
3. **Privilégios padrão do executor:** o default ACL de funções para `supabase_admin` ainda contém `EXECUTE` para `anon` e `authenticated`. A própria migration registra que pode não ter permissão para alterar os defaults desse papel; isso precisa ser resolvido com o papel apropriado, sem ampliar privilégios.
3a. **Efeito prático do grant `anon`:** um teste read-only sob `SET ROLE anon` tentou consultar subworkouts de modelos públicos. A consulta foi bloqueada durante a avaliação RLS com `permission denied for function nexfit_can_read_program`; nenhum dado foi retornado. Portanto, os 18 grants diretos não equivalem a leitura efetiva neste cenário. A revogação continua sendo um ajuste de menor privilégio, mas deve preservar explicitamente qualquer contrato de acesso público que o produto venha a exigir.

4. **Search path da função de limpeza:** `nexfit_cleanup_deleted_workout_activity()` não possui `proconfig` (search_path específico); portanto, o marcador de `20261127190000_fix_cleanup_function_search_path.sql` está ausente.
5. **Fork pessoal ainda não instalado:** `nexfit_fork_assigned_program(uuid)` e `training_programs_one_active_personal_fork_uidx` não existem em produção.
6. **Migrations de dados:** seed/consolidação de catálogo e reconciliação de identidades não podem ser consideradas aplicadas apenas pela presença de tabelas/colunas. Exigem comparação de linhas e snapshot anterior.

## Colisão de versões corrigida no repositório

Dois arquivos compartilhavam o prefixo `20261124000100`:

- `20261124000100_harden_public_schema_privileges.sql` (commit de 24/11 às 12:19 UTC)
- `20261124000100_optional_set_rpe_rir.sql` (commit de 24/11 às 17:05 UTC)

A migration de RPE/RIR foi renomeada para `20261124170544_optional_set_rpe_rir.sql`, seguindo o timestamp do commit e mantendo a ordem cronológica. O workflow agora rejeita prefixos duplicados ou fora do formato de 14 dígitos.

## Plano seguro de reconciliação

1. Obter um backup recuperável do banco e verificar o procedimento de restore em ambiente separado.
2. Capturar um snapshot read-only de tabelas, colunas, constraints, índices, funções, definições, ACLs, políticas, triggers, buckets e contagens dos dados sensíveis.
3. Para cada migration, comparar o SQL exato com o estado atual. Para as migrations 010, 016 e 017, comparar dados e FKs antes de qualquer decisão.
4. Reconciliar o tracker usando `supabase migration repair --status applied` somente para versões cuja execução integral esteja comprovada; nunca marcar uma migration parcialmente refletida como aplicada.
5. Tratar os grants de `anon`, os defaults de `supabase_admin` e o search_path como drift separado, com SQL revisado e teste em branch descartável antes de qualquer aplicação.
6. Depois de resolver o histórico, ensaiar a migration de fork em banco descartável com Auth/PostgREST e repetir o preflight de duplicidades.
7. Aplicar em produção somente com backup restaurável, rollback documentado e aprovação explícita.

## Inventário adicional para backup e recuperação (02/12/2026)

A organização Supabase está no plano Free; não presumir backup físico/PITR. O procedimento adotado é exportação lógica via CLI para armazenamento externo criptografado e restore local isolado, sem criar branch/projeto pago.

O inventário read-only complementar está em `supabase/operations/production-backup-inventory-readonly.md` e registra:
- PostgreSQL 17.11.0.011, projeto ACTIVE_HEALTHY.
- Extensões instaladas: pg_stat_statements, pgcrypto, plpgsql, supabase_vault e uuid-ossp.
- Contagens de referência: 5 auth.users, 11 programas, 46 sessões, 386 set logs, 197 itens do catálogo e 1 registro em storage.objects.
- Bucket `athlete-avatars` privado, limite 5 MiB, MIME JPEG/PNG/WebP.
- Nenhuma Edge Function listada na consulta.
- Findings Advisor atuais: 1 Leaked Password Protection, 44 RLS initplan, 11 SECURITY DEFINER executáveis por authenticated, 1 search_path mutável, 71 combinações de permissive policies, 20 FKs sem índice e 9 índices sem uso.

O runbook foi atualizado para `supabase db dump --db-url` nos três arquivos e conferido com a documentação oficial. O dump não inclui os bytes do Storage nem configurações Auth/plataforma. **Nenhum backup foi executado e nenhum dado foi exportado.**

## Ferramenta de inventário

`supabase/operations/audit_migration_history_readonly.sql` é somente leitura e lista marcadores por versão, além dos indicadores de grants, defaults, search_path e identidades nulas. Ele não altera o tracker nem o schema. A saída deve ser arquivada junto ao snapshot completo antes de qualquer reconciliação.

## Prévia adicional das migrations de dados

A prévia read-only da reconciliação de identidades (migration 017) foi executada com agregação, sem expor IDs individuais:

- 27 subworkouts elegíveis; 4 ainda apontam para uma identidade diferente da identidade canônica proposta.
- 216 exercícios elegíveis; 33 ainda apontam para uma identidade diferente da identidade canônica proposta.
- 0 subworkouts e 0 exercícios têm `identity_id` nulo.

Isso não autoriza executar a migration: exige snapshot das identidades atuais e revisão dos candidatos, pois a migration altera relações lógicas históricas mesmo sem apagar sessões ou séries.

Na consolidação de aliases (migration 016), a consulta encontrou 0 linhas e 0 referências para os aliases conhecidos (`leg45`, `legpress45grau`, `legpress45graus`, `agachamento`); os dois nomes canônicos esperados existem e têm 11 referências cada. O estado atual corresponde ao resultado esperado, mas não prova a origem/execução exata do SQL.

## Findings adicionais do Supabase Advisor

Consulta read-only `get_issues(type=all, severity=warning)` retornou:

- Leaked Password Protection desabilitado (1 finding).
- 44 ocorrências de Auth RLS Initialization Plan.
- 11 funções `SECURITY DEFINER` executáveis por `authenticated` via RPC; a intenção e os controles devem ser revisados função a função.
- 71 combinações de políticas permissivas para a mesma role/ação; políticas permissivas se combinam por OR.
- 1 função com search_path mutável: `nexfit_cleanup_deleted_workout_activity()`.

Esses findings foram registrados na [issue #541](https://github.com/jmike936/nexfit/issues/541). Não houve alteração de Auth, grants, funções ou policies. Não revogar EXECUTE nem consolidar policies em lote: primeiro classificar cada caso e criar testes equivalentes.

## Estado operacional

- Produção: somente leitura nesta auditoria.
- PR #540: draft; contém a migration de fork e testes efêmeros.
- PR #537: draft; depende do backend seguro da PR #540.
- Não executar `db push`, `migration repair` ou `apply_migration` em produção até concluir os passos acima.
