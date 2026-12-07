# Proposta técnica — Velocidade baseada em velocidade (VBT)

## Objetivo

Adicionar ao NEXFIT a medição de velocidade por repetição, sem confundir dados medidos por sensor/câmera com estimativas ou entradas manuais. A primeira entrega de código é um núcleo matemático puro e testável; persistência, interface e integração de hardware permanecem etapas separadas.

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

## Persistência proposta

Criar uma tabela filha de `training_set_logs`, com chave única `(set_log_id, rep_number)`, contendo:
- `set_log_id` (FK para a série);
- `rep_number`;
- `mean_velocity_mps` e `peak_velocity_mps`;
- `source` e metadados opcionais do dispositivo;
- timestamps de criação/atualização.

A tabela não deve duplicar atleta, sessão, exercício ou carga: esses dados são resolvidos pela série e sessão de origem. A sincronização offline deve usar chave idempotente por série/repetição, validar identidade da conta e manter a política de retry já usada pelo registro de séries.

## Acesso e privacidade

Reutilizar o mesmo limite de acesso do histórico de treino:
- atleta acessa suas próprias medições;
- profissional acessa somente quando o vínculo estiver ativo e `can_view_history` permitir;
- nenhuma política de leitura ampla para usuários autenticados;
- exclusão da série deve remover suas repetições por FK em cascata.

A origem da medição deve ser visível na interface. Valores manuais não podem receber rótulo de leitura Bluetooth ou câmera.

## Interface em etapas

1. Registro opcional de velocidade por repetição ao concluir uma série, sem bloquear o fluxo normal de treino.
2. Resumo da série com velocidades média/pico e perda percentual.
3. Histórico por exercício e perfil carga–velocidade, com faixa observada e qualidade do ajuste.
4. Integração Bluetooth e câmera somente após validar dispositivos, permissões, calibração e experiência offline.

## Escopo desta etapa

`src/measurements/vbt-core.js` implementa validação, perda de velocidade, regressão carga–velocidade e estimativa limitada à faixa medida. Não cria registros, não altera séries existentes e não simula leitura de sensores.
