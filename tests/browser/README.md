# Testes de navegador — ciclo offline

O teste Playwright executa o módulo real `src/workouts/workout-sync-core.js` em Chromium e usa o armazenamento real do navegador (`localStorage`) para verificar persistência após reload, isolamento por proprietário e retry idempotente.

**Limite importante:** o adaptador de servidor é um double local e a indisponibilidade é simulada por ele. Este teste não autentica no NEXFIT, não chama Supabase, não valida o Service Worker de produção, não simula duas abas/dispositivos e não substitui o roteiro manual `docs/testes/roteiro-integracao-sync-offline-browser.md`. Portanto, ele aumenta a cobertura de navegador, mas não conclui a etapa 54 do roadmap.
