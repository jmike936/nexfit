# Proposta técnica — Treinamento baseado em velocidade (VBT)

## Objetivo

Adicionar ao NEXFIT a medição de velocidade por repetição, sem confundir dados de sensor/câmera com entradas manuais. O núcleo matemático, a persistência, a captura manual opcional e o resumo no histórico já estão implementados. O perfil carga–velocidade, a estimativa limitada à faixa medida e o gráfico de velocidade por repetição já estão disponíveis no histórico do exercício. A captura manual opcional também está disponível na execução; as integrações de hardware permanecem etapas futuras.

## Modelo de medição

- Unidade canônica de velocidade: metros por segundo (m/s).
- Cada repetição registra número, velocidade média e velocidade pico.
- Cada série continua vinculada a `training_set_logs`; a carga em kg vem do próprio registro da série, evitando duplicação.
- A origem deve ser explícita: `manual`, `bluetooth` ou `camera`, acompanhada de metadados do dispositivo quando disponíveis.
- Valores ausentes permanecem nulos; nunca inferir velocidade a partir da carga, repetições ou RPE.

## Cálculos

### Perda de velocidade por série

Calcular a diferença percentual entre a maior e a menor velocidade média observadas na série:

`(maior_velocidade - menor_velocidade) / maior_velocidade × 100`

Exigir pelo menos duas repetições válidas. Exibir a quantidade de repetições consideradas e não calcular quando houver apenas uma.

### Perfil carga–velocidade

- Agrupar observações pela carga e usar a velocidade média de cada nível de carga.
- Exigir pelo menos três cargas distintas.
- Ajustar regressão linear simples e apresentar inclinação, intercepto e R².
- Sinalizar inclinação não decrescente ou ajuste fraco (R² abaixo de 0,70), sem apresentar o perfil como confiável.
- Estimar carga para uma velocidade-alvo somente dentro da faixa efetivamente medida; não extrapolar.

## Persistência implementada

Adicionar colunas opcionais `velocity_reps JSONB` e `velocity_source` diretamente em `training_set_logs`. O array guarda objetos com `rep_number`, `mean_velocity_mps` e `peak_velocity_mps`; a origem aceita apenas `manual`, `bluetooth` ou `camera`. Isso mantém a gravação atômica com a série, aproveita a chave idempotente já existente `(session_id, exercise_id, set_number)` e evita uma segunda fila offline.

O payload só inclui as colunas quando há medições válidas. Séries antigas e séries sem VBT permanecem nulas, sem backfill. A validação limita os dados a 50 repetições, velocidade média positiva até 5 m/s, pico opcional até 6 m/s e pico nunca inferior à média. A migration aplicada é `20261207003214_vbt_set_log_velocity`.

A captura manual é opcional e fica recolhida por padrão na tela de execução. Os rascunhos por repetição são mantidos no snapshot local da sessão e restaurados após recarga. A sincronização preenche VBT ausente sem sobrescrever dados de série já confirmados no servidor.

## Acesso e privacidade

Reutilizar o mesmo limite de acesso do histórico de treino:
- atleta acessa suas próprias medições;
- profissional acessa somente quando o vínculo estiver ativo e `can_view_history` permitir;
- nenhuma política de leitura ampla para usuários autenticados;
- as repetições ficam na mesma linha JSONB da série; excluir a linha remove também todas as medições, sem tabela filha ou FK adicional.

A origem da medição deve ser visível na interface. Valores manuais não podem receber rótulo de leitura Bluetooth ou câmera.

## Interface em etapas

1. [x] Registro manual opcional de velocidade por repetição ao concluir uma série, sem bloquear o fluxo normal de treino.
2. [x] Resumo no histórico com média, pico, perda percentual e origem.
3. [x] Perfil carga–velocidade por exercício, com pelo menos três cargas distintas, indicação de R² e estimativa de carga-alvo estritamente dentro da faixa observada. Ajustes fracos ou não decrescentes não geram estimativas.
4. [ ] Integração Bluetooth e câmera somente após validar dispositivos, permissões, calibração e experiência offline.

## Estado implementado

`src/measurements/vbt-core.js` implementa validação, perda de velocidade, regressão carga–velocidade e estimativa limitada à faixa medida. A captura manual opcional, a persistência junto à série, o rascunho offline recuperável e o resumo de histórico estão implementados. Não simula leitura de sensores. O perfil carga–velocidade na interface e as integrações Bluetooth/câmera continuam pendentes.
