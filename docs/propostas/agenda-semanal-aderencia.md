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

## Estado

Proposta técnica apenas. Nenhuma migration foi criada ou aplicada, nenhuma tabela/policy/grant foi alterada e nenhum dado Supabase foi modificado.
