# Inventário read-only para backup e restauração — produção NEXFIT

**Data da coleta original:** 2026-12-02 UTC; **tracker rechecado:** 2026-12-09 UTC  
**Projeto:** `gzjikviceevnjjobhtrh` — região `us-east-2`  
**PostgreSQL:** `17.11.0.011`  
**Método:** consultas somente leitura via Supabase MCP. Nenhuma exportação, restauração ou escrita foi executada.

## Estado do projeto

- Projeto reportado como `ACTIVE_HEALTHY`.
- Organização no plano `Free`; não presumir backup físico/PITR disponível. O caminho documentado é dump lógico externo via CLI e restore local isolado. Não criar branch/projeto pago sem orçamento e aprovação explícitos.
- O tracker `supabase_migrations.schema_migrations` foi rechecado em 2026-12-09 e contém 20 versões (lista completa no relatório `production-migration-history-reconciliation.md`).
- A main contém 47 arquivos SQL de migration. A diferença literal de versões não prova ausência de efeitos; permanece necessária reconciliação arquivo a arquivo.
- Edge Functions listadas pelo projeto: nenhuma.
- Extensões instaladas:
  - `pg_stat_statements 1.11`
  - `pgcrypto 1.3`
  - `plpgsql 1.0`
  - `supabase_vault 0.3.1`
  - `uuid-ossp 1.1`

## Contagens de referência

As contagens abaixo foram obtidas com SELECT COUNT(*) em 2026-12-02. Recoletar imediatamente antes do backup e comparar após restore; não são um substituto para hashes ou validação relacional.

| Relação | Linhas |
|---|---:|
| auth.users | 5 |
| auth.identities | 5 |
| auth.sessions | 8 |
| public.activities | 32 |
| public.training_programs | 11 |
| public.training_program_versions | 18 |
| public.training_subworkouts | 50 |
| public.training_exercises | 361 |
| public.training_sessions | 46 |
| public.training_set_logs | 386 |
| public.training_exercise_catalog | 197 |
| storage.objects | 1 |

## Supabase Storage

Um bucket foi encontrado:

- Nome: `athlete-avatars`
- Visibilidade: privado (`public=false`)
- Limite: 5 MiB por objeto
- MIME types permitidos: JPEG, PNG e WebP
- `storage.objects` continha 1 registro na coleta.

O dump SQL não contém os bytes dos arquivos. Exportar o objeto separadamente pela Storage API, validar caminho/tamanho/MIME/hash e preservar a configuração privada do bucket. Não colocar os arquivos nem URLs assinadas no repositório ou em issues.

## Auth e configurações da plataforma

- O Advisor reporta Leaked Password Protection desabilitado. A documentação oficial limita esse recurso ao plano Pro ou superior; a organização está no Free. Tratar como limitação do plano, sem upgrade automático ou mudança de configuração.
- A configuração efetiva de provedores, SMTP, URLs de redirect, MFA, rate limits, templates de e-mail, chaves/JWT e demais parâmetros de Auth não foi exportada por esta auditoria.
- Não alterar Auth settings neste passo. Antes de ativar Leaked Password Protection, validar o fluxo de cadastro, redefinição de senha e suporte aos usuários.
- Não foram encontrados Edge Functions pelo inventário do projeto; confirmar novamente no momento do backup.

## Findings de segurança ainda abertos

A consulta de Advisor com severidade warning reporta:
- 1 finding: Leaked Password Protection desabilitado.
- 11 funções SECURITY DEFINER executáveis por `authenticated`; revisar uma por uma, sem revogação em massa.
- 1 função com `search_path` mutável: `public.nexfit_cleanup_deleted_workout_activity`.

A reconciliação também documenta 18 tabelas públicas com grant SELECT para `anon` e default ACL de funções do papel `supabase_admin` a resolver por procedimento autorizado. Nenhuma mudança foi feita.

## Critérios antes de qualquer alteração em produção

1. Exportar roles, schema e data com a sintaxe atual documentada de `supabase db dump --db-url`; registrar versão da CLI e hashes SHA-256.
2. Exportar separadamente os objetos do bucket e inventariar configurações Auth/Storage/Realtime/Edge Functions.
3. Restaurar em ambiente isolado compatível com PostgreSQL 17 e Supabase Auth/PostgREST.
4. Comparar contagens, extensões, owners, grants, policies, funções, triggers, migrations e hashes dos objetos.
5. Reexecutar testes RLS/PostgREST e Supabase Advisors no ambiente restaurado.
6. Documentar rollback e obter aprovação explícita antes de qualquer DDL/DML ou migration repair em produção.

**Status:** inventário de contagens/Storage/Auth coletado originalmente em 02/12 e tracker rechecado em 09/12 (20 versões). Backup ainda não executado; restore ainda não ensaiado; produção sem alterações. Recoletar todas as contagens imediatamente antes do backup.
