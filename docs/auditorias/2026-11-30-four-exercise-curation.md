# Curadoria técnica de quatro exercícios com divergência de categoria legada

**Data:** 30/11/2026  
**Fonte dos dados do catálogo:** consulta somente leitura ao Supabase NEXFIT, tabela `public.training_exercise_catalog` e relação `public.training_exercise_catalog_groups`.  
**Escopo:** Farmer walk, Levantamento terra sumô, Pullover com halter e Pullover na polia.

## Resultado

A revisão não encontrou evidência suficiente para alterar os grupos musculares estruturados atualmente associados aos quatro exercícios. As divergências apontadas pela auditoria anterior estão na categoria textual legada, que não deve ser usada para sobrescrever automaticamente a taxonomia estruturada.

| Exercício | Categoria legada | Grupo estruturado principal | Decisão |
|---|---|---|---|
| Farmer walk | Antebraços | Corpo inteiro | Manter grupo estruturado. A caminhada carregada envolve locomoção e estabilização do tronco; antebraços continuam relevantes para a pegada, mas não representam sozinhos o padrão global. |
| Levantamento terra sumô | Costas | Glúteos | Manter grupo estruturado. A literatura descreve participação de glúteos, posteriores da coxa, eretores da coluna e quadríceps, variando com técnica e execução. |
| Pullover com halter | Peito | Costas | Manter provisoriamente o grupo estruturado atual e a lista de músculos primários existente; a participação relativa de peitoral e latíssimo depende da execução, posição articular e alavanca. Não reduzir a classificação a um único músculo. |
| Pullover na polia | Peito | Costas | Manter grupo estruturado. A execução descrita é uma puxada com braços quase estendidos em direção às coxas, mais próxima do padrão de straight-arm pulldown e com ênfase dorsal. |

## Fundamentação e limites

### Farmer walk
O estudo de Ellestad et al. (2024) mediu reto abdominal, oblíquo externo, longuíssimo e multífidos durante carries e encontrou maior ativação dessas musculaturas no farmer's carry em comparação ao farmer's hold. O estudo não mediu diretamente todos os músculos envolvidos, portanto não é base para declarar que antebraços ou trapézio não participam. Sustenta apenas que a classificação como exercício de corpo inteiro é mais representativa do que a categoria legada isolada “Antebraços”.

Fonte: [The Quantification of Muscle Activation During the Loaded Carry Movement Pattern — International Journal of Exercise Science (2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11042841/).

### Levantamento terra sumô
A revisão “Understanding the Deadlift and Its Variations” descreve glúteo máximo, semitendíneo, semimembranoso, bíceps femoral e eretores da coluna entre os principais grupos recrutados nas variações do deadlift; o sumô também recruta quadríceps. A relação estruturada principal com Glúteos é plausível e não justifica substituir o grupo por Costas apenas por causa da categoria legada.

Fonte: [Understanding the Deadlift and Its Variations — Strength and Conditioning Journal](https://doi.org/10.1249/FIT.0000000000000570).

### Pullover com halter e Pullover na polia
A evidência não permite tratar as duas variações como equivalentes. Marchetti e Uchida (2011) observaram, em uma amostra pequena e sob condições específicas de pullover com barra, maior atividade EMG do peitoral maior que do latíssimo do dorso. Um estudo posterior comparando pullover com barra e straight-arm pulldown encontrou maior atividade de latíssimo na puxada com braços estendidos, enquanto o pullover enfatizou mais o peitoral e outros músculos avaliados. A execução com halter e a execução na polia devem, portanto, permanecer distinguíveis na curadoria; não há justificativa para migrar automaticamente ambas para Peito.

Fontes:
- [Marchetti & Uchida (2011) — PubMed](https://pubmed.ncbi.nlm.nih.gov/21975179/).
- [Comparison of Electromyographic Activity during Barbell Pullover and Straight Arm Pulldown Exercises (2022)](https://www.mdpi.com/2076-3417/12/21/11138).

## Decisão editorial

- Nenhum UUID, grupo estruturado, músculo, instrução ou vínculo foi alterado.
- A categoria legada foi preservada por compatibilidade; não é uma fonte de verdade para substituir o grupo estruturado.
- Os quatro exercícios foram revisados individualmente com evidência disponível. A revisão não equivale a uma avaliação clínica individual nem afirma que EMG isolada determina hipertrofia.
- Se futuramente houver mudança de taxonomia, ela deverá ser proposta separadamente, com justificativa específica e teste de impacto nos filtros e relatórios.

## Segurança da auditoria

As consultas ao Supabase foram executadas em transações `READ ONLY` e encerradas com `ROLLBACK`. Nenhuma migration, atualização de registro, vínculo, policy ou permissão foi aplicada.
