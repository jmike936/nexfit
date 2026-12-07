# Proposta: percepção de esforço da sessão (sRPE)

## Objetivo

Capturar a percepção global de esforço do atleta ao encerrar uma sessão, para calcular carga interna como:

`carga = sRPE × duração real da sessão em minutos`

O sRPE da sessão não deve ser confundido com o RPE opcional já registrado em cada série (`training_set_logs.rpe`). Um descreve a sessão inteira; o outro descreve uma série específica.

## Fluxo de experiência

1. Ao finalizar o treino e antes de sair do resumo, exibir uma pergunta opcional: **“Como foi o esforço geral deste treino?”**
2. Escala de 1 a 10, com âncoras acessíveis: 1–2 muito leve, 3–4 leve, 5–6 moderado, 7–8 intenso, 9 muito intenso, 10 máximo.
3. Ações explícitas: selecionar nota, “Pular por agora” e “Salvar”.
4. Não bloquear o encerramento do treino nem a sincronização se o atleta pular.
5. Permitir editar a nota enquanto a sessão estiver no histórico, respeitando a política de atualização da própria sessão.
6. Não preencher automaticamente com média do RPE das séries: são medidas diferentes.

## Persistência proposta (não aplicada)

Adicionar uma coluna nullable à tabela existente:

```sql
alter table public.training_sessions
  add column if not exists session_rpe smallint;

alter table public.training_sessions
  add constraint training_sessions_session_rpe_range_check
  check (session_rpe is null or session_rpe between 1 and 10);
```

A escala aceita valores inteiros de 1 a 10 na interface. A coluna numérica permite evolução futura sem outra mudança estrutural. Registros antigos permanecem `NULL`; ausência de resposta nunca deve ser interpretada como esforço zero.

### Segurança e RLS

- A tabela `training_sessions` já possui políticas de leitura para o próprio atleta e profissionais com acesso ativo de histórico.
- A inserção exige `athlete_id = auth.uid()` e acesso ao programa.
- A atualização exige que a sessão pertença ao atleta (`athlete_id = auth.uid()`).
- A nova coluna deve herdar exatamente essas políticas; não criar policy mais ampla nem conceder acesso a profissionais sem `can_view_history`.
- Antes de publicar o cliente que envia `session_rpe`, a migration aditiva precisa estar aplicada e verificada no ambiente alvo.
- Não há necessidade de backfill, função privilegiada, trigger ou alteração de dados existentes.

## Sincronização offline proposta

O snapshot de treino já preserva `session` localmente e o sincronizador monta o payload da sessão em `buildSessionPayload`. A futura implementação deve:

- validar sRPE como número finito entre 1 e 10 ou `null`;
- persistir a escolha no snapshot pertencente ao usuário antes de tentar sincronizar;
- incluir `session_rpe` no upsert da sessão;
- preservar a nota durante retries e troca de conectividade;
- não apagar a nota em upserts posteriores que não alterem o campo;
- rejeitar snapshots de outra conta e manter as verificações atuais de identidade.

## Cálculo e apresentação

- Usar a duração real já normalizada da sessão, em minutos, não a soma do tempo de descanso.
- Não calcular carga se sRPE estiver ausente ou a duração for inválida.
- Mostrar a carga como unidade interna relativa, sem compará-la entre pessoas.
- A relação aguda/crônica deve ser apenas descritiva e só aparecer com histórico suficiente; não classificar risco, diagnosticar fadiga ou prescrever deload automaticamente.
- Questionário diário de sono, fadiga, dor e humor é uma entrega separada, com consentimento e finalidade explícita.

## Critérios de aceite da futura implementação

- Nota opcional 1–10 disponível no encerramento.
- Pular não altera a conclusão da sessão.
- Funciona offline, após recarregar a aplicação, e sincroniza sem duplicar sessões.
- Sessões antigas e sessões sem resposta continuam válidas com `NULL`.
- Testes para limites, valor inválido, retry, troca de conta, ausência de rede e edição da nota.
- Testes RLS confirmam isolamento entre atletas e acesso de profissional apenas quando autorizado.
- Migration validada primeiro em ambiente descartável/preview com backup e plano de rollback.

## Estado

Implementação em andamento na PR #642: captura opcional 1–10, snapshot offline, sincronização de conclusão, edição no histórico e carga interna estimada por sRPE × duração real. A migration `20261207103150_session_rpe.sql` está incluída na PR, ainda aguardando CI e aplicação no Supabase de produção.
