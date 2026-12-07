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

## Persistência aplicada

Adicionar uma coluna nullable à tabela existente:

```sql
alter table public.training_sessions
  add column if not exists session_rpe smallint;

alter table public.training_sessions
  add constraint training_sessions_session_rpe_range_check
  check (session_rpe is null or session_rpe between 1 and 10);
```

A escala aceita valores inteiros de 1 a 10. A coluna `smallint` é nullable e a constraint bloqueia valores fora do intervalo. Registros antigos permanecem `NULL`; ausência de resposta nunca é interpretada como esforço zero. Migration `20261207103150_session_rpe.sql` aplicada em produção e verificada.

### Segurança e RLS

- A tabela `training_sessions` já possui políticas de leitura para o próprio atleta e profissionais com acesso ativo de histórico.
- A inserção exige `athlete_id = auth.uid()` e acesso ao programa.
- A atualização exige que a sessão pertença ao atleta (`athlete_id = auth.uid()`).
- A nova coluna herda exatamente essas políticas; nenhuma policy adicional foi criada e profissionais sem `can_view_history` não recebem acesso.
- A migration aditiva foi aplicada e verificada antes da publicação do cliente que envia `session_rpe`.
- Não há necessidade de backfill, função privilegiada, trigger ou alteração de dados existentes.

## Sincronização offline entregue

O snapshot de treino já preserva `session` localmente e o sincronizador monta o payload da sessão em `buildSessionPayload`. A implementação:

- validar sRPE como número finito entre 1 e 10 ou `null`;
- persistir a escolha no snapshot pertencente ao usuário antes de tentar sincronizar;
- incluir `session_rpe` no upsert da sessão;
- preservar a nota durante retries e troca de conectividade;
- não apagar a nota em upserts posteriores que não alterem o campo;
- rejeitar snapshots de outra conta e manter as verificações atuais de identidade.

## Cálculo e apresentação entregues

- Usar a duração real já normalizada da sessão, em minutos, não a soma do tempo de descanso.
- Não calcular carga se sRPE estiver ausente ou a duração for inválida.
- Mostrar a carga como unidade interna relativa, sem compará-la entre pessoas.
- A relação aguda/crônica deve ser apenas descritiva e só aparecer com histórico suficiente; não classificar risco, diagnosticar fadiga ou prescrever deload automaticamente.
- Questionário diário de sono, fadiga, dor e humor é uma entrega separada, com consentimento e finalidade explícita.

## Critérios de aceite verificados

- Nota opcional 1–10 disponível no encerramento.
- Pular não altera a conclusão da sessão.
- Funciona offline, após recarregar a aplicação, e sincroniza sem duplicar sessões.
- Sessões antigas e sessões sem resposta continuam válidas com `NULL`.
- Testes para limites, valor inválido, retry, troca de conta, ausência de rede e edição da nota.
- Testes RLS confirmam isolamento entre atletas e acesso de profissional apenas quando autorizado.
- Migration validada primeiro em ambiente descartável/preview com backup e plano de rollback.

## Evolução da carga interna

A PR #645 acrescentou à aba Evolução um painel semanal baseado nos mesmos registros sRPE. A carga é somada em quatro janelas móveis de sete dias, sempre usando a duração real da sessão. A comparação dos últimos sete dias com a média das três semanas anteriores só é apresentada quando existe histórico válido cobrindo 28 dias completos e uma base anterior não nula. A relação é descritiva, sem limites de risco, diagnóstico de fadiga, previsão de lesão ou recomendação automática.

## Estado

Captura, persistência e edição entregues na PR #642 e publicadas em produção (NEXFIT 1.5.140, build `20261207.140`, SW v266). Painel semanal de carga interna entregue na PR #645 e publicado em produção (NEXFIT 1.5.141, build `20261207.141`, SW v267). A migration foi aplicada e verificada no Supabase; o arquivo versionado corresponde à versão registrada no histórico de migrations após a correção da PR #643. CI de JavaScript, Chromium offline e smoke tests PostgreSQL aprovados.
