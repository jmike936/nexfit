# Roteiro de integração manual — sincronização offline

Este roteiro valida o comportamento real do NEXFIT no navegador. Os testes devem ser executados em ambiente de homologação com duas contas de teste controladas, nunca com dados reais de atletas.

## Pré-requisitos

- Build de homologação identificada (commit/build e navegador).
- Duas contas de teste independentes, A e B, com acesso somente aos próprios dados.
- Um treino descartável por conta, com pelo menos dois exercícios e duas séries registradas.
- DevTools aberto nas abas **Application/Storage**, **Network** e **Console**.
- Sincronização automática habilitada e relógio do dispositivo correto.
- Não executar migrations nem alterar políticas do Supabase para este roteiro.

Registrar antes de começar: data/hora, commit/build, navegador e versão, sistema operacional, tipo de instalação (aba ou PWA), conta de teste (A/B) e resultado observado. Não registrar tokens, cookies, chaves ou dados pessoais.

## Casos de teste

### 1. Persistência offline e retomada

1. Entrar com a conta A e iniciar um treino descartável.
2. Registrar séries, cargas, repetições e uma observação.
3. No DevTools, colocar a rede em **Offline** antes de concluir a sessão.
4. Concluir o treino e confirmar que a interface informa estado pendente/offline sem declarar sincronização concluída.
5. Fechar completamente a aba/PWA e abrir novamente ainda offline.
6. Confirmar que a sessão pendente, exercícios, séries e valores continuam presentes.
7. Restaurar a rede e aguardar a sincronização.
8. Confirmar no histórico que há uma única atividade, uma única sessão e cada série aparece uma única vez.

**Aprovação:** dados locais sobrevivem ao reinício; a interface não perde nem duplica registros; a sessão é sincronizada após a reconexão.

### 2. Interrupção durante sincronização

1. Com a conta A online, concluir outro treino descartável.
2. Usar throttling/offline no Network para interromper a conexão durante o envio (repetir em pontos diferentes do fluxo quando possível).
3. Restaurar a rede e aguardar a retomada automática ou acionar a ação de retry prevista na interface.
4. Conferir sessão, séries e atividade no histórico.

**Aprovação:** operações parcialmente concluídas podem ser repetidas sem duplicar sessão, séries ou atividade; falhas são sinalizadas e recuperáveis.

### 3. Duas abas da mesma conta

1. Abrir duas abas do NEXFIT autenticadas na conta A.
2. Preparar a mesma sessão pendente nas duas abas (não criar dois treinos diferentes).
3. Disparar a sincronização quase simultaneamente nas duas.
4. Aguardar ambas terminarem e atualizar o histórico.

**Aprovação:** existe somente um registro de sessão/atividade e cada série tem uma única identidade. Registrar se Web Locks está disponível e se a proteção entre abas foi observada; não inferir isso apenas pelo resultado final.

#### Diagnóstico isolado da API Web Locks (duas abas)

Antes do caso 3, é possível verificar a API nativa sem alterar dados de treino:

1. Abra duas abas do mesmo navegador e mesma origem NEXFIT.
2. Em cada aba, abra o Console.
3. Execute o código abaixo na primeira aba e, logo em seguida, na segunda, mudando apenas o rótulo.

```js
async function nexfitWebLockProbe(label) {
  if (!navigator.locks?.request) {
    console.warn('Web Locks indisponível neste navegador/contexto');
    return;
  }
  const startedAt = Date.now();
  await navigator.locks.request('nexfit-web-lock-probe:manual', { mode: 'exclusive' }, async () => {
    console.log(label, 'entrou no lock', new Date().toISOString());
    await new Promise(resolve => setTimeout(resolve, 5000));
    console.log(label, 'liberando lock após', Date.now() - startedAt, 'ms');
  });
  console.log(label, 'concluído');
}

nexfitWebLockProbe('aba-1'); // na segunda aba, usar 'aba-2'
```

**Resultado esperado:** a segunda aba só registra “entrou no lock” depois que a primeira registrar “liberando lock”. Se ambas entrarem simultaneamente, registrar falha e navegador/contexto. O teste usa uma chave isolada `nexfit-web-lock-probe:manual`; não interfere na fila real de sincronização nem grava dados.

**Limite:** esse diagnóstico confirma o comportamento nativo de Web Locks entre abas nessa origem. Não comprova, sozinho, a persistência offline, a retomada do treino ou a sincronização com o servidor; o caso 3 continua obrigatório.

### 3A. Fila de cancelamentos concorrente entre abas

Este caso valida a fila `nexfit-pending-workout-cancellations:<userId>`, separada da fila de snapshots de treino.

1. Na conta descartável A, abrir duas abas e preparar uma sessão de treino diferente em cada uma, com sessões criadas no servidor antes de ficar offline.
2. Confirmar que `navigator.locks?.request` existe nas duas abas; registrar navegador/versão. Se estiver ausente, marcar a limitação do fallback e não declarar concorrência protegida.
3. Colocar as duas abas offline usando o controle de rede do DevTools em cada contexto.
4. Cancelar a sessão da primeira aba e, em seguida ou quase simultaneamente, cancelar a sessão da segunda.
5. Inspecionar somente para leitura a chave `nexfit-pending-workout-cancellations:<userId>` no Local Storage. Confirmar que contém os dois IDs de sessão distintos, sem duplicatas e com o mesmo proprietário.
6. Recolocar a primeira aba online e iniciar a sincronização com throttling de rede suficiente para manter a operação em andamento.
7. Enquanto a primeira aba aguarda a resposta do servidor, cancelar na segunda aba uma terceira sessão descartável, mantendo-a offline nesse contexto. Confirmar que o novo ID foi acrescentado à fila.
8. Permitir que a sincronização da primeira sessão termine. Verificar que apenas o ID concluído foi removido e que a nova pendência continua na fila.
9. Reconectar a segunda aba e aguardar a sincronização da pendência restante.
10. Conferir no ambiente de homologação, com consultas somente leitura, que as sessões canceladas e suas séries foram removidas somente para os IDs preparados no teste.

**Aprovação:** nenhuma inclusão desaparece por gravação concorrente; a conclusão de um cancelamento remove somente o item confirmado; falhas de rede mantêm a pendência; nenhuma operação atravessa a identidade do atleta.

**Observação:** o Web Lock da fila deve ser liberado durante a chamada de rede. A chave `nexfit-workout-cancellations:<userId>` é independente de `nexfit-workout-sync:<userId>`; não se deve manter o primeiro lock durante o cancelamento remoto. Não editar manualmente o Local Storage durante a execução.

### 4. Isolamento na troca de conta

1. Com a conta A, criar uma sessão pendente e manter o dispositivo offline.
2. Sem sincronizar a sessão A, encerrar a sessão autenticada.
3. Entrar com a conta B no mesmo navegador.
4. Confirmar que a sessão A não é exibida nem enviada como se pertencesse à conta B.
5. Voltar à conta A e verificar que a sessão continua associada à conta correta e pode ser retomada.

**Aprovação:** nenhum dado de A é gravado sob B; a troca de conta interrompe operações incompatíveis; o dado pendente permanece isolado ao proprietário.

### 5. Concorrência entre dispositivos

1. Preparar uma sessão pendente da conta A no dispositivo 1.
2. Abrir a mesma conta A no dispositivo 2.
3. Se a sessão pendente for disponibilizada aos dois dispositivos pelo fluxo real, tentar sincronizar em paralelo.
4. Conferir o resultado no histórico e no banco de homologação por consultas somente leitura.

**Aprovação:** não há duplicidade ou perda de séries. Se não for possível reproduzir a mesma sessão nos dois dispositivos pelo fluxo suportado, registrar como não executável — não fabricar o cenário.

## Matriz de navegadores

Executar, quando disponíveis:

- Android: Chrome instalado como PWA e Chrome em aba.
- iOS: Safari em aba e PWA adicionada à Tela de Início.
- Desktop: Chrome/Edge em duas abas para o caso de concorrência.

Não considerar um navegador validado por extrapolação de outro. Registrar separadamente versões e resultados.

## Evidências e classificação

Para cada caso, registrar **Aprovado**, **Falhou** ou **Não executado**, com passos, resultado esperado/observado e evidência sem dados sensíveis. Uma execução em adaptador simulado ou Node.js não conta como teste real de navegador.

Não marcar os casos como concluídos no roadmap até haver evidência real. Problemas encontrados devem virar correção isolada e novo ciclo de teste. A validação de concorrência entre dispositivos depende de duas sessões reais e de dados de homologação.

### Modelo de registro de execução

Copie este bloco para cada combinação de navegador/dispositivo executada. Um único registro não valida outros navegadores nem outros tipos de instalação.

```text
Execução:
Data/hora e fuso:
Ambiente: homologação
Commit / build:
Sistema operacional e versão:
Dispositivo (modelo, se relevante):
Navegador e versão:
Modo: aba | PWA instalado
Conta descartável: A | B (não incluir e-mail ou identificador real)

Caso 1 — persistência offline: Aprovado | Falhou | Não executado
Caso 2 — interrupção durante envio: Aprovado | Falhou | Não executado
Caso 3 — sincronização em duas abas: Aprovado | Falhou | Não executado
Web Locks disponível: Sim | Não
Caso 3A — fila de cancelamentos: Aprovado | Falhou | Não executado
Caso 4 — troca de conta: Aprovado | Falhou | Não executado
Caso 5 — dois dispositivos: Aprovado | Falhou | Não executado

Resultado observado:
Diferenças em relação ao esperado:
Referência da evidência sanitizada:
Limpeza dos dados descartáveis: Concluída | Pendente
Responsável pela execução:
```

**Critério de evidência:** registrar contagens e estados observáveis (por exemplo, uma sessão, uma atividade e N séries) e anexar captura/log sanitizado quando necessário. Não anexar HAR, cookies, tokens, cabeçalhos de autorização, payloads com dados pessoais ou dumps integrais do Local Storage. Para cada falha, preservar o resultado antes de limpar os dados descartáveis.

Um caso marcado como **Não executado** não é aprovação parcial. A etapa do roadmap só pode ser encerrada quando os casos aplicáveis tiverem evidência no ambiente de homologação e a matriz de navegadores estiver explicitamente delimitada.

## Limpeza

Após registrar os resultados, remover somente os treinos e contas descartáveis criados para o teste, usando os meios administrativos autorizados do ambiente de homologação. Não executar exclusões amplas nem limpeza em produção.
