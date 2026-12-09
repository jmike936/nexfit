# NEXFIT Community — contrato de autorização e modelo de ameaças

**Status:** especificação de projeto; não autoriza implementação, publicação de dados reais ou alterações no Supabase.
**Escopo:** completar o contrato de produto da Comunidade antes de qualquer schema/API.
**Dependências bloqueantes:** backup lógico restaurável, ensaio de restauração isolada e reconciliação da issue #542.

## 1. Limites e invariantes

- O histórico de treinos e atividades continua sendo a fonte privada original. Uma publicação é uma projeção social opcional, nunca o registro de origem.
- Concluir ou importar uma atividade não publica nada automaticamente.
- Somente atividades concluídas e pertencentes ao atleta autenticado podem originar uma publicação.
- A autorização sobre a atividade de origem é revalidada em toda criação, edição e leitura da publicação. Não basta validar apenas no momento da publicação.
- O payload social usa allowlist explícita de campos; nunca serializa o objeto completo de atividade, sessão, programa ou séries.
- Alterar ou remover uma publicação nunca altera, move ou exclui a atividade original, sessões ou séries.
- A visibilidade inicial é privada até que o atleta escolha explicitamente outra opção.
- Bloqueio tem precedência sobre qualquer visibilidade, vínculo, interação, busca, contagem, notificação ou cache.

## 2. Ciclo de vida da publicação

Estados permitidos:

| Estado | Significado | Feed/perfil | Interações e notificações |
|---|---|---|---|
| `draft` | Rascunho do autor, ainda não publicado | Somente autor pode consultar | Não permite reação, comentário ou notificação social |
| `published` | Publicação ativa e autorizada | Visibilidade é reavaliada em cada leitura | Permitidas apenas a usuários que ainda podem ver a publicação |
| `moderated_hidden` | Ocultada por moderação ou revisão | Não aparece em feed, perfil, busca, contagens públicas ou previews | Interações novas bloqueadas; notificações pendentes suprimidas |
| `removed` | Removida pelo autor ou moderador | Não aparece em superfícies sociais | Interações revogadas; sem restauração automática |

Transições:
- `draft -> published`: exige ação explícita do autor, escolha explícita de visibilidade e nova validação de propriedade/eligibilidade da origem.
- `published -> moderated_hidden`: ação de moderação ou regra de segurança documentada; registrar motivo interno e trilha de auditoria.
- `published -> removed`: remoção pelo autor ou moderador; a remoção é terminal no MVP.
- `moderated_hidden -> published`: somente decisão explícita de moderação após revisão; revalidar origem, visibilidade e bloqueios antes de republicar.
- `draft -> removed`: descarte do rascunho.
- Não permitir transições de `removed` para qualquer outro estado.

Todas as superfícies derivadas (feed, perfil, busca, contagens, notificações, prévias e mídia) devem filtrar os estados não visíveis no servidor. Não manter contagens ou resultados em cache que revelem a existência de conteúdo oculto/removido.

## 3. Mudança de visibilidade e revogação

Visibilidades:
- `private`: somente o autor.
- `followers`: autor e seguidores aprovados, ativos e não bloqueados.
- `public`: usuários autorizados conforme a política do MVP; acesso anônimo permanece desabilitado no primeiro lançamento.

Ao reduzir a visibilidade (public -> followers/private ou followers -> private):
1. Persistir a nova política como fonte de verdade antes de responder sucesso.
2. Invalidar caches de feed, perfil, busca, contagens e previews.
3. Revalidar autorização em cada leitura e em cada página subsequente.
4. Revogar ou deixar de servir URLs de mídia previamente emitidas; preferir URLs curtas e assinadas, verificadas contra a publicação atual.
5. Suprimir notificações pendentes que não sejam mais autorizadas.
6. Remover interações e contagens de superfícies de quem perdeu acesso, sem apagar o histórico legítimo do autor.
7. Não confiar em cópias locais, IDs ou cursores fornecidos pelo cliente como prova de autorização.

A redução de visibilidade deve ter efeito imediato do ponto de vista da API. Conteúdo que um usuário já visualizou ou capturou não pode ser tecnicamente apagado do dispositivo dele; a interface não deve prometer isso.

## 4. Relacionamento de seguir e perfis privados

Estados do relacionamento:
- `pending`: solicitação enviada, sem acesso ao conteúdo de seguidores.
- `approved`: acesso permitido somente se não houver bloqueio e a publicação estiver em `followers`.
- `rejected`: solicitação recusada; sem acesso.
- `cancelled`: solicitação cancelada por quem solicitou ou revogada por regra de segurança; sem acesso.

Transições válidas:
- `pending -> approved | rejected | cancelled`.
- `approved -> cancelled` (deixar de seguir, remoção pelo titular do perfil ou bloqueio).
- `rejected -> pending` somente por nova solicitação iniciada pelo solicitante, respeitando rate limit e cooldown.
- Bloquear qualquer direção encerra a relação aprovada e cancela solicitações pendentes entre os dois atletas. Desbloquear não restaura vínculo nem solicitação anterior.

A existência de uma conta privada não deve ser revelada a terceiros por mensagens diferentes, busca, sugestões ou erros observáveis. Respostas a solicitações devem evitar confirmação de cadastro.

## 5. Elegibilidade e vínculo com a origem

- A origem deve pertencer ao atleta autenticado e estar concluída.
- Treinos em andamento, descartados, cancelados, importações pendentes ou registros de terceiros não são elegíveis.
- Revalidar ownership, estado concluído e existência da origem no servidor em toda operação relevante.
- Se a origem for editada, reprocessar a projeção com allowlist e autorização atual; não assumir que campos anteriormente permitidos continuam válidos.
- Se a origem for apagada, a publicação vinculada deve ser removida ou ocultada imediatamente, sem recriar ou reter uma cópia autônoma dos dados da atividade.
- A publicação não deve impedir a exclusão legítima da atividade de origem.

## 6. Exclusão, denúncias e retenção

- Exclusão da atividade de origem: remover/ocultar a publicação derivada, invalidar caches e mídia e suprimir notificações pendentes. Preservar apenas metadados mínimos de auditoria quando houver base e prazo de retenção documentados.
- Encerramento da conta: retirar imediatamente publicações e perfil das superfícies sociais; aplicar política documentada de exclusão/anonimização e retenção legal mínima. Não manter dados esportivos identificáveis em feed.
- Denúncia confirmada: ocultar conteúdo conforme política de moderação, preservar somente evidências estritamente necessárias em área restrita e com prazo definido; não expor identidade do denunciante ao denunciado.
- Denúncia não confirmada: não tornar o conteúdo público automaticamente se houver outra razão de moderação ou bloqueio; registrar decisão e permitir revisão conforme política.
- Remoção não deve apagar a atividade privada original nem sessões/séries.
- Definir prazos de retenção e processo de apelação antes do beta; não deixar retenção indefinida por conveniência técnica.

## 7. Paginação, busca, contagens e notificações

- Cursor é apenas posição de navegação, nunca credencial ou autorização.
- Cada página reavalia visibilidade, estado do post, relacionamento de follow e bloqueios no momento da consulta.
- Alterações de visibilidade, follow ou bloqueio entre páginas podem remover itens da sequência; o servidor deve preferir omissão segura a retornar conteúdo revogado.
- Busca, autocomplete, recomendações e contagens devem aplicar a mesma regra de autorização do feed; não revelar existência de posts ou perfis privados.
- Notificações são ponteiros, não cópias do conteúdo. Ao abrir, revalidar autorização e retornar resposta neutra se o conteúdo não estiver mais acessível.
- Bloqueio deve invalidar notificações, previews, reações e comentários dos dois lados, sem depender de atualização do cliente.

## 8. Modelo de ameaças

### Ativos a proteger
- Histórico de atividades, sessões, séries e programas.
- Identidade, preferências de privacidade e relações de follow.
- Publicações, captions, reações e denúncias.
- Tokens/URLs de mídia e notificações.
- Dados sensíveis excluídos do escopo social (peso, medidas, sono, HRV, SpO2, frequência cardíaca detalhada, notas privadas e localização precisa).

### Atores e cenários de abuso
- Usuário autenticado tentando consultar IDs de posts/perfis de terceiros por API direta.
- Seguidor que perde aprovação ou é bloqueado e tenta reutilizar cache, URL de mídia, cursor ou notificação antiga.
- Autor que tenta publicar atividade alheia, não concluída ou já apagada.
- Usuário que automatiza follows, reações, denúncias ou publicações para gerar spam/assédio.
- Atacante que injeta HTML/script em caption, nome ou conteúdo de denúncia.
- Moderador ou operador com acesso excessivo a dados de denúncia ou conteúdo privado.
- Cliente desatualizado que mantém conteúdo revogado em cache local.

### Fronteiras de confiança
- Navegador/PWA é ambiente não confiável; controles de interface não são autorização.
- API/PostgREST e funções do servidor devem validar identidade, propriedade e visibilidade em toda operação.
- Banco/RLS deve aplicar isolamento por usuário e negar por padrão.
- Storage deve ser privado; URL assinada não substitui autorização atual nem deve ter duração longa.
- Jobs/notificações/cache são consumidores não confiáveis de snapshots antigos e devem revalidar permissões.

### Controles obrigatórios antes de beta
- RLS/API deny-by-default e testes negativos cross-account para todos os recursos.
- Rate limits por ator e ação, idempotência e prevenção de spam.
- Sanitização/escape de conteúdo e limites de tamanho.
- Auditoria restrita para ações de moderação e mudanças de visibilidade.
- Revisão de permissões de operadores e separação de identidade do denunciante.
- Revalidação de autorização em feed, busca, contagens, mídia, cursores e notificações.
- Testes de revogação após block, unfollow, mudança de visibilidade, exclusão da origem e encerramento de conta.

## 9. Matriz mínima de testes de autorização

| Cenário | Resultado esperado |
|---|---|
| Autor lê/edita publicação própria publicada | Permitido, dentro da visibilidade e estado |
| Outro atleta lê publicação privada | Negado, sem revelar existência |
| Seguidor aprovado lê post followers | Permitido somente enquanto aprovado e não bloqueado |
| Seguidor pendente/rejeitado/cancelado lê post followers | Negado |
| Usuário bloqueado acessa post público ou followers | Negado em todas as superfícies |
| Usuário reutiliza cursor após bloqueio/revogação | Conteúdo revogado não é retornado |
| Usuário abre notificação após visibilidade ser reduzida | Conteúdo não é revelado |
| Usuário reutiliza URL de mídia após revogação | Acesso negado/URL expirada |
| Atleta publica atividade alheia ou não concluída | Negado |
| Atividade de origem é excluída | Publicação derivada deixa de ser servida |
| Publicação é ocultada/moderada/removida | Não aparece em feed, perfil, busca ou contagens públicas |
| Usuário envia caption com markup/script | Renderizado como texto inerte ou rejeitado |
| Usuário repete ações sociais em alta frequência | Limitado sem afetar a cota de outro usuário |

## 10. Gates de implementação

1. Revisar e aprovar este contrato de produto, privacidade e ameaças.
2. Completar backup lógico externo e comprovar restauração isolada.
3. Reconciliar a história de migrations e o drift documentado na issue #542.
4. Implementar somente em ambiente descartável, com Auth/PostgREST real e testes cross-account.
5. Revisar RLS, grants, funções privilegiadas, Storage, cache e jobs.
6. Executar testes de regressão e revisão de privacidade antes de beta.
7. Solicitar aprovação explícita antes de qualquer mudança em produção.

**Até a conclusão dos gates, Comunidade permanece protótipo local, sem backend, sem dados reais e sem persistência.**


## 11. Decisões operacionais ainda pendentes (não presumir)

Os itens abaixo precisam de decisão documentada antes do beta. A implementação não deve inventar valores ou transformar ausência de política em permissão implícita.

- [ ] **Retenção e exclusão:** definir prazos por categoria (publicações removidas, denúncias, evidências de moderação, logs de segurança e mídia), base aplicável, responsável e comprovação de exclusão. Até lá, não implementar retenção indefinida.
- [ ] **Moderação:** definir quem pode moderar, critérios objetivos de ocultação, trilha de auditoria, revisão de acesso privilegiado e procedimento para conflito de interesses.
- [ ] **Denúncias:** definir categorias, campos mínimos, proteção contra abuso do canal, confirmação neutra, fluxo de triagem e como preservar a identidade do denunciante.
- [ ] **Prazos de resposta:** estabelecer metas operacionais para triagem, risco iminente, revisão e recurso; não exibir promessa de prazo ao usuário antes de existir capacidade operacional.
- [ ] **Recurso e transparência:** definir quando o autor é notificado, quais motivos podem ser compartilhados sem expor denunciantes ou sinais antifraude e como solicitar revisão humana.
- [ ] **Bloqueio:** confirmar o comportamento de descoberta e interação nos dois sentidos (perfil, busca, sugestões, comentários, reações e notificações), inclusive para conteúdos públicos.
- [ ] **Privacidade do perfil:** decidir quais campos do perfil esportivo são opcionais e visíveis em cada contexto; nome, foto e estatísticas não devem ser tratados como públicos por padrão.
- [ ] **Mídia:** definir formatos, limites, varredura, remoção, metadados EXIF/GPS, expiração de URLs e tratamento de cópias/miniaturas.
- [ ] **Abuso e integridade:** definir limites iniciais por ação, detecção de automação, cooldowns e processo de revisão de falsos positivos.
- [ ] **Atendimento e incidentes:** definir canal de contato, responsável operacional, registro de incidentes e procedimento de contenção/revogação.

### Critério de saída

Cada item deve ter: decisão aprovada pelo responsável do produto, justificativa de privacidade/segurança, comportamento esperado na interface e teste verificável. Itens sem decisão permanecem fora do escopo do beta. Esta lista não autoriza criação de tabelas, políticas, APIs ou alteração no Supabase.
