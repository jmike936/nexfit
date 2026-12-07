# Proposta: agenda semanal planejada e aderência

## Objetivo

Permitir que atleta e profissional autorizado definam os treinos previstos em datas específicas e comparar esse planejamento com sessões realmente concluídas. A aderência só existe quando há planejamento explícito.

O núcleo de cálculo já está implementado em `src/goals/weekly-program-adherence.js` (PR #581). Ele recebe itens planejados com `date` + `subworkoutId` e sessões concluídas com `started_at`, `status` e `subworkout_id`.

## Constatação do modelo atual

- `training_programs` representa o programa atribuído ao atleta.
- `training_program_versions` preserva versões do programa.
- `training_subworkouts` representa cada treino dentro de uma versão.
- `training_sessions` registra a execução real, incluindo atleta, programa, versão, treino (`subworkout_id`), início e estado.
- Não há atualmente uma entidade persistente que indique em quais dias o atleta deveria executar cada treino.

Portanto, a frequência de sessões concluídas, isoladamente, não permite inferir aderência. Dois treinos na semana podem representar 100% de um plano de dois dias ou 50% de um plano de quatro dias.

## Modelo recomendado para a primeira entrega

Criar uma tabela aditiva `public.training_schedule_slots` para compromissos concretos por data, em vez de inferir dias a partir da ordem dos treinos.

Campos propostos:

- `id uuid primary key`
- `athlete_id uuid not null`
- `program_id uuid not null`
- `version_id uuid not null`
- `subworkout_id uuid not null`
- `planned_for date not null`
- `created_by uuid not null`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

### Integridade

- As FKs devem assegurar que o programa pertence ao atleta, que a versão pertence ao programa e que o treino pertence à versão. Avaliar FKs compostas com chaves únicas auxiliares ou trigger de integridade transacional.
- Índice para consulta por atleta e período: `(athlete_id, planned_for)`.
- Unicidade por atleta/data/treino para impedir que um mesmo item planejado seja inserido duas vezes.
- Não gerar slots automaticamente a partir da quantidade de treinos nem da posição no programa.
- Dias de descanso não geram linhas e não entram no denominador.
- A tabela deve manter o vínculo à versão exata, evitando que edições futuras reescrevam o planejamento histórico.

### RLS e autorização

- Leitura pelo próprio atleta.
- Profissional pode ler somente quando a relação está ativa e `can_view_history` permite histórico.
- Inserção, edição e exclusão pelo atleta; profissional somente com relação ativa e `can_manage_programs`.
- Não ampliar grants, policies ou RPCs existentes de forma incidental.
- A autorização deve validar em transação que `athlete_id`, `program_id`, `version_id` e `subworkout_id` formam uma relação coerente e que o ator pode gerenciar aquele programa.
- Nenhum acesso deve depender somente de filtros no frontend.

## Regras de negócio

1. A agenda é cadastrada por data. A interface pode oferecer repetição semanal (por exemplo, seg/qua/sex), mas deve expandir o padrão em datas concretas para um horizonte definido, permitindo exceções e mudanças de versão sem alterar semanas passadas.
2. O horizonte inicial recomendado é de 4 semanas, com opção de gerar mais semanas quando necessário.
3. Alterações afetam apenas datas futuras. Datas passadas não podem ser apagadas ou reescritas silenciosamente; correções administrativas precisam de trilha de auditoria.
4. Ao trocar a versão vigente, novos slots devem apontar para os `subworkout_id` da nova versão. Slots históricos continuam ligados à versão anterior.
5. Uma sessão concluída cumpre no máximo um slot da mesma data e identidade de treino. Sessões abandonadas/em andamento não contam.
6. Sessões extras podem ser exibidas separadamente, mas não elevam o percentual acima de 100%.
7. O fuso IANA do atleta determina a data local da sessão. A data planejada já é `date` e não deve sofrer conversão UTC.
8. Na semana em andamento, o denominador considera somente os slots cuja data já chegou; os dias futuros aparecem como próximos. Em semanas encerradas, todos os slots da semana são considerados.
9. Se não houver slots planejados no período, mostrar “Sem planejamento cadastrado”, nunca 0%.
10. A interface deve distinguir “não realizado”, “realizado” e “ainda não chegou o dia”; não classificar falta por ausência de dados/sincronização.

## Consultas e cálculo

- Buscar slots do atleta no intervalo da semana local.
- Buscar sessões concluídas do mesmo atleta no intervalo temporal correspondente, usando `started_at` e preservando o timezone.
- Passar as linhas ao núcleo `NexfitWeeklyProgramAdherence.summarizeWeeklyAdherence`.
- A comparação deve usar `subworkout_id`; manter também `program_id` e `version_id` no slot para auditoria e integridade.
- Se a consulta de agenda falhar ou estiver incompleta, apresentar estado indisponível, não percentual parcial.
- Para profissionais, aplicar exatamente o mesmo escopo de acesso autorizado do histórico.

## Experiência proposta

- Editor “Agenda semanal” dentro de Meus Treinos, com seleção de dia e treino de uma versão vigente.
- Ação para repetir uma seleção semanal pelas próximas quatro semanas, com prévia das datas antes de salvar.
- Edição de slots futuros e preservação visual dos dias passados.
- Cartão na Evolução: treinos previstos, concluídos, próximos e percentual dos dias vencidos.
- Explicação curta de que o percentual compara somente o que já estava previsto até a data atual.

## Plano de implantação e segurança

1. Validar o modelo com fixture SQL em PostgreSQL efêmero, incluindo FKs, RLS e isolamento entre atletas/profissionais.
2. Preparar migration aditiva e RPCs mínimas de escrita, sem backfill automático.
3. Testar com JWTs distintos em ambiente descartável/homologação, não em produção.
4. Confirmar backup recuperável, plano de rollback e compatibilidade com programas/versões existentes.
5. Solicitar aprovação explícita antes de aplicar qualquer migration no Supabase real.
6. Só depois integrar a UI e ativar os indicadores de aderência.

## Revisão do schema real — 07/12/2026

Auditoria somente leitura do projeto Supabase NEXFIT:

- `training_programs` possui `id`, `athlete_id`, `created_by` e `current_version_id`.
- `training_program_versions` possui `id`, `program_id` e unicidade `(program_id, version_number)`.
- `training_subworkouts` possui `id`, `version_id` e `identity_id`. A identidade lógica sobrevive à cópia do treino entre versões, mas a execução e a agenda devem manter o ID exato da versão/treino para não remapear compromissos históricos.
- `training_sessions` possui `athlete_id`, `program_id`, `version_id`, `subworkout_id`, `started_at` e `status`; a sessão não tem uma FK composta que garanta, isoladamente, a coerência entre os quatro IDs.
- As tabelas acima já têm RLS ativo. As policies de programa/sessão/subtreino usam as funções existentes `nexfit_can_read_program` e `nexfit_can_manage_program`, além de validar vínculo profissional ativo e permissões.
- As funções auxiliares existentes são `SECURITY DEFINER` no schema `public`. Não criar outra função privilegiada pública nem ampliar essas funções para esta entrega.

### Ajustes técnicos recomendados antes da migration

1. Manter os quatro vínculos no slot e reforçar a coerência com FKs compostas:
   - `(program_id, athlete_id) -> training_programs(id, athlete_id)`
   - `(version_id, program_id) -> training_program_versions(id, program_id)`
   - `(subworkout_id, version_id) -> training_subworkouts(id, version_id)`
   Para isso, criar índices/constraints UNIQUE compostos nos pais, se ainda não existirem. As chaves primárias simples existentes não garantem essas combinações.
2. Usar `created_by` como autor original, sem permitir que uma edição futura troque o proprietário do slot.
3. Políticas de leitura devem exigir atleta proprietário ou profissional com vínculo ativo e `can_view_history`; não usar somente `nexfit_can_read_program`, pois essa função também reconhece programas públicos ativos e a agenda não deve ser pública.
4. Políticas de escrita devem exigir atleta proprietário ou profissional com vínculo ativo e `can_manage_programs`, além da coerência garantida pelas FKs compostas. UPDATE precisa de `USING` e `WITH CHECK`.
5. O índice `(athlete_id, planned_for)` deve apoiar a consulta semanal; a unicidade `(athlete_id, planned_for, subworkout_id)` evita duplicação do mesmo treino no dia.
6. Nenhuma policy deve confiar em `user_metadata`; usar `auth.uid()` e os vínculos persistidos existentes.
7. Validar com JWTs separados para atleta A, atleta B, profissional autorizado, profissional somente leitura e usuário anônimo. Testar também IDs cruzados (programa de A + versão de B; versão válida + treino de outra versão).

A revisão confirmou que o modelo pode ser aditivo, mas não deve ser aplicado até que a migration, as constraints compostas, os testes RLS e o rollback estejam preparados.

## Estado

Proposta técnica e auditoria read-only. Nenhuma migration foi criada ou aplicada, nenhuma tabela/policy/grant foi alterada e nenhum dado Supabase foi modificado.


## Segunda conferência do schema e das policies — 07/12/2026

Consulta read-only adicional ao PostgreSQL de produção, após a revisão inicial:

### Constraints compostas

A inspeção de `pg_constraint` confirmou que ainda **não existem** as chaves únicas compostas necessárias para as FKs propostas:

- `training_programs`: somente PK `(id)`; não há `UNIQUE (id, athlete_id)`.
- `training_program_versions`: PK `(id)` e `UNIQUE (program_id, version_number)`; não há `UNIQUE (id, program_id)`.
- `training_subworkouts`: somente PK `(id)`; não há `UNIQUE (id, version_id)`.

Assim, a migration futura precisa criar essas três constraints únicas auxiliares antes das FKs compostas. Antes de adicioná-las, deve verificar duplicidades (esperadas como inexistentes por causa das PKs) e avaliar o custo de locks no horário de implantação. Não substituir nem remover as PKs existentes.

### Inventário de policies existente

A consulta a `pg_policies` confirmou:

- `training_programs` tem leitura por `nexfit_can_read_program(id)`, escrita do atleta e do profissional criador com vínculo ativo e `can_manage_programs`, além de policy administrativa `nexfit_super_admin_all`.
- `training_program_versions` usa `nexfit_can_read_program(program_id)` e `nexfit_can_manage_program(program_id)`, também com policy administrativa.
- `training_subworkouts` tem policies de atleta, profissional criador e helpers existentes, além de policy administrativa.
- `athlete_professional_access` permite ao atleta e ao profissional consultar a própria relação; a alteração da relação é controlada pelo atleta e há inserção de solicitação pelo profissional.

As policies existentes são permissivas e podem se combinar por OR. Portanto, a tabela de agenda precisa de policies próprias e explícitas, sem copiar cegamente o acesso de programas públicos ou de subtreinos. Para leitura profissional, exigir relação `status = 'active'` e `can_view_history = true`; para escrita, exigir `status = 'active'` e `can_manage_programs = true`, sempre vinculando o atleta do slot ao programa e preservando o `created_by` original. A policy administrativa deve ser adicionada de forma deliberada, conforme o padrão de administração já adotado, sem conceder acesso a `anon`.

### Consequência para a implementação

1. A migration deverá criar as constraints únicas auxiliares e as três FKs compostas, com nomes estáveis e verificações idempotentes.
2. A tabela nova deve ter RLS habilitado e grants mínimos; nenhuma policy existente deve ser alterada.
3. O teste de isolamento deve cobrir atleta proprietário, outro atleta, profissional somente leitura, profissional com gestão, administrador e anônimo.
4. A leitura do profissional não pode depender apenas de `nexfit_can_read_program`; a regra específica da agenda deve verificar a permissão de histórico.
5. O rollback deve remover primeiro as FKs da agenda, depois a tabela e, por último, as constraints auxiliares — somente se não estiverem sendo usadas por outras dependências.

Esta segunda conferência foi exclusivamente de leitura. Nenhuma tabela, constraint, policy, grant, função ou dado foi alterado no Supabase.


## Primeira fatia de implementação — 07/12/2026

Branch de implementação: `feat/weekly-training-schedule-schema`.

Arquivos preparados:

- `supabase/migrations/20261207120000_training_schedule_slots.sql`
- `tests/sql/training-schedule-slots.sql`
- `supabase/operations/rollback_training_schedule_slots.sql`
- workflow `.github/workflows/validate-supabase-migrations.yml` atualizado para executar o novo contrato SQL.

A migration cria a tabela `training_schedule_slots` sem backfill e sem alterar registros existentes. Ela adiciona as três chaves únicas compostas auxiliares e FKs compostas para garantir a cadeia atleta → programa → versão → treino, além da unicidade por atleta/data/treino.

### Permissões entregues nesta fatia

- Atleta: pode ler e inserir seus próprios slots e alterar somente a data planejada.
- Profissional com vínculo ativo e `can_view_history`: pode ler a agenda.
- Profissional com vínculo ativo e ambas as permissões `can_manage_programs` e `can_view_history`: pode inserir/alterar slots.
- `created_by` e os IDs de relacionamento não são atualizáveis pelo papel `authenticated`.
- Nenhum privilégio de tabela é concedido a `anon`.
- O helper administrativo existente é detectado de forma condicional; a migration continua compatível com a cadeia de instalação limpa, na qual esse helper legado pode não existir.
- O primeiro corte não concede DELETE ao cliente. Cancelamento/remoção de slots e proteção de datas passadas serão fechados junto com a semântica de cancelamento e o fuso local do atleta, evitando usar `CURRENT_DATE` do banco como se fosse o dia local do usuário.

### Testes automatizados adicionados

- Isolamento entre atleta A e atleta B.
- Profissional somente leitura: lê, mas não insere.
- Profissional com gestão: insere, mas não lê histórico sem a permissão específica.
- Duplicidade atleta/data/treino.
- Combinações inválidas de programa/atleta, versão/programa e treino/versão.
- Imutabilidade de autoria para o papel `authenticated`.
- A migration será aplicada duas vezes pelo workflow de smoke test já existente.

### Limites desta entrega

Esta é a camada de persistência e autorização. Ainda não há tela, repetição semanal, cancelamento, sincronização offline nem indicador visual ligado à nova tabela. A migration não foi aplicada no Supabase real. O rollback preparado remove primeiro a tabela e depois as constraints auxiliares; ele falhará de forma segura se outro objeto passar a depender delas.


## Ajuste de proteção do histórico — 07/12/2026

Na revisão da primeira migration, a data planejada foi confirmada como uma data local do atleta, enquanto o banco não possui ainda uma fonte confiável do fuso IANA atual por atleta. Por isso, usar `CURRENT_DATE` do PostgreSQL para decidir se um slot é passado poderia permitir ou bloquear alterações no dia errado.

A migration complementar `20261207130000_training_schedule_slots_lock_history.sql` remove a policy de UPDATE e revoga UPDATE de `authenticated`. Até existir um contrato de fuso horário por atleta e semântica explícita de cancelamento, o cliente pode consultar e inserir slots, mas não mover nem apagar registros. Isso protege o histórico em vez de presumir que o fuso da conexão corresponde ao fuso do atleta.

A interface inicial adiciona somente slots em datas a partir de hoje e deixa semanas anteriores em modo de consulta. A repetição semanal, edição, cancelamento e cálculo de aderência ficam para uma fatia posterior, com o fuso IANA resolvido de ponta a ponta.


## Fuso horário IANA do atleta — próxima dependência

A inspeção read-only do schema de produção confirmou que não existe atualmente coluna ou tabela pública de preferência de fuso horário. Não será usado `user_metadata` para autorização nem será inferido um fuso silenciosamente.

Foi preparada a migration `20261207140000_athlete_time_zone_preferences.sql`, que cria uma preferência privada por atleta, valida o nome contra `pg_timezone_names`, permite leitura ao próprio atleta e a profissional com vínculo ativo e `can_view_history`, e permite alteração somente ao atleta. A tabela começa vazia: nenhum timezone padrão é inventado.

O teste SQL cobre isolamento, profissional somente leitura, profissional com gestão sem histórico, rejeição de nomes inválidos e ausência de valor padrão. Esta migration também permanece fora do Supabase de produção até validação completa e aprovação específica.


## Reagendamento e cancelamento com proteção de histórico — 07/12/2026

A migration `20261207150000_training_schedule_safe_cancel.sql` adiciona estado `planned/cancelled`, timestamp e autor do cancelamento. A unicidade passa a valer apenas para slots ativos, permitindo planejar novamente o mesmo treino/data depois de cancelar o anterior, sem apagar o histórico.

Regras no PostgreSQL:

- Atleta pode remarcar ou cancelar somente slots com data estritamente posterior ao dia local atual.
- A data local é calculada com o fuso IANA salvo para o atleta; sem preferência, a alteração é recusada.
- Slots de hoje e do passado não podem ser alterados. Um slot cancelado é terminal e não pode ser reativado.
- `cancelled_at` e `cancelled_by` são preenchidos pelo trigger; o cliente não pode forjar esses campos nem inserir diretamente um slot já cancelado.
- Profissional só pode alterar se tiver vínculo ativo e ambas as permissões `can_manage_programs` e `can_view_history`; gestão isolada não permite alterar a agenda.
- DELETE continua indisponível para clientes. O histórico permanece preservado.

A interface mostra Remarcar/Cancelar somente para slots futuros quando o fuso já foi confirmado. O cálculo de aderência ignora slots cancelados. Testes PostgreSQL cobrem transições, auditoria, imutabilidade de datas passadas, unicidade parcial e isolamento.


## Repetição semanal de slots — 07/12/2026

A interface permite agora repetir o mesmo treino no mesmo dia da semana por 2, 4, 8 ou 12 semanas. A operação envia os slots em uma única inserção: se qualquer semana já possuir o mesmo treino/data, a restrição única parcial rejeita o lote inteiro, sem criar uma série incompleta. Cada ocorrência permanece um registro independente e pode ser remarcada ou cancelada pelas regras de fuso e histórico já descritas.


## Runbook de implantação e rollback — 07/12/2026

### Preflight de produção (somente leitura)

Última conferência no projeto Supabase de produção:

- `training_schedule_slots`: ausente.
- `athlete_time_zone_preferences`: ausente.
- As três constraints candidatas compostas: ausentes, conforme esperado antes da migration.
- Dados existentes preservados: 11 programas, 18 versões e 50 treinos/subtreinos.
- Os fusos `America/Fortaleza`, `America/Sao_Paulo` e `UTC` estão presentes em `pg_timezone_names`.
- `nexfit_is_admin()` existe e pode ser executado por `authenticated`; a policy administrativa condicional da agenda será criada neste projeto.
- RLS ativo em `athlete_professional_access`; policies existentes permanecem inalteradas.

Nenhuma escrita foi realizada no Supabase durante esse preflight.

### Ordem de aplicação

1. `20261207120000_training_schedule_slots.sql`
2. `20261207130000_training_schedule_slots_lock_history.sql`
3. `20261207140000_athlete_time_zone_preferences.sql`
4. `20261207150000_training_schedule_safe_cancel.sql`

A cadeia completa e a reaplicação idempotente passaram no workflow PostgreSQL. As migrations são aditivas, não fazem backfill e não alteram linhas de programas, versões ou treinos existentes.

### Verificação após aplicação

- Confirmar existência das duas tabelas, RLS ativo e policies esperadas.
- Confirmar FKs compostas e índice parcial único de slots ativos.
- Confirmar ausência de grants para `anon`, grants mínimos para `authenticated` e grants de serviço preservados.
- Confirmar que as tabelas começam vazias e que o atleta precisa confirmar o fuso antes de inserir ou alterar slots.
- Fazer smoke test autenticado com conta de teste autorizada, sem inserir dados de atletas reais.

### Rollback

- Rollback operacional preferido: reverter a aplicação para a versão anterior e, se necessário, executar `supabase/operations/disable_weekly_schedule_clients.sql`. Esse script revoga acesso de clientes e preserva schema e dados.
- Desinstalação completa: `supabase/operations/rollback_training_schedule_slots.sql`. É destrutiva e recusa execução se existir qualquer slot ou preferência de fuso; exportação/arquivamento deve ocorrer antes. Constraints auxiliares só são removidas no final e sem `CASCADE`, para falhar com segurança se outra dependência surgir.

**Estado:** migrations e runbook preparados, CI aprovado, preflight concluído. Nenhuma migration foi aplicada no Supabase de produção. A ativação continua condicionada à aprovação específica do responsável.


## Consulta profissional da agenda — primeira fatia — 07/12/2026

A PR #661 disponibiliza ao profissional a seleção de atletas com vínculo `active` e `can_view_history = true`, consultando slots, sessões e fuso no escopo do atleta escolhido. A tela profissional é somente leitura nesta primeira etapa: não apresenta inclusão, repetição, remarcação, cancelamento ou edição do fuso.

As policies atuais de `training_programs`, `training_program_versions` e `training_subworkouts` não garantem ao profissional a leitura de títulos de treinos/programas criados pelo próprio atleta. A interface profissional, portanto, exibe somente a data e o rótulo genérico “Treino planejado”; não tenta contornar as policies nem usa dados de outra tabela para inferir títulos. O indicador de aderência só usa sessões que o RLS permite consultar.

A lista do seletor usa rótulos ordinais “Atleta vinculado 1, 2, ...”, pois não há um diretório público de nomes apropriado para esta finalidade. A próxima evolução de identificação deve reutilizar um mecanismo de nome de exibição com escopo e consentimento próprios, sem expor e-mail ou identificadores internos.

Não há cache offline da agenda profissional: evita-se gravar dados de atletas em armazenamento local de dispositivos compartilhados. Nenhuma migration, policy ou grant foi alterado pela PR #661.
