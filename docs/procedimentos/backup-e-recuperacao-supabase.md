# Procedimento de backup e recuperação do Supabase — NEXFIT

**Status:** procedimento documentado; nenhum backup foi executado por este documento.  
**Projeto:** NEXFIT Project (gzjikviceevnjjobhtrh).  
**Regra de segurança:** não aplicar migrations, DDL ou mudanças de política no projeto de produção enquanto não existir backup externo recuperável e teste de restauração aprovado.

**Plano da organização verificado:** Free. Portanto, não presumir disponibilidade de backups físicos/PITR do Supabase; o plano operacional é exportação lógica externa via CLI e restauração local isolada. Não criar projeto/branch pago para ensaio sem orçamento e aprovação explícitos.

## Por que o backup pelo Dashboard não é a única opção

O Supabase documenta exportação lógica com Supabase CLI (`db dump`) para projetos que precisam manter cópias fora da plataforma. O procedimento requer Supabase CLI, Docker e uma connection string obtida no painel Connect. Use a opção `--db-url` explicitamente: não use `--remote` neste procedimento. Prefira Session Pooler em redes sem IPv6. A CLI v3 passou a operar localmente por padrão e mudou confirmações de operações hospedadas; mantenha a CLI atualizada, confira `supabase --version` e leia `supabase db dump --help` antes de executar. O uso explícito de `--db-url` aponta o dump à conexão informada e não aplica migrations.

## Preparação local

1. Instalar Supabase CLI e Docker Desktop.
2. No painel Supabase, abrir Connect e copiar a connection string do banco. Não colar a senha no chat, no repositório ou em issue.
3. Executar o backup em computador/disco criptografado e reservar destino privado fora deste repositório público.
4. Abrir um terminal Bash e fornecer a connection string sem ecoá-la:

    read -rsp "Connection string do banco: " SUPABASE_DB_URL
    echo
    export SUPABASE_DB_URL
    umask 077
    BACKUP_DIR="$HOME/nexfit-backups/$(date -u +%Y%m%dT%H%M%SZ)"
    mkdir -p "$BACKUP_DIR"
    chmod 700 "$HOME/nexfit-backups" "$BACKUP_DIR"

## Exportação lógica do banco

Executar os três dumps separadamente:

    supabase db dump --db-url "$SUPABASE_DB_URL" -f "$BACKUP_DIR/roles.sql" --role-only
    supabase db dump --db-url "$SUPABASE_DB_URL" -f "$BACKUP_DIR/schema.sql"
    supabase db dump --db-url "$SUPABASE_DB_URL" -f "$BACKUP_DIR/data.sql" --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"
    sha256sum "$BACKUP_DIR/roles.sql" "$BACKUP_DIR/schema.sql" "$BACKUP_DIR/data.sql" > "$BACKUP_DIR/SHA256SUMS"
    unset SUPABASE_DB_URL

Não considerar sucesso apenas porque os comandos terminaram: conferir que os três arquivos existem, têm tamanho maior que zero e que os hashes podem ser verificados. Registrar também `supabase --version`; os comandos acima seguem a sintaxe da documentação oficial atual.

## Proteção e armazenamento

- Os dumps podem conter dados pessoais e credenciais derivadas. A documentação do Supabase alerta que data.sql pode incluir e-mails e hashes de senha de auth.users.
- **Nunca** adicionar os arquivos SQL, arquivos compactados ou cópias de dados ao repositório público jmike936/nexfit, mesmo temporariamente.
- Criptografar os arquivos antes de copiá-los para armazenamento externo privado; guardar a chave de descriptografia separadamente, em gerenciador de senhas.
- Manter pelo menos uma cópia fora da conta/projeto Supabase e verificar periodicamente a integridade dos hashes.
- Definir retenção e periodicidade compatíveis com a quantidade de dados que o projeto pode perder.

## O que o dump SQL não resolve sozinho

1. **Objetos do Storage:** os arquivos binários armazenados via Storage API não são incluídos no backup do banco. O banco contém metadados, não o conteúdo dos arquivos. O bucket privado athlete-avatars precisa de exportação separada dos objetos, preservando caminho, bucket e metadados necessários.
2. **Customizações em schemas gerenciados:** alterações próprias em auth e storage (por exemplo, policies ou triggers) devem ser conferidas contra as migrations versionadas do repositório. A documentação recomenda gerar/revisar o diff remoto para customizações nesses schemas; não assumir que o dump padrão recria todas as customizações.
3. **Configurações da plataforma:** Auth providers, chaves, settings, Realtime, Edge Functions, integrações e configurações do projeto precisam de inventário/exportação próprios.
4. **Criptografia:** se Vault ou criptografia de colunas estiverem em uso, a chave raiz do projeto precisa de procedimento próprio e seguro; os dumps não a contêm.
5. **Histórico de migrations:** se for necessário preservar o histórico supabase_migrations, exportá-lo separadamente conforme a documentação oficial.

## Teste obrigatório de recuperação

1. Restaurar primeiro em banco local descartável ou em um projeto Supabase novo e isolado. Nunca restaurar por cima da produção para testar.
2. Seguir a ordem documentada: roles, schema e data, usando psql --single-transaction --variable ON_ERROR_STOP=1 e o procedimento oficial de restauração.
3. Recriar/validar as customizações de auth e storage a partir das migrations revisadas.
4. Restaurar separadamente os objetos do bucket privado e validar que os caminhos e permissões correspondem ao inventário.
5. Conferir tabelas essenciais, contagens, RLS, policies, funções, triggers, login de teste e leitura/escrita autorizada no Storage.
6. Registrar data, versão da CLI, origem do backup, destino de teste, resultado e evidências sem segredos.

**Critério para liberar mudanças de produção:** os dumps existem fora do projeto, estão criptografados, os hashes foram verificados e a restauração em ambiente isolado foi concluída. Até lá, produção permanece sem migrations/DDL.

## Referências oficiais

- Supabase — Database Backups: https://supabase.com/docs/guides/platform/backups
- Supabase — Backup and Restore using the CLI: https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore
- Supabase — CLI v3: https://supabase.com/changelog/supabase-cli-v3
- Supabase — Automated backups using GitHub Actions: https://supabase.com/docs/guides/deployment/ci/backups
