# Auditoria do escopo global do script inline

**Data:** 30/11/2026  
**Escopo:** `index.html`, `musculacao.js`, `workout-history.js`, `exercise-evolution.js` e `exercise-library.js`.

## Estrutura observada

- `index.html` contém um único bloco inline não vazio, extraído pelo script `scripts/extract-inline-script.mjs` para lint no CI.
- O bloco inline contém 78 declarações de funções nomeadas identificadas pela varredura estática.
- Foram identificados oito nomes de funções usados diretamente por atributos HTML `onclick`: `closeFeedback`, `closeInstallHelp`, `closeModal`, `go`, `openModal`, `openProfileSection`, `setAuthMode` e `signOut`. Sete aparecem como declarações de função no bloco inline; `closeModal` é exposta por atribuição a `window`.
- Como os atributos HTML são analisados fora do arquivo JavaScript extraído, referências feitas somente pelo HTML não aparecem como usos no escopo ESLint do bloco inline.

## Pontes globais observadas entre módulos

| Módulo | Referências compartilhadas identificadas |
|---|---|
| `musculacao.js` | Chamadas a `go`, `esc` e `normalizeHumanText`; acessos a `window.NexfitWorkoutSyncCore`, `window.NexfitWorkoutPersonalRecords`, `window.currentUser`, `window.db`, `window.render` e funções de reset/evolução/histórico. |
| `workout-history.js` | Chamada a `esc`; acessos a `window.currentUser`, `window.db`, `window.nexfitShowWorkoutDialog` e `window.resetWorkoutHistoryUserState`. |
| `exercise-evolution.js` | Chamadas a `esc`, `formatDuration`, `normalizeHumanText` e `render`; acessos aos módulos de evolução e funções de reset em `window`. |
| `exercise-library.js` | Chamadas a `init` e `render` compartilhadas com o shell da aplicação. |

A lista é um inventário estático de referências explícitas, não uma prova de que todos os caminhos de execução foram exercitados.

## Consequências para o lint

- `no-undef` permanece habilitado e validado no CI; os globais de navegador conhecidos estão declarados no arquivo de configuração inline.
- A primeira ampliação adicionou regras de consistência/sintaxe sem depender de inferência de uso entre arquivos.
- `no-unused-vars` permanece adiado: o HTML e os módulos externos podem consumir funções/valores que o arquivo inline, analisado isoladamente, aparenta não utilizar.
- Não adicionar declarações globais genéricas para silenciar alertas. Antes de ativar regras dependentes de uso, ampliar este inventário, declarar contratos por módulo e, preferencialmente, substituir handlers HTML inline por listeners explícitos onde for seguro.
- Não converter o bloco para `type="module"` sem uma migração planejada das dependências globais; isso mudaria o contrato de escopo atual.

## Próximos passos

1. Continuar a ampliação com regras sintáticas/semânticas que não dependam de contagem de referências entre arquivos.
2. Mapear os contratos de cada módulo à medida que forem tocados.
3. Reavaliar `no-unused-vars` somente depois de reduzir ou declarar explicitamente as pontes globais.
