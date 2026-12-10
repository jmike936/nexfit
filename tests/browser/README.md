# Testes de navegador — ciclo offline

O teste Playwright executa o módulo real `src/workouts/workout-sync-core.js` em Chromium e usa o armazenamento real do navegador (`localStorage`) e um Service Worker de fixture que pré-armazena a página e o módulo de sincronização. O teste desliga a rede do contexto Chromium, recarrega a página servida do cache e verifica persistência, isolamento por proprietário e retry idempotente após reconexão.

**Limite importante:** o adaptador de servidor é um double local e a indisponibilidade é simulada por ele. Este teste não autentica no NEXFIT, não chama Supabase, inclui um smoke test do `sw.js` de produção para cache do shell e fallback de navegação offline, mas não valida o fluxo autenticado com Supabase real, inclui teste nativo de Web Locks entre duas abas Chromium da mesma origem, mas não executa a sincronização autenticada real entre abas/dispositivos e não substitui o roteiro manual `docs/testes/roteiro-integracao-sync-offline-browser.md`. Portanto, ele aumenta a cobertura de navegador, mas não conclui a etapa 54 do roadmap.


## Prévia da Comunidade

`community-preview.spec.cjs` carrega o markup e o script reais da Comunidade em Chromium, sem autenticação ou backend. Verifica navegação por teclado e semântica das abas, isolamento do compositor entre mural/conexões, renderização de conteúdo potencialmente hostil como texto inerte, limpeza da prévia e largura em viewport móvel de 320 px. Esses testes cobrem somente a experiência local demonstrativa; não provam autorização cross-account, persistência ou segurança do backend.
