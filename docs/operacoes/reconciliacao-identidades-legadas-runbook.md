# Runbook — reconciliação de identidades legadas

## Estado e limite de execução

A migration `supabase/migrations/20261122001700_reconcile_legacy_workout_identities.sql` está **pendente**. Este documento prepara a operação; não autoriza nem executa a migration.

**Não executar em produção** até que todos os pré-requisitos abaixo estejam comprovados e haja aprovação explícita para a janela de mudança. A migration atual contém `BEGIN` e `COMMIT`, portanto não deve ser tratada como uma prévia reversível no SQL Editor: depois do `COMMIT`, um `ROLLBACK` separado não desfaz as alterações.

A alteração pretendida é limitada a `identity_id` em `training_subworkouts` e `training_exercises`. A migration declara não alterar sessões, séries, prescrições, datas ou contagens e não excluir registros. Essa declaração precisa ser confirmada por comparação antes/depois em ambiente restaurado.

## 1. Pré-requisitos obrigatórios

- [ ] Confirmar projeto Supabase, ambiente e branch corretos; registrar os identificadores no ticket da mudança.
- [ ] Confirmar que as migrations/pré-requisitos citados no cabeçalho do SQL já estão aplicados e que o estado real do schema corresponde ao esperado.
- [ ] Revisar a migration integralmente e obter revisão independente do SQL e dos critérios de elegibilidade.
- [ ] Confirmar a disponibilidade, retenção e procedimento de restauração do backup/PITR para o projeto e plano atuais. Não presumir que existe backup restaurável.
- [ ] Criar backup recuperável imediatamente antes da mudança e registrar horário, referência e responsável.
- [ ] Restaurar esse backup em projeto isolado e executar ali a migration exata.
- [ ] Guardar, em local seguro e com acesso restrito, a fotografia prévia dos pares `id, identity_id` das duas tabelas. Ela é necessária para uma reversão seletiva caso seja necessário restaurar somente os valores alterados.
- [ ] Confirmar janela de baixa atividade e plano de comunicação/interrupção, se necessário.
- [ ] Obter aprovação explícita para execução em produção, identificando o backup e o plano de rollback aprovados.

## 2. Prévia read-only e ensaio em ambiente restaurado

Antes do ensaio, executar os dois SELECTs de `supabase/operations/20261122001700_reconcile_legacy_workout_identities_preview.sql` no ambiente avaliado. O arquivo espelha os critérios da migration e apresenta identidade atual, identidade proposta e indicação de atualização necessária, sem executar DML/DDL. Revisar cada candidato, especialmente nomes normalizados e chaves de catálogo; a prévia não substitui a revisão independente nem o ensaio restaurado.

1. Restaurar o backup em projeto isolado; nunca usar a produção como ambiente de ensaio.
2. Registrar contagens totais e as contagens candidatas de subtreinos e exercícios antes da migration.
3. Exportar as linhas candidatas e seus valores originais de `identity_id`, com as chaves primárias e a versão/programa relacionados.
4. Executar a migration integral sem modificações no ambiente restaurado.
5. Comparar antes/depois:
   - quantidade de linhas em `training_subworkouts` e `training_exercises`;
   - valores alterados de `identity_id` e correspondência com os candidatos aprovados;
   - ausência de alterações em `training_sessions`, `training_set_logs`, prescrições e demais tabelas fora do escopo;
   - unicidade das identidades dentro de cada versão/subtreino e consistência entre versões do mesmo programa;
   - integridade referencial e funcionamento de leitura/edição de fichas e histórico.
6. Guardar os resultados, os arquivos de comparação e os logs do ensaio. Se qualquer diferença inesperada aparecer, interromper e corrigir o plano antes de considerar produção.

Os números da prévia histórica (27 treinos, 4 atualizações propostas em treinos/subtreinos, 216 exercícios, 33 atualizações propostas em exercícios, 33 sessões vinculadas e 291 séries vinculadas) são apenas uma referência antiga. Recalcular tudo no backup restaurado e novamente imediatamente antes da execução; divergências precisam ser explicadas, não normalizadas.

## 3. Checklist imediatamente antes da produção

- [ ] Backup/PITR recuperável confirmado e restauração testada.
- [ ] Fotografia prévia de `id, identity_id` salva e validada para ambas as tabelas.
- [ ] Contagens e lista de candidatos revisadas; nenhum candidato ambíguo ou inesperado.
- [ ] Resultado do ensaio aprovado.
- [ ] Plano de reversão preparado a partir da fotografia prévia, com atualização restrita às linhas efetivamente modificadas e validação de concorrência.
- [ ] Janela, responsável executor, observador e critérios de interrupção definidos.
- [ ] Aprovação explícita registrada.

Se algum item estiver pendente, **não executar**.

## 4. Execução controlada

1. Confirmar novamente o projeto/ambiente e a ausência de mudanças concorrentes nas fichas durante a janela.
2. Registrar horário de início e snapshot/backup escolhido.
3. Executar a migration aprovada uma única vez, sem editar o SQL durante a execução.
4. Guardar o resultado integral do SQL Editor e os avisos emitidos.
5. Executar as consultas de verificação pós-migração e comparar com os artefatos pré-mudança.
6. Interromper novas alterações se houver divergência, erro ou impacto inesperado; preservar logs e evidências.

A migration contém uma transação própria. Não presumir que cancelar a tela, executar `ROLLBACK` depois ou reexecutar o arquivo reverte uma execução já confirmada.

## 5. Reversão

A reversão não deve ser improvisada. Existem dois caminhos, escolhidos conforme o impacto:

- **Restauração integral:** restaurar o backup/PITR em um projeto substituto ou seguir o procedimento aprovado de recuperação do projeto. Avaliar cuidadosamente gravações legítimas ocorridas depois do backup antes de qualquer substituição.
- **Reversão seletiva:** usar a fotografia prévia para restaurar os `identity_id` originais somente nas linhas alteradas pela operação, com comparação do valor atual ao valor aplicado pela migration para evitar sobrescrever edições legítimas posteriores. O script deve ser gerado e revisado antes da janela, testado no ambiente restaurado e executado somente com aprovação.

Não usar uma reversão ampla por programa ou por nome: ela pode sobrescrever identidades válidas criadas depois da fotografia. Não atualizar sessões, séries ou outros dados como parte da reversão desta migration.

## 6. Critérios de sucesso e encerramento

- As contagens e linhas alteradas correspondem exatamente aos candidatos revisados.
- Nenhuma tabela fora do escopo foi modificada.
- Verificações de identidade e integridade passam.
- Fluxos de fichas, cópia/edição de versões e histórico são verificados no ambiente apropriado.
- Backup, prévia, diff antes/depois, logs, aprovação e resultado final ficam anexados ao registro da mudança.
- O roadmap só pode marcar a migration como concluída após evidência de execução e validação; documentação ou ensaio isolado não equivalem à execução em produção.

## Evidências ainda necessárias

- Backup/PITR de produção com restauração comprovada.
- Prévia atualizada e lista revisada de candidatos.
- Ensaio integral em cópia restaurada.
- Script seletivo de reversão testado.
- Aprovação explícita para a janela de produção.

Até que essas evidências existam, manter a migration 017 pendente.
