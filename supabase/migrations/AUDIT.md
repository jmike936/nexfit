# Auditoria estática das migrações Supabase

Atualizada em 23/11/2026. Esta revisão inspeciona SQL, ordem de dependências, políticas e privilégios; **não substitui** validação em Supabase real. Nenhum SQL foi executado no banco de produção nesta tarefa.

## Classificação por arquivo

| Migração | Comportamento observado | Recomendação operacional |
|---|---|---|
| 001 activities schema | Tabela e índice com `IF NOT EXISTS`; políticas são removidas e recriadas. | Reexecutável no schema esperado; revisar drift de colunas separadamente. |
| 002 training core schema | Cria tabelas/índices condicionalmente, recria constraint e políticas, substitui funções. | Reexecutável no schema esperado, mas é a base de permissões. Não usar para “corrigir” banco divergente sem diff do schema. |
| 003 activities RLS isolation | Ativa e força RLS, remove todas as políticas existentes de `activities` e cria quatro políticas próprias. | Reexecutável, porém substitui integralmente políticas preexistentes da tabela. Conferir dependências externas antes de aplicar. |
| 004 program management policies | Substitui política de INSERT e duas funções RPC já definidas na migração 002. | Reexecutável; a versão final das funções é a deste arquivo. Revisar permissões e assinatura antes de alterar. |
| 005 workout edit policies | Remove e recria políticas de edição/exclusão. | Reexecutável; políticas permissivas podem se combinar por OR com outras políticas da mesma operação. Exige auditoria RLS conjunta. |
| 006 own program creation RPC | Substitui RPC própria e redefine grants. | Reexecutável; conferir assinatura e permissões. |
| 007 public program models | Adiciona colunas com `IF NOT EXISTS`, índice condicional, substitui política e função RPC. | Reexecutável no schema esperado. A política `programs_read` substitui a definida na 002. |
| 008 single pending version | Arquiva versões pendentes duplicadas, preservando a mais recente, e cria índice parcial único. | Reexecução tende a não alterar linhas já arquivadas; a primeira execução altera status e observações. Fazer prévia/backup e não tratar como DDL neutro. |
| 009 exercise catalog | Cria catálogo/índice, adiciona FK condicionalmente, semeia com `ON CONFLICT DO NOTHING` e vincula exercícios sem catálogo. | Reexecutável no schema esperado; não atualiza nomes/categorias já existentes do catálogo. |
| 010 exercise library seed | Recalcula nomes normalizados, redireciona referências de exercícios, remove linhas duplicadas do catálogo e recria índice único; semeia e vincula registros. | **Sensível a dados.** Não reexecutar automaticamente. Antes, mapear todas as FKs que apontam ao catálogo (não apenas `training_exercises.catalog_exercise_id`) e conferir prévia das duplicatas. |
| 011 exercise visual guidance | Adiciona colunas com `IF NOT EXISTS` e atualiza metadados de exercícios. | Reexecutável em geral; revisar o critério de preenchimento para preservar personalizações. |
| 012 stable training identities | Adiciona UUIDs de identidade com default e índices únicos por versão/subtreino. | Reexecutável se os índices puderem ser criados. Validar duplicidades existentes e impacto histórico antes da primeira aplicação. |
| 013 workout cancel policies | Em transação, substitui políticas de DELETE e concede permissões correspondentes. | Reexecutável; validar o escopo RLS e grants junto das demais políticas. |
| 014 private profile photo storage | Faz upsert do bucket (inclusive configurações) e substitui políticas de objetos. | Reexecutável, mas o upsert pode atualizar limites/MIME do bucket existente. Conferir configuração antes de aplicar. |
| 015 sync deleted workout activities | Substitui função e trigger. O SQL de instalação não apaga linhas; o trigger remove logs/sessão quando uma atividade Musculação vinculada é excluída. | Instalação reexecutável; comportamento de runtime é destrutivo e deve ser testado em ambiente isolado. |
| 016 unify exercise aliases | Em transação, redireciona exercícios para itens canônicos e exclui aliases do catálogo. | **Sensível a dados.** Verificar todas as referências/FKs do catálogo e prévia dos aliases antes da primeira execução. |
| 017 reconcile legacy workout identities | Em transação, atualiza identidades de treinos/exercícios com correspondência conservadora; não exclui sessões ou séries. | Operação de dados sensível. Requer backup, validação de candidatos e contagens antes/depois; não executar automaticamente em bancos existentes. |
| 018 exercise image library seed | Adiciona colunas condicionalmente e atualiza URLs/grupos musculares, preservando valores personalizados conforme os filtros. | Reexecutável em geral; conferir correspondências e URLs no banco de teste antes de aplicar em produção. |
| 20261202090000 personal program forks | Cria índice parcial único e substitui três RPCs `SECURITY DEFINER`; locks transacionais compartilhados serializam cópias por atleta/origem, retries retornam a cópia ativa e identidades/metadados são preservados. A confirmação de versão ignora somente a origem direta do fork. | DDL aditivo, mas a criação do índice exige prévia sem duplicidades ativas. Validar ACLs, ownership, categorias, idempotência e histórico em PostgreSQL efêmero e Supabase/PostgREST descartável antes de produção. Não copiar/mover sessões ou séries. |

## Dependências relevantes

- 002 depende de `auth.users` e cria o núcleo de treinamento; 003 depende de `activities` criada em 001.
- 004, 005, 006, 007 e 008 dependem das tabelas/funções do núcleo 002.
- 009 depende de `training_exercises`; 010 depende do catálogo e do vínculo criados em 009.
- 011 depende de catálogo e exercícios; 012 depende de subtreinos e exercícios.
- 013 depende de sessões e logs; 014 depende dos schemas de Storage do Supabase.
- 015 depende de `activities`, sessões/logs e do campo `activities.notes` com o marcador de sessão.
- 016 depende do catálogo e do vínculo de exercícios (009); 017 depende das identidades (012) e do catálogo (009); 018 depende do catálogo e dos exercícios; 019 depende das funções definidas em 002/007.

## Pontos transversais encontrados

1. **Funções substituídas em sequência:** 002 define `nexfit_confirm_program_version` e `nexfit_create_program_for_athlete`; 004 substitui ambas. 007 substitui a política `programs_read` criada em 002. A ordem não é intercambiável.
2. **RLS não deve ser auditado arquivo a arquivo isoladamente:** políticas permissivas para a mesma operação podem ser combinadas por OR. A presença de uma política restritiva num arquivo não garante, sozinha, isolamento final.
3. **Consolidação do catálogo:** 010 e 016 apagam linhas do catálogo após redirecionar `training_exercises`. É necessário inventariar todas as FKs/referências externas antes de aprovar uma execução em qualquer banco com dados.
4. **Identidades históricas:** 017 altera chaves de identidade, mas não as sessões/séries. Rollback automático pode romper a continuidade do histórico; preservar snapshot das identidades anteriores para eventual reversão controlada.
5. **Trigger de exclusão:** 015 instala uma rotina que apaga séries e sessão vinculadas quando a atividade relacionada é excluída. Testar o fluxo de exclusão e as garantias de propriedade antes de habilitar em produção.
6. **Privilégios SECURITY DEFINER:** 002/007 deixavam `nexfit_can_manage_program`, `nexfit_can_read_program` e `nexfit_request_access_by_email` executáveis por PUBLIC por padrão. A migração 019 restringe execução a `authenticated` e `service_role`; validar integrações antes de aplicá-la em projeto existente.
7. **Storage:** 014 cria políticas específicas de avatar, mas não remove outras políticas permissivas preexistentes de `storage.objects`. O teste efêmero verifica somente as quatro políticas NEXFIT e não prova ausência de políticas adicionais no projeto Supabase real.

## Política de aplicação e rollback

- Em banco existente, conferir o histórico de execução e aplicar somente migrações ainda não aplicadas; a cópia versionada não prova que o SQL original deixou de ser executado.
- Não reexecutar automaticamente 008, 010, 016 ou 017 em produção. Para 010/016/017, exigir backup e prévia específica.
- Preferir rollback por reversão do código consumidor e manutenção de colunas/tabelas aditivas. Não remover dados, aliases, identidades, colunas ou relações como rollback genérico.
- Antes de um executor automático, criar testes de reprodução do zero em PostgreSQL/Supabase descartável, testar reexecução, conferir FKs, validar políticas com usuários distintos e comparar contagens de sessões/séries.
- A migration 20261202090000 usa advisory locks e índice parcial para serializar cópias. Os contratos SQL cobrem retries, autorização, identidades e histórico; o workflow também valida a RPC via PostgREST descartável com JWT simulado e duas conexões PostgreSQL simultâneas concorrendo entre as RPCs pública e atribuída para a mesma origem e entre duas origens públicas na mesma categoria. Integração com Supabase Auth gerenciado ainda precisa de validação adicional.
- Esta auditoria não declara a sequência pronta para execução automática nem valida a segurança completa do RLS.


## Atualização de reconciliação — 02/12/2026

A sequência agora contém 27 migrations SQL com prefixos únicos de 14 dígitos. A colisão anterior entre `20261124000100_harden_public_schema_privileges.sql` e RPE/RIR foi corrigida; RPE/RIR passou a `20261124170544_optional_set_rpe_rir.sql`. O CI valida unicidade dos prefixos, instalação do zero e reaplicação.

A auditoria read-only do projeto real e a prévia de dados estão em [production-migration-history-reconciliation.md](../operations/production-migration-history-reconciliation.md). O tracker remoto registra somente as versões `20261127173903` e `20261127174607`. Marcadores de várias etapas anteriores existem, mas isso não prova execução integral do SQL nem proveniência dos backfills.

Divergências verificadas no banco:
- 18 tabelas públicas ainda concedem SELECT a `anon`; RLS está habilitado, mas o estado diverge do hardening versionado.
- O default ACL de funções de `supabase_admin` ainda contém EXECUTE para `anon` e `authenticated`.
- `nexfit_cleanup_deleted_workout_activity()` continua sem search_path fixo.
- A prévia da migration 017 encontrou 4 subworkouts e 33 exercícios elegíveis com identity_id diferente da identidade canônica proposta.
- A migration de fork pessoal ainda não está aplicada.

Não marcar migrations como aplicadas apenas com base nesses marcadores. Não executar `db push`, `migration repair` ou backfills em produção sem snapshot completo, backup restaurável, ensaio de restore e revisão migration-by-migration. Nenhuma escrita foi feita no banco durante esta auditoria.
