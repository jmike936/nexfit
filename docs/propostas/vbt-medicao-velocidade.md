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

Adicionar colunas opcionais `velocity_reps JSONB` e `velocity_source` diretamente em `training_set_logs`. O array guarda objetos com `rep_number`, `mean_velocity_mps` e `peak_velocity_mps`; a origem aceita apenas `manual`, `bluetooth` ou `camera`. Isso mantém a gravação atômica com a série, aproveita a chave idempotente já existente `(session_id, exercise_id, set_number)` e evita uma segunda fila offline.

O payload só inclui as colunas quando há medições válidas. Séries antigas e séries sem VBT permanecem nulas, sem backfill. A validação do cliente limita os dados a 50 repetições, velocidade média positiva até 5 m/s, pico opcional até 6 m/s e pico nunca inferior à média.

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

`src/measurements/vbt-core.js` implementa validação, perda de velocidade, regressão carga–velocidade e estimativa limitada à faixa medida. A primeira etapa de persistência adiciona suporte opcional ao builder e à sincronização offline das séries, sem ainda expor campos de captura na tela. Não simula leitura de sensores.
