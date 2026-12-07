# Proposta: check-in diário de bem-estar

## Objetivo

Oferecer ao atleta um registro opcional, concluído em menos de um minuto, para acompanhar como está se sentindo ao longo do tempo. O check-in complementa a carga objetiva de treino e não substitui avaliação clínica ou orientação profissional.

A primeira entrega deve priorizar baixo atrito, privacidade e interpretação cuidadosa. Não deve recomendar automaticamente deload, interromper treinos ou classificar risco de lesão.

## Escopo funcional inicial

Um registro por atleta e data local, com escalas curtas:

- **Sono:** qualidade percebida, de 1 a 5.
- **Fadiga:** percepção de fadiga geral, de 1 a 5.
- **Desconforto muscular:** intensidade percebida, de 0 a 10. Não solicitar diagnóstico, causa ou descrição de lesão.
- **Humor:** estado geral percebido, de 1 a 5.
- **Prontidão:** disposição percebida para treinar, de 1 a 5.

Todos os campos devem ser opcionais no formulário, mas o registro só é salvo quando o atleta confirma. Não preencher respostas ausentes com zero nem inferir valores a partir do treino, sono do dispositivo ou sensores.

Fora do escopo inicial: texto livre, dados de frequência cardíaca, diagnóstico, localização de dor em mapa corporal, recomendações automáticas, compartilhamento com profissionais e notificações push.

## Modelo de dados proposto

Tabela aditiva `public.athlete_wellness_checkins`:

- `id uuid primary key default gen_random_uuid()`
- `athlete_id uuid not null references auth.users(id)`
- `checkin_date date not null` — data de calendário local informada pelo cliente
- `sleep_quality smallint null check (sleep_quality between 1 and 5)`
- `fatigue smallint null check (fatigue between 1 and 5)`
- `muscle_discomfort smallint null check (muscle_discomfort between 0 and 10)`
- `mood smallint null check (mood between 1 and 5)`
- `readiness smallint null check (readiness between 1 and 5)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Restrições:
- `unique (athlete_id, checkin_date)` para manter um registro diário por atleta.
- Exigir ao menos um campo respondido.
- Índice por `(athlete_id, checkin_date desc)`.
- Não criar colunas de diagnóstico, medicamentos, doença ou observações clínicas.

## Consentimento e privacidade

- Antes do primeiro registro, apresentar finalidade, campos coletados, uso no histórico e possibilidade de exclusão.
- Exigir ação afirmativa do atleta para iniciar a coleta; não migrar nem inferir dados antigos.
- O consentimento deve ser específico para check-ins de bem-estar, versionado e revogável. Não reutilizar automaticamente consentimento de medidas corporais, fotos ou desempenho.
- A primeira versão é privada: somente o próprio atleta pode ler, inserir, atualizar e excluir seus registros.
- Não conceder acesso a profissionais nesta entrega. Uma futura consulta profissional exige desenho separado, consentimento por profissional/finalidade e testes de isolamento.
- Habilitar RLS e grants mínimos para cada operação; nenhuma autorização deve depender de `user_metadata`.
- Permitir exportação e exclusão individual pelo atleta. A exclusão de conta deverá incluir esses registros.
- Não armazenar texto livre, reduzindo o risco de o atleta inserir informação clínica identificável sem necessidade.

## Experiência proposta

- Cartão discreto na página Evolução ou Perfil, com chamada “Como você está hoje?”.
- Escalas acessíveis com rótulos textuais em cada extremo; não depender apenas de cores ou emojis.
- Botão “Salvar check-in” e opção de deixar para depois.
- Após salvar, mostrar confirmação e permitir editar o registro do mesmo dia.
- Histórico em linha do tempo com tendências simples por indicador, sem somar tudo em uma nota única de saúde.
- Dias sem resposta devem aparecer como “Sem registro”, nunca como zero ou piora.
- Layout mobile-first, sem obrigar o atleta a responder diariamente.

## Sincronização offline

- Guardar rascunho e fila pendente em armazenamento local particionado pelo ID autenticado.
- Antes de sincronizar, validar que o usuário atual corresponde ao proprietário do snapshot.
- Usar `athlete_id + checkin_date` como chave lógica de upsert, respeitando a unicidade.
- Não enviar rascunhos de uma conta após troca de usuário ou logout.
- Exibir estados pendente, sincronizado e falha; nunca afirmar que o registro foi salvo na nuvem antes da confirmação do servidor.

## Critérios de aceite e testes

1. Usuário sem consentimento não consegue iniciar a coleta.
2. Consentimento revogado impede novos registros; os registros existentes continuam privados e podem ser exportados/excluídos pelo atleta.
3. RLS impede leitura e escrita cruzada entre atletas.
4. Usuário anônimo não acessa registros.
5. Valores fora das escalas e datas inválidas são rejeitados no banco e na interface.
6. Um segundo registro no mesmo dia atualiza o registro do próprio atleta, sem duplicação.
7. Campos ausentes permanecem `NULL`; não são convertidos em zero.
8. Offline, troca de conta e sincronização concorrente não misturam dados.
9. O histórico não mostra diagnóstico, pontuação clínica ou recomendação automática.
10. A UI continua opcional e utilizável por teclado e leitor de tela.

## Plano de implantação

1. Revisar o escopo e os textos de consentimento.
2. Implementar e testar migration/RLS em PostgreSQL descartável com dois atletas e um profissional.
3. Revisar grants e exposição da tabela na Data API.
4. Solicitar aprovação explícita antes de aplicar a migration no Supabase de produção.
5. Só então integrar formulário, histórico, sincronização offline e testes de interface.

## Estado

Proposta técnica. Nenhuma migration foi criada ou aplicada, nenhuma tabela/policy/grant foi alterada e nenhum check-in foi coletado.
