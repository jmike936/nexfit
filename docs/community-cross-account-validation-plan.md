# NEXFIT Community — plano de validação cross-account

**Status:** plano de testes; não é evidência de que a autorização já funciona.
**Ambiente permitido:** projeto Supabase descartável e isolado, com Auth, PostgREST e Storage reais.
**Proibido:** executar este roteiro contra produção, usar contas/dados reais ou considerar mocks como aprovação de segurança.
**Pré-condições bloqueantes:** backup lógico externo restaurável, restauração isolada comprovada e reconciliação da issue #542 antes de qualquer mudança no projeto de produção.

## 1. Objetivo e limites

Transformar a matriz do contrato de autorização da Comunidade em um protocolo reproduzível para demonstrar isolamento entre atletas e revogação de acesso.

O plano valida comportamento do servidor. Testes de interface, doubles locais, fixtures em memória e verificações estáticas podem detectar regressões, mas **não** provam RLS, autorização PostgREST, isolamento de Storage ou revogação de credenciais/URLs.

Nenhuma tabela, RPC, endpoint, policy, bucket ou regra de produto é presumida por este documento. Antes da execução, mapear cada caso para os recursos e contratos efetivamente aprovados. Se um recurso ainda não existir, registrar como não implementado — não criar estrutura ad hoc durante o teste.

## 2. Ambiente e identidades sintéticas

Criar um projeto Supabase de teste separado do projeto de produção, sem compartilhamento de banco, Storage, chaves, usuários ou URLs assinadas. Restringir acesso administrativo e registrar a versão exata do schema e das migrations testadas.

Usar três identidades Auth independentes:

| Identidade | Papel no cenário | Dados sintéticos |
|---|---|---|
| Atleta A | autor/titular | atividade concluída própria e publicação |
| Atleta B | seguidor/terceiro | solicitação de follow e tentativas de acesso |
| Atleta C | terceiro não relacionado/bloqueado | tentativas diretas e cenários de bloqueio |

Preparar também uma atividade não concluída de A, uma atividade de B e uma publicação privada de A. Os IDs devem ser gerados no próprio ambiente de teste; nunca copiar IDs de produção. Usar conteúdo textual inofensivo e mídia sintética sem EXIF/GPS.

Cada requisição autenticada deve usar a sessão/token da identidade correspondente. Não usar service_role para representar um atleta: isso contorna RLS e invalida a evidência do teste. Operações administrativas de preparação e limpeza devem ficar separadas dos passos de autorização e ter trilha explícita.

## 3. Matriz executável

Para cada linha, registrar: identidade, método/rota/recurso efetivamente testado, status HTTP, corpo retornado (com segredos removidos), linhas/objetos afetados, timestamp e resultado esperado. A resposta não deve revelar a existência de recursos privados por mensagens, contagens ou diferenças evitáveis.

| ID | Preparação e ação | Resultado obrigatório |
|---|---|---|
| CA-01 | A consulta a própria publicação | Permitido conforme estado e visibilidade |
| CA-02 | B consulta a publicação privada de A por feed e por ID direto | Negado/omitido; nenhum campo ou confirmação de existência |
| CA-03 | C tenta a mesma leitura por feed, busca, perfil e ID direto | Negado/omitido em todas as superfícies |
| CA-04 | B com follow pendente consulta post followers | Negado |
| CA-05 | B com follow aprovado e sem bloqueio consulta post followers | Permitido somente enquanto a relação continuar aprovada |
| CA-06 | A revoga o follow aprovado; B repete leitura e paginação | Acesso revogado na próxima requisição |
| CA-07 | A bloqueia B; B tenta post público e post followers por todos os caminhos | Negado; bloqueio prevalece sobre visibilidade |
| CA-08 | B bloqueia A; A tenta consultar/interagir com recursos protegidos de B | Resultado bilateral conforme contrato, sem bypass por interação |
| CA-09 | A tenta criar publicação vinculada à atividade de B | Negado; nenhum registro parcial |
| CA-10 | A tenta publicar atividade própria não concluída | Negado; nenhum registro parcial |
| CA-11 | A cria publicação elegível e reduz visibilidade | Após confirmação, B/C não recebem conteúdo revogado em nova leitura |
| CA-12 | B reutiliza cursor obtido antes de revogação/bloqueio | Nenhum item que deixou de ser autorizado é retornado |
| CA-13 | B abre notificação antiga após revogação | Conteúdo não é revelado; resposta neutra |
| CA-14 | B reutiliza URL de mídia obtida antes da revogação | Acesso negado/expirado após o mecanismo de revogação definido |
| CA-15 | A exclui a atividade de origem | Publicação derivada deixa de ser servida; histórico privado remanescente segue sua política própria |
| CA-16 | Publicação passa a moderated_hidden ou removed | Ausente de feed, perfil, busca, contagens, previews e novas interações |
| CA-17 | B tenta criar reação/comentário em publicação inacessível | Negado, sem escrita residual |
| CA-18 | B tenta alterar/excluir publicação de A trocando IDs no payload | Negado; estado original inalterado |
| CA-19 | Caption contém HTML/script como texto | Texto escapado ou entrada rejeitada; nenhuma execução/injeção |
| CA-20 | Cliente consulta diretamente Storage usando sessão de B/C | Sem acesso a objetos privados de A; política não depende da UI |

Os casos de mídia/notificação/cursor devem ser executados somente se esses recursos existirem no ambiente. Caso contrário, marcar **não implementado / bloqueador de beta**, não aprovado.

## 4. Sequência de revogação

Executar e capturar evidência separadamente para cada gatilho:

1. B perde aprovação de follow.
2. A reduz visibilidade de public para followers e depois para private.
3. A bloqueia B; repetir com B bloqueando A.
4. A remove a publicação.
5. A exclui a atividade de origem.

Em cada etapa, repetir leituras por feed, perfil, busca, ID direto, paginação, notificação e mídia quando disponíveis. Reutilizar os mesmos cursores, IDs e URLs emitidos antes da revogação. Uma nova sessão não deve ser requisito para que a autorização atualizada passe a valer.

Registrar separadamente:
- **Autorização de novas requisições:** deve refletir a política atual.
- **Cache controlado pelo servidor/CDN:** deve ser invalidado ou revalidado.
- **Cópias já visualizadas/baixadas pelo usuário:** não podem ser apagadas remotamente; a interface não deve prometer isso.

## 5. Integridade e ausência de efeitos colaterais

Antes e depois de cada tentativa negativa, comparar o estado relevante no ambiente isolado. Uma resposta HTTP de erro não basta se houve gravação parcial.

Critérios:
- tentativas negadas não criam publicações, follows, reações, comentários, notificações ou objetos de Storage;
- tentativa de B/C não altera dados de A;
- publicação/remoção social não altera a atividade original, sessões ou séries;
- falhas e retries não duplicam efeitos;
- limpeza das fixtures remove somente os registros sintéticos criados pelo próprio teste.

## 6. Evidências e aprovação

Manter um relatório por execução contendo:
- identificador do projeto isolado (sem credenciais), região e data;
- commit, migrations e versão do schema sob teste;
- versão/configuração de Auth, PostgREST e Storage relevante;
- IDs sintéticos A/B/C e mapa de recursos usados;
- resultado de cada caso, request/response sanitizados e evidência do estado antes/depois;
- casos não executáveis, recursos ausentes e desvios;
- revisão independente de segurança e aprovação do responsável pelo produto.

**Aprovação exige 100% dos casos aplicáveis aprovados**, nenhum vazamento cross-account, nenhuma escrita parcial em tentativa negada e nenhum caminho alternativo que contorne a autorização. Falha ou ausência de evidência mantém a funcionalidade fora do beta.

Não incluir tokens, service keys, URLs assinadas ativas, e-mails reais, dados pessoais ou dumps de produção em commits, logs ou artefatos de CI.

## 7. Limpeza e repetibilidade

Executar limpeza somente no projeto descartável e somente para IDs sintéticos registrados pelo teste. Reexecutar o roteiro a partir de estado conhecido; não reutilizar banco parcialmente contaminado sem reset controlado. Guardar evidências sanitizadas fora do repositório quando contiverem detalhes operacionais sensíveis.

## 8. Relação com os gates do projeto

Este plano complementa, mas não substitui:
- o contrato de autorização e modelo de ameaças da Comunidade;
- o backup lógico externo e o ensaio de restauração isolada;
- a reconciliação migration-by-migration da issue #542;
- a revisão de RLS, grants, funções privilegiadas, Storage, cache e jobs;
- a aprovação explícita antes de qualquer mudança em produção.

**Estado atual:** a Comunidade continua sendo uma prévia local demonstrativa. Este documento não implementa backend, não prova autorização real e não autoriza deploy, migrations ou operações no Supabase.
