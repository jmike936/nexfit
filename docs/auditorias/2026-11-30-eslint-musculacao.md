# Auditoria inicial de ESLint — musculacao.js

Data: 30/11/2026

## Escopo verificado

- `musculacao.js`: 231.353 caracteres, carregado como script de navegador.
- `index.html`: 148.665 caracteres e 11 tags `script`; 10 são referências externas/locais e existe um único script inline com 71.462 caracteres.
- A configuração atual de ESLint usa regras de `no-unused-vars` e `require-atomic-updates`, mas ainda não habilita `no-undef`. Portanto, esta etapa não declara concluída a auditoria de globais/ambiente browser.

## Resultado da inclusão experimental

A inclusão de `musculacao.js` no mesmo conjunto de regras usado pelos módulos já lintados foi testada na PR #343. O GitHub Actions encontrou **46 erros** e interrompeu o job na etapa de lint:

- **33 ocorrências de `no-unused-vars`**: parâmetros de captura sem uso, parâmetros de callbacks sem uso, variáveis/estados atribuídos sem leitura e duas funções sem chamadas internas.
- **13 ocorrências de `require-atomic-updates`**: possíveis atualizações de estado após `await`, incluindo flags de ação, carregamento, criação, sessão, timers e salvamento/finalização de séries.

A lista completa de posições identificadas pelo CI está preservada na execução do workflow associada à PR #343 (run 46424725910). A falha é um diagnóstico do estado preexistente do módulo, não uma falha de sintaxe. Nenhuma alteração de runtime foi aplicada.

## Plano incremental seguro

1. Remover parâmetros/capturas sem uso e estados realmente mortos, verificando cada caso e preservando os retornos e efeitos necessários.
2. Tratar cada alerta de `require-atomic-updates` por ciclo de vida/identificador de operação, seguindo os padrões de propriedade de sessão já usados no módulo. Não trocar por supressões em lote.
3. Criar testes de regressão para os fluxos sensíveis de iniciar/finalizar treino, registrar/pular séries e carregar painéis antes de considerar a cobertura obrigatória.
4. Repetir o lint completo até zerar os erros e somente então integrar a inclusão do arquivo no gate de CI.
5. Mapear o script inline de `index.html` separadamente: declarar os globais reais de navegador e do app, extrair blocos para módulos somente em mudanças isoladas e habilitar `no-undef` por etapas.

## Segurança e publicação

- A PR #343 permanece como rascunho de diagnóstico; não deve ser integrada enquanto o CI estiver falhando.
- Nenhuma migration, consulta ou alteração no Supabase.
- Nenhuma alteração funcional, versão PWA ou deploy de produção.
