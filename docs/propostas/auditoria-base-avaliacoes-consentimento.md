# Linha de base de segurança para avaliações físicas e consentimentos

**Escopo desta revisão:** auditoria estática dos arquivos versionados em `supabase/migrations/`, dos testes em `tests/sql/` e do workflow de PostgreSQL efêmero. Não houve conexão, consulta ou alteração no projeto Supabase real. As conclusões abaixo descrevem o repositório em `main` na revisão desta proposta; não são uma certificação do estado atual do banco remoto.

## 1. Objetos existentes que afetam o desenho

### Vínculo atleta–profissional

A migração `20261122000200_training_core_schema.sql` cria `public.athlete_professional_access` com:

- `athlete_id` e `professional_id` referenciando `auth.users`;
- flags `can_view_history` e `can_manage_programs`;
- estados `pending`, `active` e `revoked`;
- unicidade por par atleta/profissional.

Esse objeto representa o vínculo e permissões de treino/histórico existentes. Não deve ser convertido em consentimento antropométrico, nem suas flags devem autorizar medidas, testes, fotos de progresso ou saúde. O consentimento sensível precisa ser aditivo e ter chave própria por atleta, profissional, categoria e finalidade.

A RPC `nexfit_request_access_by_email` cria/atualiza um pedido de vínculo pendente. Portanto, solicitar vínculo não é concessão de acesso sensível. A aprovação do vínculo também não deve criar consentimentos implícitos.

### Histórico de treinos e helpers

As políticas de `training_sessions` e `training_set_logs` permitem leitura profissional conforme vínculo ativo e `can_view_history`. As funções `nexfit_can_read_program` e `nexfit_can_manage_program` respondem perguntas sobre programas de treino, não sobre avaliações físicas.

**Regra de implementação:** não reutilizar essas policies/helpers em tabelas de medidas. Uma policy permissiva adicional pode ampliar o acesso por combinação OR com policies existentes; a revisão precisa inventariar todas as policies da tabela, não apenas a nova policy.

### Auditoria existente

`training_audit_events` é uma trilha genérica relacionada a treinos, com coluna `details jsonb`. Ela não deve receber valores de medidas, notas clínicas, conteúdo de fotos, URLs assinadas ou snapshots de avaliações. A proposta de avaliações requer eventos próprios, mínimos e append-only, sem payload sensível, com retenção e acesso definidos separadamente.

### Storage existente

A migração `20261122001400_private_profile_photo_storage.sql` configura o bucket privado `athlete-avatars` e policies por pasta do próprio usuário. Fotos de progresso não são avatares: devem usar bucket privado separado, política de autorização própria e paths sem identificadores previsíveis.

A migração de avatar substitui quatro policies nomeadas, mas não remove automaticamente outras policies que possam existir em `storage.objects`. Como policies permissivas podem se combinar por OR, a implantação futura deve inspecionar o inventário completo do Storage no ambiente-alvo.

## 2. Endurecimento de privilégios já representado no repositório

As migrações `20261123001900_harden_rls_helper_function_grants.sql` e `20261124000100_harden_public_schema_privileges.sql` restringem execução de helpers/RPCs, removem privilégios de tabela de `anon` e endurecem privilégios padrão de funções.

Ao introduzir novas RPCs para consentimento:

- não presumir que `EXECUTE` deve ser público;
- declarar explicitamente os grants mínimos depois de validar o corpo da função;
- evitar `SECURITY DEFINER` quando `SECURITY INVOKER` e RLS forem suficientes;
- se `SECURITY DEFINER` for indispensável, manter a função fora do schema exposto quando possível, validar `auth.uid()` internamente e fixar `search_path`;
- testar ACL efetiva, incluindo privilégios herdados de `PUBLIC`, `anon` e defaults do proprietário.

O modelo não deve confiar em claims de `user_metadata` para decisões de autorização, pois esse metadado é editável pelo próprio usuário. A identidade do ator deve vir da sessão autenticada e das relações persistidas no servidor.

## 3. O que a suíte atual cobre — e o que ainda não cobre

O workflow `.github/workflows/validate-supabase-migrations.yml` sobe PostgreSQL 16 descartável, instala uma camada mínima de compatibilidade (`tests/sql/supabase-bootstrap.sql`), aplica e reaplica as migrações, e executa testes de isolamento RLS, inventário de policies, ACL de funções e Storage de avatares.

Isso fornece uma base útil para os testes de avaliação, mas não prova equivalência completa com Supabase gerenciado. O próprio README das migrações ressalta que o harness não reproduz integralmente Auth, PostgREST, Storage gerenciado, permissões padrão e todos os fluxos reais.

Antes de habilitar a persistência de avaliações, a suíte deve ganhar fixtures e testes específicos para:

1. atleta proprietário lê, cria, edita e exclui suas próprias avaliações;
2. outro atleta não lê nem altera registros, mesmo conhecendo UUIDs;
3. profissional sem vínculo não acessa medidas por tabela, view, RPC ou Storage;
4. vínculo ativo sem consentimento continua sem acesso sensível;
5. consentimento de uma categoria não autoriza outra categoria;
6. consentimento ao profissional A não autoriza profissional B;
7. consentimento revogado bloqueia novas leituras, RPCs, downloads e sincronizações;
8. vínculo revogado bloqueia acesso ainda que exista concessão histórica;
9. profissional não consegue criar, reativar, transferir ou revogar consentimento em nome do atleta;
10. alterações de `athlete_id`, `professional_id`, categoria ou finalidade não permitem escalada via UPDATE;
11. `anon` não acessa tabelas, funções ou objetos sensíveis;
12. retries/offline e troca de conta não cruzam proprietários nem duplicam concessões/eventos.

Os testes devem verificar resultados negativos (zero linhas/negação) e positivos (o proprietário e o destinatário autorizado conseguem o acesso esperado). Também devem verificar policies antigas/permissivas, grants diretos, privilégios herdados, views, funções e Storage.

## 4. Requisitos de desenho antes da primeira migration

- Separar concessão atual de histórico de eventos; não sobrescrever concessões antigas ao revogar.
- Índice parcial único para impedir duas concessões ativas equivalentes para o mesmo atleta, profissional, categoria e finalidade.
- Guardar versão da política/finalidade aceita, ator e timestamp de concessão/revogação.
- Fazer a autorização no banco/servidor em cada caminho de leitura, RPC e Storage; a interface nunca é a fronteira de segurança.
- A autorização profissional exige simultaneamente vínculo ativo e consentimento ativo específico.
- Revogação deve bloquear novas operações imediatamente. URLs assinadas já emitidas não podem ser recolhidas; TTL curto e aviso transparente são obrigatórios.
- Fotos de progresso ficam em bucket distinto de avatar, privado e sem URL pública permanente.
- Eventos de auditoria registram ator, atleta, profissional, categoria, ação, referência e instante; não copiam medidas, notas clínicas, URLs assinadas ou bytes de arquivos.
- Definir retenção, exportação, exclusão, finalidade e tratamento de dados derivados antes de implementar.

## 5. Observação operacional sobre a cadeia de migrações

O diretório contém duas migrações com o mesmo prefixo temporal `20261124000100`: `harden_public_schema_privileges` e `optional_set_rpe_rir`. O workflow atual aplica arquivos por nome lexicográfico, mas ferramentas de migração que identificam versões apenas pelo prefixo podem tratar esse par como colisão. Antes de adotar Supabase CLI como executor ou criar a próxima migration, verificar o histórico real e definir uma estratégia de compatibilidade sem renomear/reaplicar migrations já executadas.

## 6. Decisão e próximos passos

Esta auditoria não aprova nem implementa schema. A sequência segura permanece:

1. fechar finalidade, retenção, exportação e exclusão;
2. validar o catálogo de métricas e os parâmetros de cada protocolo com profissional habilitado;
3. implementar fixtures PostgreSQL sintéticas para consentimento e isolamento;
4. revisar a cadeia de migrações e as policies completas;
5. testar em ambiente descartável com Auth/Storage equivalentes ao máximo possível;
6. obter aprovação explícita antes de qualquer mudança no Supabase real.

**Estado:** documentação de linha de base somente. Nenhuma migration, tabela, policy, grant, bucket, consentimento, dado ou configuração Supabase foi criada, consultada ou alterada nesta entrega.
