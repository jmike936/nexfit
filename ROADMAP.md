# Roadmap NEXFIT

Atualizado em 30/11/2026.

## Itens adicionados — sem prioridade definida

- [x] **Detalhar exercícios e séries no histórico de atividades do atleta:** ao abrir uma atividade concluída, permitir consultar os exercícios realizados e os dados de cada série em formato de tabela, com as colunas **Exercício | Repetições | Carga**. Cada linha representa uma série, com o exercício identificado e colunas de repetições/carga. PR #293 integrada e publicada em produção em 27/11/2026.
- [x] **Tornar a evolução mais compreensível:** revisar a apresentação dos indicadores para que o atleta entenda facilmente o que está evoluindo. Não apresentar a evolução como uma operação ou combinação pouco intuitiva de **carga × repetições**; usar indicadores e rótulos claros. O resumo semanal agora conta séries por grupo muscular, sem multiplicar carga por repetições; as métricas de carga, repetições e 1RM permanecem separadas. PR #293 integrada e publicada em produção em 27/11/2026.
- [x] **Corrigir a responsividade da página Evolução em celulares:** reduzir a ocupação visual e reorganizar as informações dos exercícios exibidas na parte inferior da página. Implementadas a compactação dos registros e cartões (PR #306) e as correções de largura/rolagem horizontal (PR #311). Validação visual confirmada pelo usuário em celular em 30/11/2026.
- [x] **Corrigir a imagem em “Ver execução” durante o treino:** corrigida a divergência da chave do cache local (Biblioteca já grava em `nexfit-exercise-library:v2`, enquanto a tela de treino consultava `v1`) e adicionado fallback de associação pelo nome normalizado quando o ID não coincidir. Mantidos o carregamento sob demanda e o cache offline (PR #310).
- [x] **Corrigir o botão de limpar pesquisa da Biblioteca em dispositivos móveis:** adicionado controle “X” explícito, acessível e funcional, exibido quando há texto e independente do botão nativo do navegador (PR #310).
- [x] **Simplificar a seleção de exercícios na Evolução:** exibir cada exercício uma única vez pelo nome, sem criar opções duplicadas por indicador ou fórmula. Os indicadores (Carga, 1RM estimado · Epley, 1RM estimado · Brzycki etc.) são selecionados separadamente, sem repetir o nome do exercício (PR #308 integrada e publicada em produção em 30/11/2026).
  - [x] Validar visualmente a nova seleção no celular: usuário confirmou em 30/11/2026 que cada exercício aparece uma única vez.
- [x] **Complementar a responsividade mobile da Evolução:** corrigidos os limites de largura intrínseca dos painéis, cartões e filtros; comparações semanais agora quebram linhas, enquanto tabela e gráfico mantêm rolagem horizontal apenas dentro de seus próprios contêineres (PR #311).

  - [x] Validar visualmente no dispositivo do usuário após publicação: responsividade e ausência de corte horizontal confirmadas em 30/11/2026. Validação em iOS/Safari e Android adicionais permanece pendente.


## Ideias de engajamento e progresso — sem prioridade definida

Backlog de produto para evoluir gradualmente, sem ordem ou compromisso de execução. As ideias devem respeitar os princípios de registro em poucos toques, social opcional e leve, e celebração do progresso individual — não apenas do desempenho absoluto.

- [ ] **Feed de treinos entre amigos + reações:** após a conclusão e sincronização de um treino, permitir que ele apareça no feed de pessoas que o atleta segue, com reações de um toque e comentários curtos. Participação social opcional, com controles de visibilidade e sem pressionar quem prefere treinar em privado.
- [ ] **Resumo de treino compartilhável:** gerar um card visual ao fim da sessão com duração, volume total, exercícios e recordes, pronto para compartilhar em redes sociais e WhatsApp. Não expor dados privados sem ação explícita do atleta.
- [x] **Recordes pessoais automáticos:** detectar e celebrar recordes de carga, repetições, 1RM estimado e duração, com histórico e destaque na conclusão/evolução. Implementação existente registrada na Prioridade 7; avaliar futuramente expansão para recordes de volume por exercício, sem duplicar a funcionalidade já entregue.
- [ ] **Metas e sequências semanais:** permitir metas como quantidade de treinos por semana e acompanhar semanas cumpridas com anel ou barra de progresso. Priorizar sequência semanal, sem penalizar dias de descanso. Complementa as metas/conquistas leves já listadas na Prioridade 10.
- [ ] **Gráfico de evolução por exercício:** apresentar linha do tempo de carga, volume e/ou 1RM estimado com leitura simples para responder “estou evoluindo?”. Evoluir a experiência já existente de gráficos por sessão e comparação de períodos, conforme Prioridade 7.
- [ ] **Desafios mensais individuais e em grupo:** desafios como maior volume no mês, 20 treinos em 30 dias ou 100 séries de costas, com selos de conclusão e participação voluntária.
- [ ] **Grupos e comunidades:** espaços por academia, turma ou equipe, com feed e atividades próprias; considerar também o uso por academias e personal trainers. Depende de desenho de permissões, privacidade e moderação.
- [ ] **Ranking por exercício:** comparação voluntária entre amigos em exercícios específicos, com categorias por faixa de peso ou nível para reduzir comparações injustas. Não transformar ranking em requisito de participação.
- [ ] **Resumo semanal, mensal e anual:** retrospectivas com treinos realizados, volume total, grupos musculares trabalhados e recordes; avaliar retrospectiva anual compartilhável. O resumo semanal básico já existe parcialmente; complementar com análises e períodos adicionais sem duplicar o que está implementado.
- [ ] **Mapa de calor muscular:** visualização da distribuição do estímulo muscular na semana, aproveitando os grupos principais/secundários da taxonomia do catálogo. Deixar clara a natureza aproximada da estimativa e evitar apresentar séries como medida clínica de estímulo.
- [ ] **Integrações com wearables e plataformas de saúde (futuro distante):** avaliar Apple Health, Google Health Connect, Garmin, Apple Watch e Wear OS para dados como frequência cardíaca, calorias e duração. Deixar explicitamente para uma etapa bem posterior; antes de qualquer integração, definir escopo, consentimento, minimização de dados, permissões, segurança, sincronização e compatibilidade.
- [ ] **Compartilhamento de fichas:** exportar uma ficha e permitir que outro usuário a importe e salve, preservando autoria, identificação dos exercícios e validação de compatibilidade.
- [x] **Diário e percepção de esforço (RPE/RIR):** registro opcional de percepção de esforço já disponível por série, com suporte offline, sincronização e histórico (Prioridade 7). Como evolução futura, avaliar observações rápidas por treino e percepção geral de como o atleta se sentiu.
- [ ] **Plano premium:** avaliar futuramente recursos pagos como análises avançadas, comparação entre períodos, metas personalizadas, filtros de histórico e relatórios de volume por grupo muscular. Não iniciar cobrança ou bloqueio de recursos sem definir proposta de valor, transparência e regras de acesso.
- [ ] **Privacidade granular:** permitir definir quem pode ver cada treino (público, amigos ou somente o próprio atleta) e ocultar dados sensíveis, como peso corporal. Deve anteceder ou acompanhar qualquer feed, comunidade, desafio ou ranking.

Princípios para orientar a implementação gradual:
- **Registro em poucos toques:** favorecer repetição do último treino e sugestões de carga baseadas na sessão anterior, sem criar etapas obrigatórias.
- **Social opcional e leve:** feed, grupos e rankings somente para quem escolher participar, com controles claros de privacidade.
- **Celebrar o progresso:** valorizar consistência e evolução individual, não apenas cargas absolutas ou comparação entre pessoas.
- **Integrações por último:** wearables e plataformas externas ficam no horizonte distante e não bloqueiam a evolução das funcionalidades internas.


## Acompanhamento físico e composição corporal — backlog gradual

Objetivo: complementar o acompanhamento dos treinos com a evolução corporal ao longo do tempo. Itens organizados pelas faixas de prioridade sugeridas, mas sem compromisso de execução imediata. A implementação deve respeitar privacidade, consentimento, linguagem positiva e caráter informativo — não clínico.

### Prioridade alta

- [ ] **Registro de peso corporal:** lançamento rápido com data e histórico; gráfico com média móvel de 7 dias para contextualizar oscilações diárias, sem ocultar o valor medido.
- [ ] **Medidas corporais:** registrar peitoral, cintura, abdômen, quadril, braço direito/esquerdo, antebraço, coxa direita/esquerda e panturrilha direita/esquerda. Exibir histórico por medida e variação em relação à medição anterior e ao início do acompanhamento; fornecer orientações consistentes de medição.
- [ ] **Fotos comparativas (antes/depois):** captura guiada em três posições (frente, lado e costas), com silhueta de referência para ajudar a padronizar o enquadramento; linha do tempo por data.
- [ ] **Comparador visual de fotos:** comparar duas datas lado a lado ou por slider sobreposto e apresentar, quando disponíveis, as variações de peso e medidas entre os registros.
- [ ] **Privacidade e proteção das fotos:** fotos privadas por padrão; compartilhamento somente mediante escolha explícita, inicialmente limitado ao personal/profissional vinculado e autorizado. Definir armazenamento protegido, consentimento explícito, exportação e exclusão definitiva a pedido do usuário, com fluxo compatível com a LGPD. Este item é requisito bloqueador para disponibilizar fotos ou compartilhamento profissional.

### Prioridade média

- [ ] **Composição corporal:** registrar percentual de gordura, massa magra e massa gorda, manualmente ou por importação futura de bioimpedância/balança inteligente. Exibir histórico e comparação entre avaliações, identificando a origem do dado e evitando falsa precisão.
- [ ] **Metas corporais:** metas opcionais de peso, medida ou composição, com prazo e barra de progresso. Projeções de ritmo devem ser apresentadas como estimativas incertas, sem prometer data de alcance nem incentivar mudanças inadequadas.
- [ ] **Lembretes de check-in:** notificações semanais ou quinzenais para pesagem, medidas ou fotos, em dia/horário escolhidos pelo usuário, com controles para pausar e cancelar.
- [ ] **Avaliações físicas periódicas:** fluxo de avaliação completa que reúna peso, medidas, fotos e composição corporal em um único registro datado, adequado a acompanhamentos mensais ou trimestrais. Permitir avaliações parciais quando o usuário não quiser registrar todos os dados.
- [ ] **Relatório de evolução:** exportação em PDF/imagem com comparação entre períodos, incluindo peso, medidas, fotos e desempenho nos treinos. Compartilhamento sempre iniciado pelo usuário e com prévia dos dados incluídos.

### Prioridade baixa / futuro

- [ ] **Correlação treino × corpo:** cruzar frequência/volume dos treinos com tendências de peso e medidas, deixando explícito que associação temporal não comprova causalidade.
- [ ] **Integração com balanças e plataformas de saúde:** avaliar Apple Health, Google Health Connect e balanças inteligentes para importação de peso/composição. Manter como etapa futura distante, alinhada ao backlog de integrações com wearables; exige consentimento, escopo mínimo, origem/rastreabilidade dos dados e permissões claras.
- [ ] **Indicadores complementares:** avaliar IMC, relação cintura-quadril e taxa metabólica estimada, com fórmulas, limitações e contexto informativo explícitos. Não apresentar como diagnóstico nem substituir avaliação profissional.
- [ ] **Acompanhamento por profissional:** painel para personal/nutricionista visualizar dados dos alunos somente com autorização explícita e revogável; permitir comentários em avaliações e acompanhamento de metas, respeitando permissões e isolamento por atleta.
- [ ] **Registros complementares:** avaliar hidratação, sono, alimentação simplificada e nível de energia diário. Manter o registro opcional e de baixo atrito, sem transformar o app em diário obrigatório.

Princípios de produto e segurança:
- **Tom positivo e sem julgamento:** destacar tendências e progresso individual; evitar linguagem que reforce pressão estética, vergonha ou comparação corporal.
- **Controle dos dados pelo usuário:** permitir consultar, ocultar, exportar e solicitar exclusão dos dados; explicar claramente o que é compartilhado e com quem.
- **Padronização das medições:** instruções claras para medir e fotografar em condições semelhantes (horário, luz, posição e método), registrando contexto suficiente para comparações mais confiáveis.
- **Informativo, não clínico:** explicar limitações de estimativas e deixar claro que indicadores não substituem avaliação de profissionais qualificados.
- **Privacidade antes da colaboração:** fotos, medidas e composição corporal são dados sensíveis; qualquer acesso profissional, exportação ou integração depende de consentimento e controles de acesso adequados.

Integração com o roadmap existente:
- A proposta de modelo de dados aditivo para avaliações, fotos e integrações já está documentada em `docs/propostas/modelo-medicao-avancada.md` (Prioridade 11). Este backlog detalha experiências de produto, mas não autoriza migrations nem coleta de novos dados.
- Avaliações, medidas corporais e fotos já aparecem como possibilidades gerais na Prioridade 11; este bloco detalha os fluxos e critérios sem duplicar a proposta técnica.
- Integrações com plataformas de saúde permanecem no futuro distante, em consonância com a seção “Ideias de engajamento e progresso”.
- Nenhuma alteração de banco de dados ou implementação de armazenamento de fotos está incluída nesta atualização documental.

## Validação real da sincronização offline

- [x] Reforçada a validação da resposta de titularidade no cancelamento: além da consulta por ID + atleta, a primitiva compartilhada agora confere que a linha retornada contém exatamente o ID solicitado e, quando presente, o `athlete_id` esperado; respostas inconsistentes interrompem o cancelamento antes de excluir séries. Testes cobrem ID divergente e proprietário divergente. PR #373 integrada; CI aprovado (lint, suíte e sintaxe) e Vercel produção READY. PWA 1.5.17 / build `20261130.016`, Service Worker v144.
- [x] Reforçada a validação dos timestamps da fila de cancelamentos: além do formato ISO, exige round-trip canônico para rejeitar datas impossíveis que `Date.parse` normalizaria (ex.: 30/02), com regressões para dia/mês/hora inválidos. PR #372 integrada; CI aprovado (lint, suíte e sintaxe) e Vercel produção READY. PWA 1.5.16 / build `20261130.015`, Service Worker v143.
- Auditoria de concorrência da fila de cancelamentos (PR #363): a gravação e a normalização agora usam Web Locks com chave independente por atleta; após cada exclusão remota, o sincronizador relê a fila atual sob lock antes de remover somente a sessão concluída, preservando inclusões feitas durante a chamada de rede. A chave é separada do lock de sincronização e não permanece bloqueada durante operações de rede. Teste automatizado simula duas abas. Limitação registrada: sem Web Locks, o fallback não oferece exclusão mútua entre abas; a validação nativa em navegadores/dispositivos reais permanece pendente. PR #369 adiciona regressão que insere uma segunda pendência durante a espera de rede e confirma que a limpeza da primeira não apaga a nova. Roteiro manual atualizado com o caso 3A para testar duas abas, inclusões concorrentes e limpeza seletiva em homologação; execução real ainda pendente.
- [ ] Executar testes de integração em navegador real para persistência offline, reinício do PWA/aba, retomada após reconexão e interrupção durante o envio.
- [ ] Validar concorrência entre duas abas da mesma conta, com registro da disponibilidade/uso de Web Locks.
- [ ] Validar troca de conta com sessão pendente, garantindo que dados de um atleta nunca sejam sincronizados sob outra identidade.
- [ ] Validar concorrência entre dois dispositivos com a mesma sessão, quando o fluxo real permitir reproduzir o cenário.
- [ ] Repetir a matriz em Chrome/Android, Safari/iOS (aba e PWA) e desktop; não extrapolar resultados entre navegadores.
  - Roteiro reproduzível: `docs/testes/roteiro-integracao-sync-offline-browser.md`.
  - Os testes automatizados usam adaptadores simulados e cobrem falhas temporárias, idempotência e corrida entre coordenadores independentes. A PR #349 extraiu o uso de Web Locks para `withCrossContextLock`, com modo `exclusive`, chave por atleta e fallback quando a API não existe; testes com duas instâncias e provedor de lock simulado confirmam exclusão mútua e fallback. Isso valida o contrato do helper, mas não substitui a execução da API nativa em navegador, PWA instalado ou dispositivos reais.
  - As PRs #351, #354 e #357 reforçaram a validação de snapshots locais: conferem a identidade do atleta/sessão e rejeitam estruturas malformadas, inclusive em listas aninhadas de séries/exercícios, cargas, progresso e objetos auxiliares, antes da restauração. A PR #359 centralizou o parse seguro do JSON e a validação de propriedade, aplicando o mesmo critério na restauração e na sincronização pendente; JSON corrompido, valores não-objeto e snapshots de outra conta são recusados. PR #359 integrada com CI aprovado e produção READY em PWA 1.5.12 / build `20261130.010` / SW v138. Os testes automatizados cobrem os contratos puros, mas não substituem a matriz de navegador/dispositivo.
  - A PR #361 reforçou a fila de cancelamentos offline: valida UUID, timestamp e identidade do atleta, remove entradas malformadas/duplicadas/de outra conta e confirma a titularidade da sessão (`training_sessions.id` + `athlete_id`) antes de excluir séries em `training_set_logs`. CI aprovado; produção READY em PWA 1.5.13 / build `20261130.011` / SW v139. Nenhuma alteração ou migration no Supabase.
  - A PR #362 centralizou o cancelamento online e offline: exige confirmação da sessão por `id` + `athlete_id` antes de apagar séries, interrompe em caso de troca de conta/falha e trata sessão já ausente de forma idempotente. CI aprovado; produção READY em PWA 1.5.14 / build `20261130.012` / SW v140. Nenhuma alteração ou migration no Supabase.
  - Ambiente obrigatório: homologação com contas descartáveis e dados isolados. Não executar estes cenários em produção nem alterar o Supabase de produção para viabilizá-los.
  - Manter todos os itens acima pendentes até anexar evidências reais por navegador/dispositivo.

## Publicação e cota da Vercel

- [x] Configurar Ignore Build Step na Vercel para pular deploy quando a alteração for somente Markdown, Supabase, testes ou workflows do GitHub Actions.
- [x] Definir que tarefas sem alteração executável do app não incrementam build PWA nem invalidam cache do Service Worker.
- [x] Confirmar no primeiro push elegível que a Vercel marca o build como ignorado para alterações somente documentais.
  - Validado em 27/11/2026 nos commits `458f81a` e `fce2698`: logs da Vercel confirmam que o comando retornou código 0 e cancelou o deploy por `Ignored Build Step`. A configuração compara os SHAs anterior/atual e ignora Markdown, `docs/`, `supabase/`, `tests/` e `.github/`; sem SHA anterior, permite o build por segurança.
- [x] Confirmar que alterações reais do app continuam publicando normalmente após a configuração: os merges #343 (`4190cab`) e #346 (`256b96d`) detectaram arquivos executáveis, registraram `Deployable application changes detected; running the build` e concluíram em produção como `READY` (`dpl_E9KVjfXGWhVG72ayejA43NmbEoyY` e `dpl_51fm8KXhkndP7HtTEbPGb7QbaNU9`).

- [x] Desativar deploys de Preview do projeto para evitar consumo da cota por PR/branches; CI do GitHub permanece como validação.
- [x] Documentar política de publicação: agrupar alterações, não forçar/repetir deploys, reservar produção para merges revisados e confirmar estado READY antes de declarar publicado.
- [x] Confirmar que Preview está desativado e pushes em branches/PRs não criam deploys: consultadas seis SHAs de PRs recentes (`70da42d`, `2d15bce`, `cf61d88`, `cf0ac03`, `b5d834b`, `7c312e7`), todas retornaram zero deployments na Vercel. O merge em `main` continua usando somente o ambiente de produção.
  - A configuração `previewDeploymentsDisabled=true` havia sido aplicada em 27/11/2026; a ausência de deployments para os SHAs de PR confirma o efeito operacional.
- [x] Extrair o Ignore Build Step para `scripts/vercel-ignore-build.sh`, com diagnóstico explícito para SHA anterior ausente, commit anterior indisponível, mudanças executáveis e erro de comparação; preservar fallback seguro (PR #333).
  - [x] Adicionar testes shell para as decisões de skip/build e executá-los no GitHub Actions (PR #333, CI aprovado).
  - [x] Atualizar a configuração do projeto Vercel para executar `bash scripts/vercel-ignore-build.sh`.
  - [x] Validar o novo comando em merges somente documentais: commits `01ea813` e `0e30895` executaram `bash scripts/vercel-ignore-build.sh`, registraram `No deployable application changes detected` e a Vercel cancelou os deployments com `Ignored Build Step` (exit code 0); nenhum build de produção foi consumido nos dois testes.
  - Primeiro uso do script: o deploy `e7e2246` ocorreu antes de a configuração nova ser ativada e usou o comando antigo. Depois, `a84e1b4` e `5732b63` executaram o script novo e construíram porque o único caminho executável detectado foi `scripts/vercel-ignore-build.sh` (adição/ajuste do próprio script). Ambos ficaram `READY`; nenhum alterou o app/PWA ou o Supabase.
  - [x] Corrigida a exclusão de Markdown na raiz com `:(exclude)*.md`; teste de integração usa repositório Git temporário real e confirma que Markdown raiz/subpastas, Supabase, testes e workflows não contam como mudança executável (PR #338).
  - O deploy `2761445` acionou build somente pela alteração de `scripts/vercel-ignore-build.sh`, que era esperada; terminou `READY`.
  - Testes com repositório Git temporário confirmam exclusão de Markdown raiz/subpastas, Supabase, testes e workflows; alteração em `index.html`, SHA/commit ausente ou erro de comparação retorna build (exit code 1).
  - [ ] Confirmar em uma alteração real do app que a Vercel continua publicando normalmente após a nova configuração; a matriz local/CI confirma exit code 1, mas não substitui um deploy funcional real.
  - O fallback continua seguro: SHA/commit ausente, erro de comparação ou mudança executável seguem para build; logs informam SHA anterior e caminhos que acionaram build.

## Infraestrutura PWA e atualizações

- [x] Corrigir o aviso recorrente de atualização causado por divergência entre `APP_BUILD` no HTML e `version.json`.
- [x] Validar automaticamente a consistência entre versão exibida, `version.json`, URLs dos scripts e assets do Service Worker no CI.
- [ ] Validar a atualização de ponta a ponta em iOS/Android após a publicação, incluindo instalação já existente e retorno do app em segundo plano.
  - [x] Validação funcional pós-publicação da versão 1.5.5 / build 20261130.003 no dispositivo do usuário: correções de Evolução, imagem durante o treino e limpeza da busca da Biblioteca confirmadas em 30/11/2026. A validação específica de ciclo de atualização em iOS/Safari e Android permanece pendente.


- [ ] Evoluir o mapa muscular para um atlas anatômico interativo: silhuetas mais realistas, músculos individuais identificáveis nas vistas frontal e posterior, distinção entre músculos primários e secundários e interação por toque para identificar cada região. Usar ilustrações próprias ou licenciadas e preservar o layout validado da tela “Ver execução” até que a nova experiência esteja pronta.

## Imagens demonstrativas próprias

- [x] Internalizar no GitHub do NEXFIT os 277 arquivos WEBP do inventário do catálogo, deduplicados por URL e organizados por slug/posição em `public/exercise-images/library/`.
- [x] Adicionar 24 imagens próprias (12 pares início/fim) em `public/exercise-images/custom/`, com manifesto de associação aos exercícios do catálogo.
- [x] Registrar origem, commit imutável e licença CC0-1.0 no manifesto; validar existência e assinatura RIFF/WEBP de todos os arquivos espelhados e personalizados em teste automatizado do CI.
- [x] Migrar o catálogo e os registros existentes de `training_exercises` para caminhos próprios (`/exercise-images/...`) após a publicação de produção; conferência final: zero URLs externas no catálogo e nos exercícios das fichas.
- [x] Preparar a Biblioteca e a tela de execução para aceitar imagens HTTPS legadas e caminhos locais seguros em `/exercise-images/`, mantendo cache offline e carregamento sob demanda.

Fonte inventariada: `MarvinNazari/exercise-images`, commit `2786aefa4b36a08faeca8114e0d1eb0af3ef6732`, licença CC0-1.0. A PR #282 foi integrada e publicada em produção (build 1.5.0). Os 277 arquivos do inventário e as 24 imagens próprias estão versionados; 301 caminhos distintos usados pelo catálogo foram conferidos contra os manifestos. O Supabase e 223 registros existentes de `training_exercises` foram migrados para caminhos locais; não restam URLs GitHub externas nesses campos. Dois exercícios do catálogo permanecem sem demonstração por falta de imagem correspondente confiável.

## Benchmark externo — Biblioteca SmartWorkout

Referência analisada em 24/11/2026: [SmartWorkout — Biblioteca de exercícios](https://smartworkout.app/pt/biblioteca-de-exerc%C3%ADcios).

A página apresenta uma biblioteca com mais de 1.000 exercícios e destaca:
- Vídeo demonstrativo, descrição da execução, erros comuns e músculos trabalhados em cada exercício.
- Navegação por grupos musculares (peito, costas, ombros, pernas, glúteos, braços, antebraços e abdômen).
- Filtros por equipamento/modalidade: barra, halteres, polia, máquinas, Smith, peso corporal, barra fixa, elásticos e kettlebell.
- Seções específicas para aquecimento e mobilidade.
- Integração da biblioteca com a montagem de fichas para alunos.

Diretriz para o NEXFIT: usar essas funcionalidades como referência de produto, sem copiar vídeos, textos, imagens ou banco de dados de terceiros. Priorizar conteúdo próprio/licenciado e manter catálogo, identidade canônica, RLS e cache offline já existentes.

Evolução planejada da Biblioteca NEXFIT:
- [x] Auditar a cobertura do catálogo por grupo, modalidade, equipamento e padrão; consulta no DBeaver confirmou cobertura estrutural de 197/197 exercícios nas quatro dimensões, sem vínculos inválidos (25/11/2026).
- [x] Expandir filtros por grupo, modalidade, equipamento e padrão de movimento na Biblioteca; validar a cobertura estrutural dos 197 exercícios no Supabase (197/197 nas quatro dimensões, sem vínculos inválidos; auditoria final em 25/11/2026).
- [x] Criar vocabulário de finalidades e filtro cumulativo na Biblioteca; migration `20261127173903_exercise_catalog_purposes.sql`, RLS e testes de CI implementados. Publicado no app 1.5.1 / build 20261127.002.
  - [x] Cadastrar Força, Hipertrofia, Aquecimento e Mobilidade em relação muitos-para-muitos, com aprovação e rastreabilidade dos vínculos.
  - [x] Curadoria piloto: 21 exercícios com Força, 134 com Hipertrofia e 136 exercícios distintos classificados (155 vínculos aprovados).
  - [x] Revisar a existência de exercícios específicos para Aquecimento e Mobilidade: auditoria do catálogo ativo encontrou zero vínculos e nenhum candidato inequívoco; seis menções a alongamento/mobilidade nas instruções são de exercícios de força, não justificam classificação. Nenhum vínculo criado. Relatório em `docs/auditorias/2026-11-27-warmup-mobility-purpose-review.md`.
  - [x] Adicionar filtro por finalidade na Biblioteca; somente finalidades com vínculos aprovados aparecem, e os exercícios sem classificação continuam visíveis quando o filtro está limpo.
  - [x] Validar filtro e migration no CI (PR #283 aprovada e integrada).
- [x] Preservar e apresentar o papel dos equipamentos no detalhe do exercício (principal, acessório e alternativa), mantendo compatibilidade com cache legado sem papel.
- [x] Implementar a estrutura aditiva e a interface da Biblioteca para dicas, erros comuns, estabilizadores e cuidados importantes; migration e fallback legado preparados, PR #277, build 1.4.9 publicado.
- [x] Confirmar no Supabase real a presença das quatro colunas opcionais de orientação estruturada (`execution_tips`, `common_mistakes`, `stabilizer_muscles`, `safety_notes`), todas como arrays.
- [x] Curar e revisar editorialmente o conteúdo técnico dos exercícios em lotes; manter campos vazios até revisão e medir cobertura por campo.
  - [x] Medir cobertura no Supabase: 191/191 exercícios ativos possuem conteúdo nos quatro campos estruturados (27/11/2026); revisão qualitativa concluída, sem campos editoriais vazios.
- [x] Suportar vídeos demonstrativos próprios/licenciados em MP4/WebM: coluna opcional `demonstration_video_url`, carregamento somente após ação do usuário, fallback para imagens e exclusão do cache automático do Service Worker; build 1.5.2 publicado. Nenhum vídeo foi vinculado ainda porque não há arquivos/URLs de vídeo fornecidos no acervo.
- [x] Permitir ao personal selecionar exercícios diretamente da biblioteca ao montar/editar treinos, mantendo vínculo com o ID canônico; seletor com busca e filtros estruturados na inclusão/edição, coberto por `tests/js/workout-catalog-picker.test.js`.
- [x] Criar curadoria e processo de revisão do conteúdo técnico antes de publicar orientações aos atletas; critérios e checklist em `docs/exercise-catalog-editorial-review.md`.
- [ ] Medir cobertura e qualidade do catálogo com testes/relatórios, sem prometer quantidade de exercícios sem conteúdo validado.

## Prioridade 1 — Integridade dos programas e histórico

- [x] Impedir que versões concorrentes sejam criadas com o mesmo número.
- [x] Impedir múltiplas versões pendentes simultâneas do mesmo programa.
- [x] Evitar abrir uma versão enquanto sua cópia de treinos e exercícios ainda está em andamento.
- [ ] Permitir alterações individuais do atleta/personal sem sobrescrever o programa compartilhado ou os demais treinos do atleta (fluxo de versão isolada em implementação).
- [ ] Preservar a continuidade do histórico, datas e contagens de execução dos treinos após alterações e confirmação de versões (incluindo compatibilidade com registros anteriores à identidade estável).
  - [ ] Aplicar reconciliação conservadora de identidades legadas por título e composição única do treino; validar as contagens após a execução do SQL.
  - [x] Preparar prévia somente leitura para contar candidatos, sessões e séries preservadas antes da migration (PR #291; consulta validada no PostgreSQL efêmero).
  - [x] Corrigir fallback de contagem: sessões com identidade estável não contaminam a contagem legada por título; erros de consulta ao histórico deixam de ser exibidos como zero.
- [x] Preservar a evolução de carga e tempo dos exercícios pela identidade estável entre versões, inclusive quando o exercício é renomeado; manter fallback por nome para registros legados.
- [x] Limitar o fallback de contagem por título a treinos legados sem identidade estável, evitando herdar histórico em treinos novos homônimos.
- [x] Definir identidade estável entre treinos/exercícios copiados entre versões, independente de renomeação.
- [ ] Permitir substituição isolada de um treino sem zerar o histórico dos demais.
  - [x] Garantir que novas versões copiem as identidades estáveis dos treinos e exercícios não alterados.

## Prioridade 2 — Exercícios por tempo

- [x] Adicionar modalidade de exercício por tempo, separada de peso/repetições.
- [x] Permitir duração-alvo com contagem regressiva automática (ex.: prancha por 40 segundos).
- [x] Permitir cronômetro livre, iniciado pelo atleta e encerrado ao concluir o exercício.
- [x] Registrar duração realizada em segundos, com suporte offline, sincronização e histórico.
- [x] Exibir evolução de duração dos exercícios temporizados, separada da evolução de carga.
- [x] Preservar compatibilidade com séries tradicionais de repetições e carga.

## Prioridade 3 — Confiabilidade do treino

- [x] Corrigir falha silenciosa ao iniciar treino causada por chamada a helper opcional de notificações inexistente; adicionar estado de carregamento e tratamento visível de exceções no toque de início.

- [x] Iniciar e retomar sessões offline.
- [x] Persistir séries pendentes localmente e sincronizá-las quando houver conexão.
- [x] Proteger o histórico e a evolução contra troca de conta.
- [ ] Continuar testando reconexão, retomada e concorrência entre abas/dispositivos.
  - [x] Extrair e testar as primitivas determinísticas de sincronização offline: isolamento por conta, merge de séries, payloads idempotentes, fila de cancelamento e single-flight por atleta.
  - [x] Testar o fluxo de sincronização com banco simulado: falha/retry, conclusão idempotente, corrida de criação de atividade e troca de conta durante upload.
  - [x] Ampliar a matriz de falhas/retry para interrupções ao persistir séries e ao inserir atividade concluída; confirmar retomada sem duplicar sessão, séries ou atividade (PR #318).
  - [x] Simular duas abas sincronizando a mesma sessão concluída sem Web Locks: preservar uma sessão, uma série e uma única atividade mesmo com corrida de inserção.
  - [x] Cobrir troca de conta durante a consulta do marcador da atividade e falhas na conclusão da sessão/consulta do marcador, sem criar atividade parcial.

## Prioridade 4 — Experiência e desempenho

- [x] Restaurar os controles `+` e `−` de ajuste de carga durante a execução do treino; correção publicada na PR #288 e validada em dispositivo móvel (27/11/2026).

- [x] Melhorar a sugestão de carga durante o descanso.
- [x] Revisar transições entre séries, exercícios e descansos: avanço protegido contra callbacks duplicados/atrasados, validação da etapa ativa, encerramento consistente de timers e retomada idempotente do descanso.
- [x] Ajustar a navegação de retorno durante a execução: ao tocar em Voltar dentro de um exercício, retornar à seleção/lista de exercícios do treino sem encerrar a sessão nem exigir confirmação de saída; solicitar “Sair sem finalizar” somente quando o atleta escolher sair do treino inteiro. Preservar séries já registradas e permitir selecionar outro exercício não iniciado (por exemplo, em caso de dor/lesão), sem marcar automaticamente o exercício anterior como concluído ou pulado.
- [x] Diferenciar claramente as ações de pular descanso, não realizar uma série e pular um exercício: pular descanso deve apenas encerrar a pausa; não realizar série/pular exercício deve sempre solicitar confirmação explícita e informar o impacto no registro do treino.
- [x] Exibir tela amigável de conclusão do treino com resumo, status de sincronização e próximos passos; continuar a substituição de mensagens nativas nas demais etapas.
- [x] Pular automaticamente o descanso após a última série de cada exercício.
- [x] Revisar indicadores de evolução e desempenho no celular: cartões mais legíveis em duas colunas, gráfico com rolagem horizontal quando necessário, valores recentes acessíveis abaixo do gráfico e identificação explícita do 1RM estimado (Epley).
- [x] Implementar a barra de navegação inferior com visual inspirado no Liquid Glass do iPhone: formato cápsula mais arredondado, transparência, desfoque, contraste e área de toque preservados.
  - [x] Exibir a foto de perfil no atalho de Perfil quando cadastrada.
  - [x] Sem foto, exibir o ícone de perfil centralizado em avatar circular.
  - [x] Manter o toque no avatar direcionando à tela Perfil e aplicar recorte circular sem distorção.
  - [ ] Validar o acabamento visual em iPhone/iOS Safari e Android após a próxima publicação.
- [x] Reduzir consultas e renderizações desnecessárias (consulta de exercícios e sessões do gerenciador agrupada para evitar N+1).
  - [x] Agrupar em lote as consultas de treinos e versões dos programas ativos e modelos públicos; gravar o cache offline uma vez por renderização.
  - [x] Revisar consultas restantes do gerenciador e histórico para eliminar N+1 sem alterar regras de acesso.
    - [x] Histórico: selecionar somente os campos usados e indexar séries em memória, sem buscas repetidas por série.
    - [x] Gerenciador: adiar a consulta dos treinos de gerenciamento e dos acessos/notificações até o usuário abrir os respectivos painéis recolhidos; buscar notificações e acessos em paralelo.
  - [x] Histórico: reduzir colunas retornadas nas consultas de sessões, exercícios e séries; evitar consultas `.in()` vazias e indexar séries por exercício/número para eliminar buscas repetidas durante a renderização.

## Prioridade 5 — Comunicação e orientação visual

- [x] Corrigir a navegação da Biblioteca: ao selecionar um menu com o detalhe de exercício aberto, fechar o detalhe e trazer a tela selecionada para primeiro plano; correção publicada na PR #288 e validada em dispositivo móvel (27/11/2026).
- [x] Substituir alertas, confirmações e prompts nativos por mensagens e diálogos consistentes em todas as áreas do aplicativo. Exceção intencional: `promptEvent.prompt()` permanece para acionar a API nativa de instalação PWA do navegador, não sendo um diálogo de alerta/entrada do app.
  - [x] Metas: substituir alertas por mensagens consistentes e trocar prompt/confirm nativos por diálogo acessível para atualizar progresso e excluir metas.
  - [x] Histórico: substituir prompt/confirm nativos na edição e exclusão de atividades por diálogos próprios, mantendo a validação de data, duração e observações.
  - [x] Registro de atividades e perfil: substituir alertas de validação/erro e o prompt de edição do nome por feedback e diálogos do próprio app; manter o prompt de instalação nativo do navegador, que é uma API específica da PWA.
- [x] Criar uma Biblioteca de Exercícios, acessível em área própria e fácil de encontrar, para consulta por atletas e personais.
  - [x] Organizar a biblioteca por nome e grupo muscular, com busca e filtros.
  - [x] Completar a cobertura de orientações objetivas para todos os exercícios ativos: 191/191 possuem instruções, dicas, erros comuns, estabilizadores e cuidados; seis registros permanecem inativos. Auditoria em `docs/auditorias/2026-11-27-exercise-guidance-coverage.md`.
    - [x] Auditar estaticamente o modelo e as migrações do catálogo; preparar diagnóstico somente leitura para medir a cobertura real no Supabase.
    - [x] Executar a auditoria somente leitura do catálogo no DBeaver e revisar os resultados reais; catálogo com 197 registros (191 ativos, 6 inativos), 191 instruções de execução preenchidas nos ativos e 361/361 exercícios de fichas vinculados a IDs canônicos.
    - [x] Criar e revisar instruções originais em português para todos os 197 exercícios ativos; confirmar cobertura de 197/197, sem alterar os campos históricos de `training_exercises`.
    - [x] Auditar os valores legados de `category` contra o grupo principal estruturado; revisão somente leitura de 191 exercícios ativos: 151 iguais, 40 divergências em sete pares semânticos, zero sem grupo principal/cardinalidade irregular. Relatório em `docs/auditorias/2026-11-27-category-vs-primary-group.md`; nenhum dado foi alterado.
      - [x] Incluir as duas consultas diagnósticas somente leitura na validação PostgreSQL do CI.
      - [x] Curadoria técnica individual de Farmer walk, Levantamento terra sumô, Pullover com halter e Pullover na polia concluída (30/11/2026): grupos estruturados atuais mantidos; divergências pertencem à categoria legada e não justificam alteração automática. Evidências e decisão documentadas em `docs/auditorias/2026-11-30-four-exercise-curation.md`. Nenhum dado do Supabase foi alterado.
    - [x] Definir a taxonomia estruturada de grupo de treino, modalidade, equipamento e padrão de movimento, com vocabulários controlados e arquitetura aditiva; preservar `category` e os campos de músculos.
    - [x] Auditar RLS, políticas, grants e default privileges reais do catálogo; manter leitura autenticada e negar acesso `anon` nas novas tabelas.
    - [x] Preparar migration, rollback e auditoria somente leitura em PR #271; concessões explícitas para `anon`, `authenticated` e `service_role`.
    - [x] Revisar e integrar a PR #271 após smoke test PostgreSQL: 22 migrations aplicadas e reaplicadas, RLS, grants, vocabulários, FKs e papéis de equipamento verificados em CI.
    - [x] Aplicar a migration de taxonomia e executar o verifier read-only no Supabase; RLS, policies, grants, vocabulários e FKs aprovados.
    - [x] Consolidar proposta técnica para os 197 exercícios por UUID; 124 classificações de alta confiança, 70 médias e 3 baixas; 4 equipamentos permanecem sem vínculo por evidência insuficiente.
    - [x] Separar implementos alternativos de acessórios no modelo de equipamento e acrescentar os padrões Protração e o equipamento Wrist roller.
    - [x] Revisar as classificações de confiança média/baixa e resolver os quatro equipamentos inicialmente pendentes com evidência das instruções; cobertura final de equipamento 197/197.
    - [x] Integrar a leitura da taxonomia na Biblioteca de Exercícios com filtros por grupo, modalidade, equipamento e padrão de movimento; fallback automático para `category` quando as tabelas/vínculos ainda não estiverem disponíveis; PR #272 aprovada no CI e integrada no build 1.4.6.
    - [x] Auditar as referências visuais do snapshot CC0 e validar a cobertura no catálogo real: 183/197 exercícios com imagens de início e fim (92,9%); 14 permanecem sem imagem por ausência de correspondência visual suficientemente fiel. A confirmação foi feita por consulta somente leitura no DBeaver em 25/11/2026.
    - [x] Internalizar as imagens demonstrativas no GitHub do NEXFIT e migrar o catálogo e as fichas existentes para caminhos locais `/exercise-images/library/...` e `/exercise-images/custom/...`; PR #282 publicada em produção, testes de integridade no CI e zero URLs externas restantes no catálogo/fichas.
    - [ ] Validar visualmente o carregamento online e offline em iOS/Android após a publicação, incluindo cache de imagens já consultadas.
  - [x] Revisar e padronizar a nomenclatura dos exercícios da biblioteca: corrigidos 12 nomes indevidamente em CAIXA ALTA, preservando UUIDs e `normalized_name`; 128 registros correspondentes de fichas foram sincronizados sem alterar identidades.
  - [x] Corrigir a apresentação dos papéis dos equipamentos na biblioteca; testes automatizados adicionados para papéis e compatibilidade com cache legado.
  - [x] Pré-carregar os metadados e instruções da biblioteca no dispositivo, com cache local por conta e atualização quando houver conexão; imagens são armazenadas no Cache Storage quando consultadas.
  - [x] Reutilizar o ID canônico do catálogo e o mesmo cache de imagens na biblioteca e durante a execução, sem criar registros ou cópias de arquivos de imagem.
- [x] Simplificar a tela durante a execução do treino: não exibir a imagem de execução permanentemente junto ao exercício.
  - [x] Exibir apenas um indicador discreto “Ver execução”.
  - [x] Ao tocar, abrir imagens, instruções e mapa muscular em modal, reutilizando a referência canônica e o cache da Biblioteca de Exercícios.
  - [x] Permitir abertura offline quando a imagem já estiver em cache e apresentar fallback claro quando o material não estiver disponível.
- [x] Adicionar imagens representativas aos treinos por grupo muscular (peito/tríceps, ombros, bíceps, costas, pernas etc.) para facilitar a identificação rápida. Usa o catálogo existente e seleção por foco muscular, com fallback sem alteração de dados.
- [x] Aprimorar o mapa ilustrativo do corpo na execução dos exercícios: refinar proporções e regiões musculares nas vistas frontal/posterior, melhorar a correspondência entre nomes e áreas destacadas, diferenciar com clareza músculos principais/secundários, e otimizar escala, leitura e interação em telas de celular.
  - [x] Exibir as vistas frontal e posterior simultaneamente, lado a lado, sem botões de alternância, com enquadramento responsivo e cores consistentes para músculos principais, secundários e demais regiões.
  - [x] Manter o mapa visível mesmo quando os nomes musculares do catálogo ainda não possuem correspondência visual; ampliar aliases anatômicos e informar regiões sem mapeamento.

## Prioridade 6 — Qualidade e engenharia (transversal)

- [x] Organizar os `.sql` da raiz em `supabase/migrations/` com ordem versionada, preservando os originais e documentando dependências, pré-requisitos e operações manuais.
- [x] Fazer auditoria estática individual das 19 migrações, classificando reexecução, operações sensíveis, dependências e riscos de rollback em `supabase/migrations/AUDIT.md`.
- [ ] Validar reprodução do zero e reexecução em PostgreSQL/Supabase descartável; conferir FKs do catálogo e políticas RLS com identidades distintas.
  - [x] Adicionar smoke test de instalação das 19 migrações em PostgreSQL 16 descartável, com camada mínima de compatibilidade Supabase e verificação inicial do isolamento RLS de `activities` (não substitui testes no Supabase local/real).
  - [x] Reaplicar as 19 migrações no mesmo banco descartável para verificar idempotência estrutural; validar separadamente os backfills com dados representativos.
  - [x] Testar isolamento RLS de programas, versões, treinos, exercícios, sessões e séries entre dois atletas, personal com leitura, personal com gestão e profissional sem vínculo.
  - [x] Auditar estaticamente as tabelas públicas e restringir EXECUTE de helpers SECURITY DEFINER; testar isolamento de fotos no PostgreSQL descartável.
  - [x] Executar a auditoria somente leitura no Supabase real em 27/11/2026: 29/29 tabelas `public` e 10/10 `storage` com RLS; bucket `athlete-avatars` privado e policies por UUID; 11 funções `SECURITY DEFINER` sem EXECUTE para `anon`; relatório em `docs/auditorias/2026-11-27-rls-storage-auth-readonly.md`. A revisão ponta a ponta continua aberta para testes PostgREST com identidades reais, configuração Auth e verificação da chave pública no cliente.
  - [x] Revisar o Security Advisor e os arquivos do cliente: a chave publicada usa prefixo `sb_publishable_` e não foram encontrados literais de chave `service_role`/secret nos arquivos cliente examinados. O advisor ainda aponta 11 RPCs `SECURITY DEFINER` acessíveis a `authenticated`, um `search_path` mutável pendente da migration #285 e proteção contra senhas vazadas desabilitada; todos exigem revisão individual/configuração antes de encerrar a auditoria.
  - [x] Revisar estaticamente os corpos das 11 funções `SECURITY DEFINER`: os fluxos de mutação vinculam as operações a `auth.uid()` e às permissões correspondentes; não houve revogação em lote.
  - [ ] Avaliar risco de enumeração de contas nas três RPCs que recebem e-mail e retornam mensagens distintas para conta existente/inexistente; definir proteção sem quebrar convite/compartilhamento.
  - [ ] Completar testes PostgREST com dois usuários autenticados distintos e revisar no Dashboard a proteção contra senhas vazadas, MFA, provedores e URLs de redirecionamento.
  - [x] Validar os backfills sensíveis 008, 010, 016 e 017 com fixtures sintéticas, incluindo preservação de sessões/séries e integridade das referências do catálogo (PostgreSQL 16 descartável; fixtures representativas aprovadas no CI).
- [ ] Criar testes automatizados para as regras críticas: identidade estável, reconciliação de histórico legado, contagem de execuções, evolução de carga/tempo e cálculo de volume.
- [ ] Criar testes de integração para sincronização offline (reconexão, retomada, concorrência entre abas/dispositivos).
  - [ ] **Validação real em navegador (não substituída por mocks):**
    - [ ] Com uma sessão em andamento, ficar offline, registrar séries e confirmar que o estado permanece salvo após recarregar/fechar e reabrir o app.
    - [ ] Reconectar e confirmar que sessão e séries pendentes são sincronizadas; repetir o ciclo para verificar que não há duplicação.
    - [ ] Interromper a conexão durante cada etapa de sincronização (sessão, séries e atividade concluída), reconectar e confirmar retomada idempotente.
    - [ ] Abrir a mesma conta em duas abas, provocar sincronização simultânea e confirmar que Web Locks serializa as tentativas quando disponível.
    - [ ] Repetir em navegador sem Web Locks (ou com a API indisponível) e confirmar que a restrição única/recuperação de corrida mantém uma única atividade.
    - [ ] Trocar de conta durante uma tentativa pendente e confirmar que nenhum dado da conta anterior é gravado/exibido na conta nova.
    - [ ] Repetir em iOS/Safari e Android/Chrome, incluindo retorno do app do segundo plano; registrar navegador, versão, conectividade e resultado.
  - [x] Cobertura automatizada determinística com banco/adaptador simulado: retry de falhas, idempotência, corrida de inserção entre abas simuladas sem Web Locks e troca de conta (PR #318 e #319). Esta cobertura não comprova comportamento real do navegador, Web Locks, armazenamento local ou PostgREST.
- [x] Adicionar lint e verificação automática no GitHub Actions a cada PR.
  - [x] Verificar sintaxe de todos os arquivos JavaScript da aplicação e dos testes em cada PR que altera JavaScript (incluído nesta PR).
  - [ ] Adotar lint sem mascarar problemas legados nem introduzir dependências desnecessárias.
  - [x] Iniciada adoção incremental de ESLint 10.16.0 na suíte `tests/js`, com configuração flat e regras de correção do núcleo do ESLint, sem supressões; execução no GitHub Actions a cada PR que altera JavaScript (PR #314).
  - [ ] Expandir o lint para todos os scripts da aplicação após declarar os ambientes/globais reais e tratar os avisos existentes sem desabilitar regras.
  - [x] Expandido para os módulos puros e independentes de sincronização, evolução, platô e períodos, além da suíte de testes (PR #316).
  - [x] Incluídos `exercise-evolution.js` e `workout-personal-records.js` no ESLint; removidos cinco valores/estados sem uso da Evolução sem alterar o comportamento (PR #326, CI aprovado).
  - [x] Incluído `exercise-library.js` após remover parâmetros `catch` sem uso e trocar atribuições DOM após `await` por atualizações de atributos (PR #328; CI aprovado).
  - [x] Incluído `workout-history.js` após remover estado sem consumo, substituir o handler de salvar por listener com ciclo de vida isolado e usar atributos para estado disabled (PR #329; CI aprovado).
  - [x] Incluído `sw.js` no ESLint/CI; validação de lint e sintaxe aprovada (PR #331), sem mudança no comportamento/cache PWA.
  - [x] Incluído `musculacao.js` no ESLint após corrigir 33 declarações/parâmetros sem uso e 13 alertas de possíveis corridas assíncronas, substituindo flags reatribuídas após `await` por travas baseadas em `Set` e isolando a restauração da sessão; ESLint, sintaxe e suíte de testes aprovados (PR #343). PWA atualizado para 1.5.6 / build `20261130.004`, Service Worker v132; deploy de produção READY confirmado.
  - [x] Aplicado `no-undef` ao único bloco inline de `index.html` por extração temporária no CI, com globais do navegador declarados explicitamente; corrigido listener órfão de `data-profile-history-filter` cuja variável não era lida (PR #346). ESLint, sintaxe e testes aprovados; PWA 1.5.7 / build `20261130.005`, Service Worker v133; deploy de produção READY confirmado.
  - [x] Habilitar `no-unused-vars` para variáveis locais (`vars: local`) e argumentos finais (`args: after-used`), mantendo declarações do escopo global fora desta etapa para não classificar como não utilizadas funções consumidas por handlers HTML ou módulos externos. A primeira execução identificou `cleanNotes` sem uso em `activityHTML`; a chamada pura de limpeza foi removida sem alterar a saída exibida. PWA 1.5.19 / build `20261130.018`, Service Worker v146, publicada READY.
  - [ ] Estender a verificação ao escopo global somente após declarar os contratos entre HTML e módulos.
  - [x] Estendido `no-unused-vars` ao escopo global (`vars: all`) após declarar os contratos externos no extrator de CI: handlers HTML e consumidores de scripts clássicos (`$`, `db`, `currentUser`, `activities`, utilitários e funções compartilhadas). O extrator acrescenta referências sintéticas apenas ao arquivo temporário analisado pelo ESLint; não altera o HTML/PWA servido. PR #392 integrada com ESLint, suíte automatizada e verificações de sintaxe aprovados.


Atualizado em 30/11/2026.

## Itens adicionados — sem prioridade definida

- [x] **Detalhar exercícios e séries no histórico de atividades do atleta:** ao abrir uma atividade concluída, permitir consultar os exercícios realizados e os dados de cada série em formato de tabela, com as colunas **Exercício | Repetições | Carga**. Cada linha representa uma série, com o exercício identificado e colunas de repetições/carga. PR #293 integrada e publicada em produção em 27/11/2026.
- [x] **Tornar a evolução mais compreensível:** revisar a apresentação dos indicadores para que o atleta entenda facilmente o que está evoluindo. Não apresentar a evolução como uma operação ou combinação pouco intuitiva de **carga × repetições**; usar indicadores e rótulos claros. O resumo semanal agora conta séries por grupo muscular, sem multiplicar carga por repetições; as métricas de carga, repetições e 1RM permanecem separadas. PR #293 integrada e publicada em produção em 27/11/2026.
- [x] **Corrigir a responsividade da página Evolução em celulares:** reduzir a ocupação visual e reorganizar as informações dos exercícios exibidas na parte inferior da página. Implementadas a compactação dos registros e cartões (PR #306) e as correções de largura/rolagem horizontal (PR #311). Validação visual confirmada pelo usuário em celular em 30/11/2026.
- [x] **Corrigir a imagem em “Ver execução” durante o treino:** corrigida a divergência da chave do cache local (Biblioteca já grava em `nexfit-exercise-library:v2`, enquanto a tela de treino consultava `v1`) e adicionado fallback de associação pelo nome normalizado quando o ID não coincidir. Mantidos o carregamento sob demanda e o cache offline (PR #310).
- [x] **Corrigir o botão de limpar pesquisa da Biblioteca em dispositivos móveis:** adicionado controle “X” explícito, acessível e funcional, exibido quando há texto e independente do botão nativo do navegador (PR #310).
- [x] **Simplificar a seleção de exercícios na Evolução:** exibir cada exercício uma única vez pelo nome, sem criar opções duplicadas por indicador ou fórmula. Os indicadores (Carga, 1RM estimado · Epley, 1RM estimado · Brzycki etc.) são selecionados separadamente, sem repetir o nome do exercício (PR #308 integrada e publicada em produção em 30/11/2026).
  - [x] Validar visualmente a nova seleção no celular: usuário confirmou em 30/11/2026 que cada exercício aparece uma única vez.
- [x] **Complementar a responsividade mobile da Evolução:** corrigidos os limites de largura intrínseca dos painéis, cartões e filtros; comparações semanais agora quebram linhas, enquanto tabela e gráfico mantêm rolagem horizontal apenas dentro de seus próprios contêineres (PR #311).

  - [x] Validar visualmente no dispositivo do usuário após publicação: responsividade e ausência de corte horizontal confirmadas em 30/11/2026. Validação em iOS/Safari e Android adicionais permanece pendente.


## Ideias de engajamento e progresso — sem prioridade definida

Backlog de produto para evoluir gradualmente, sem ordem ou compromisso de execução. As ideias devem respeitar os princípios de registro em poucos toques, social opcional e leve, e celebração do progresso individual — não apenas do desempenho absoluto.

- [ ] **Feed de treinos entre amigos + reações:** após a conclusão e sincronização de um treino, permitir que ele apareça no feed de pessoas que o atleta segue, com reações de um toque e comentários curtos. Participação social opcional, com controles de visibilidade e sem pressionar quem prefere treinar em privado.
- [ ] **Resumo de treino compartilhável:** gerar um card visual ao fim da sessão com duração, volume total, exercícios e recordes, pronto para compartilhar em redes sociais e WhatsApp. Não expor dados privados sem ação explícita do atleta.
- [x] **Recordes pessoais automáticos:** detectar e celebrar recordes de carga, repetições, 1RM estimado e duração, com histórico e destaque na conclusão/evolução. Implementação existente registrada na Prioridade 7; avaliar futuramente expansão para recordes de volume por exercício, sem duplicar a funcionalidade já entregue.
- [ ] **Metas e sequências semanais:** permitir metas como quantidade de treinos por semana e acompanhar semanas cumpridas com anel ou barra de progresso. Priorizar sequência semanal, sem penalizar dias de descanso. Complementa as metas/conquistas leves já listadas na Prioridade 10.
- [ ] **Gráfico de evolução por exercício:** apresentar linha do tempo de carga, volume e/ou 1RM estimado com leitura simples para responder “estou evoluindo?”. Evoluir a experiência já existente de gráficos por sessão e comparação de períodos, conforme Prioridade 7.
- [ ] **Desafios mensais individuais e em grupo:** desafios como maior volume no mês, 20 treinos em 30 dias ou 100 séries de costas, com selos de conclusão e participação voluntária.
- [ ] **Grupos e comunidades:** espaços por academia, turma ou equipe, com feed e atividades próprias; considerar também o uso por academias e personal trainers. Depende de desenho de permissões, privacidade e moderação.
- [ ] **Ranking por exercício:** comparação voluntária entre amigos em exercícios específicos, com categorias por faixa de peso ou nível para reduzir comparações injustas. Não transformar ranking em requisito de participação.
- [ ] **Resumo semanal, mensal e anual:** retrospectivas com treinos realizados, volume total, grupos musculares trabalhados e recordes; avaliar retrospectiva anual compartilhável. O resumo semanal básico já existe parcialmente; complementar com análises e períodos adicionais sem duplicar o que está implementado.
- [ ] **Mapa de calor muscular:** visualização da distribuição do estímulo muscular na semana, aproveitando os grupos principais/secundários da taxonomia do catálogo. Deixar clara a natureza aproximada da estimativa e evitar apresentar séries como medida clínica de estímulo.
- [ ] **Integrações com wearables e plataformas de saúde (futuro distante):** avaliar Apple Health, Google Health Connect, Garmin, Apple Watch e Wear OS para dados como frequência cardíaca, calorias e duração. Deixar explicitamente para uma etapa bem posterior; antes de qualquer integração, definir escopo, consentimento, minimização de dados, permissões, segurança, sincronização e compatibilidade.
- [ ] **Compartilhamento de fichas:** exportar uma ficha e permitir que outro usuário a importe e salve, preservando autoria, identificação dos exercícios e validação de compatibilidade.
- [x] **Diário e percepção de esforço (RPE/RIR):** registro opcional de percepção de esforço já disponível por série, com suporte offline, sincronização e histórico (Prioridade 7). Como evolução futura, avaliar observações rápidas por treino e percepção geral de como o atleta se sentiu.
- [ ] **Plano premium:** avaliar futuramente recursos pagos como análises avançadas, comparação entre períodos, metas personalizadas, filtros de histórico e relatórios de volume por grupo muscular. Não iniciar cobrança ou bloqueio de recursos sem definir proposta de valor, transparência e regras de acesso.
- [ ] **Privacidade granular:** permitir definir quem pode ver cada treino (público, amigos ou somente o próprio atleta) e ocultar dados sensíveis, como peso corporal. Deve anteceder ou acompanhar qualquer feed, comunidade, desafio ou ranking.

Princípios para orientar a implementação gradual:
- **Registro em poucos toques:** favorecer repetição do último treino e sugestões de carga baseadas na sessão anterior, sem criar etapas obrigatórias.
- **Social opcional e leve:** feed, grupos e rankings somente para quem escolher participar, com controles claros de privacidade.
- **Celebrar o progresso:** valorizar consistência e evolução individual, não apenas cargas absolutas ou comparação entre pessoas.
- **Integrações por último:** wearables e plataformas externas ficam no horizonte distante e não bloqueiam a evolução das funcionalidades internas.


## Acompanhamento físico e composição corporal — backlog gradual

Objetivo: complementar o acompanhamento dos treinos com a evolução corporal ao longo do tempo. Itens organizados pelas faixas de prioridade sugeridas, mas sem compromisso de execução imediata. A implementação deve respeitar privacidade, consentimento, linguagem positiva e caráter informativo — não clínico.

### Prioridade alta

- [ ] **Registro de peso corporal:** lançamento rápido com data e histórico; gráfico com média móvel de 7 dias para contextualizar oscilações diárias, sem ocultar o valor medido.
- [ ] **Medidas corporais:** registrar peitoral, cintura, abdômen, quadril, braço direito/esquerdo, antebraço, coxa direita/esquerda e panturrilha direita/esquerda. Exibir histórico por medida e variação em relação à medição anterior e ao início do acompanhamento; fornecer orientações consistentes de medição.
- [ ] **Fotos comparativas (antes/depois):** captura guiada em três posições (frente, lado e costas), com silhueta de referência para ajudar a padronizar o enquadramento; linha do tempo por data.
- [ ] **Comparador visual de fotos:** comparar duas datas lado a lado ou por slider sobreposto e apresentar, quando disponíveis, as variações de peso e medidas entre os registros.
- [ ] **Privacidade e proteção das fotos:** fotos privadas por padrão; compartilhamento somente mediante escolha explícita, inicialmente limitado ao personal/profissional vinculado e autorizado. Definir armazenamento protegido, consentimento explícito, exportação e exclusão definitiva a pedido do usuário, com fluxo compatível com a LGPD. Este item é requisito bloqueador para disponibilizar fotos ou compartilhamento profissional.

### Prioridade média

- [ ] **Composição corporal:** registrar percentual de gordura, massa magra e massa gorda, manualmente ou por importação futura de bioimpedância/balança inteligente. Exibir histórico e comparação entre avaliações, identificando a origem do dado e evitando falsa precisão.
- [ ] **Metas corporais:** metas opcionais de peso, medida ou composição, com prazo e barra de progresso. Projeções de ritmo devem ser apresentadas como estimativas incertas, sem prometer data de alcance nem incentivar mudanças inadequadas.
- [ ] **Lembretes de check-in:** notificações semanais ou quinzenais para pesagem, medidas ou fotos, em dia/horário escolhidos pelo usuário, com controles para pausar e cancelar.
- [ ] **Avaliações físicas periódicas:** fluxo de avaliação completa que reúna peso, medidas, fotos e composição corporal em um único registro datado, adequado a acompanhamentos mensais ou trimestrais. Permitir avaliações parciais quando o usuário não quiser registrar todos os dados.
- [ ] **Relatório de evolução:** exportação em PDF/imagem com comparação entre períodos, incluindo peso, medidas, fotos e desempenho nos treinos. Compartilhamento sempre iniciado pelo usuário e com prévia dos dados incluídos.

### Prioridade baixa / futuro

- [ ] **Correlação treino × corpo:** cruzar frequência/volume dos treinos com tendências de peso e medidas, deixando explícito que associação temporal não comprova causalidade.
- [ ] **Integração com balanças e plataformas de saúde:** avaliar Apple Health, Google Health Connect e balanças inteligentes para importação de peso/composição. Manter como etapa futura distante, alinhada ao backlog de integrações com wearables; exige consentimento, escopo mínimo, origem/rastreabilidade dos dados e permissões claras.
- [ ] **Indicadores complementares:** avaliar IMC, relação cintura-quadril e taxa metabólica estimada, com fórmulas, limitações e contexto informativo explícitos. Não apresentar como diagnóstico nem substituir avaliação profissional.
- [ ] **Acompanhamento por profissional:** painel para personal/nutricionista visualizar dados dos alunos somente com autorização explícita e revogável; permitir comentários em avaliações e acompanhamento de metas, respeitando permissões e isolamento por atleta.
- [ ] **Registros complementares:** avaliar hidratação, sono, alimentação simplificada e nível de energia diário. Manter o registro opcional e de baixo atrito, sem transformar o app em diário obrigatório.

Princípios de produto e segurança:
- **Tom positivo e sem julgamento:** destacar tendências e progresso individual; evitar linguagem que reforce pressão estética, vergonha ou comparação corporal.
- **Controle dos dados pelo usuário:** permitir consultar, ocultar, exportar e solicitar exclusão dos dados; explicar claramente o que é compartilhado e com quem.
- **Padronização das medições:** instruções claras para medir e fotografar em condições semelhantes (horário, luz, posição e método), registrando contexto suficiente para comparações mais confiáveis.
- **Informativo, não clínico:** explicar limitações de estimativas e deixar claro que indicadores não substituem avaliação de profissionais qualificados.
- **Privacidade antes da colaboração:** fotos, medidas e composição corporal são dados sensíveis; qualquer acesso profissional, exportação ou integração depende de consentimento e controles de acesso adequados.

Integração com o roadmap existente:
- A proposta de modelo de dados aditivo para avaliações, fotos e integrações já está documentada em `docs/propostas/modelo-medicao-avancada.md` (Prioridade 11). Este backlog detalha experiências de produto, mas não autoriza migrations nem coleta de novos dados.
- Avaliações, medidas corporais e fotos já aparecem como possibilidades gerais na Prioridade 11; este bloco detalha os fluxos e critérios sem duplicar a proposta técnica.
- Integrações com plataformas de saúde permanecem no futuro distante, em consonância com a seção “Ideias de engajamento e progresso”.
- Nenhuma alteração de banco de dados ou implementação de armazenamento de fotos está incluída nesta atualização documental.

## Validação real da sincronização offline

- [x] Reforçada a validação da resposta de titularidade no cancelamento: além da consulta por ID + atleta, a primitiva compartilhada agora confere que a linha retornada contém exatamente o ID solicitado e, quando presente, o `athlete_id` esperado; respostas inconsistentes interrompem o cancelamento antes de excluir séries. Testes cobrem ID divergente e proprietário divergente. PR #373 integrada; CI aprovado (lint, suíte e sintaxe) e Vercel produção READY. PWA 1.5.17 / build `20261130.016`, Service Worker v144.
- [x] Reforçada a validação dos timestamps da fila de cancelamentos: além do formato ISO, exige round-trip canônico para rejeitar datas impossíveis que `Date.parse` normalizaria (ex.: 30/02), com regressões para dia/mês/hora inválidos. PR #372 integrada; CI aprovado (lint, suíte e sintaxe) e Vercel produção READY. PWA 1.5.16 / build `20261130.015`, Service Worker v143.
- Auditoria de concorrência da fila de cancelamentos (PR #363): a gravação e a normalização agora usam Web Locks com chave independente por atleta; após cada exclusão remota, o sincronizador relê a fila atual sob lock antes de remover somente a sessão concluída, preservando inclusões feitas durante a chamada de rede. A chave é separada do lock de sincronização e não permanece bloqueada durante operações de rede. Teste automatizado simula duas abas. Limitação registrada: sem Web Locks, o fallback não oferece exclusão mútua entre abas; a validação nativa em navegadores/dispositivos reais permanece pendente. PR #369 adiciona regressão que insere uma segunda pendência durante a espera de rede e confirma que a limpeza da primeira não apaga a nova. Roteiro manual atualizado com o caso 3A para testar duas abas, inclusões concorrentes e limpeza seletiva em homologação; execução real ainda pendente.
- [ ] Executar testes de integração em navegador real para persistência offline, reinício do PWA/aba, retomada após reconexão e interrupção durante o envio.
- [ ] Validar concorrência entre duas abas da mesma conta, com registro da disponibilidade/uso de Web Locks.
- [ ] Validar troca de conta com sessão pendente, garantindo que dados de um atleta nunca sejam sincronizados sob outra identidade.
- [ ] Validar concorrência entre dois dispositivos com a mesma sessão, quando o fluxo real permitir reproduzir o cenário.
- [ ] Repetir a matriz em Chrome/Android, Safari/iOS (aba e PWA) e desktop; não extrapolar resultados entre navegadores.
  - Roteiro reproduzível: `docs/testes/roteiro-integracao-sync-offline-browser.md`.
  - Os testes automatizados usam adaptadores simulados e cobrem falhas temporárias, idempotência e corrida entre coordenadores independentes. A PR #349 extraiu o uso de Web Locks para `withCrossContextLock`, com modo `exclusive`, chave por atleta e fallback quando a API não existe; testes com duas instâncias e provedor de lock simulado confirmam exclusão mútua e fallback. Isso valida o contrato do helper, mas não substitui a execução da API nativa em navegador, PWA instalado ou dispositivos reais.
  - As PRs #351, #354 e #357 reforçaram a validação de snapshots locais: conferem a identidade do atleta/sessão e rejeitam estruturas malformadas, inclusive em listas aninhadas de séries/exercícios, cargas, progresso e objetos auxiliares, antes da restauração. A PR #359 centralizou o parse seguro do JSON e a validação de propriedade, aplicando o mesmo critério na restauração e na sincronização pendente; JSON corrompido, valores não-objeto e snapshots de outra conta são recusados. PR #359 integrada com CI aprovado e produção READY em PWA 1.5.12 / build `20261130.010` / SW v138. Os testes automatizados cobrem os contratos puros, mas não substituem a matriz de navegador/dispositivo.
  - A PR #361 reforçou a fila de cancelamentos offline: valida UUID, timestamp e identidade do atleta, remove entradas malformadas/duplicadas/de outra conta e confirma a titularidade da sessão (`training_sessions.id` + `athlete_id`) antes de excluir séries em `training_set_logs`. CI aprovado; produção READY em PWA 1.5.13 / build `20261130.011` / SW v139. Nenhuma alteração ou migration no Supabase.
  - A PR #362 centralizou o cancelamento online e offline: exige confirmação da sessão por `id` + `athlete_id` antes de apagar séries, interrompe em caso de troca de conta/falha e trata sessão já ausente de forma idempotente. CI aprovado; produção READY em PWA 1.5.14 / build `20261130.012` / SW v140. Nenhuma alteração ou migration no Supabase.
  - Ambiente obrigatório: homologação com contas descartáveis e dados isolados. Não executar estes cenários em produção nem alterar o Supabase de produção para viabilizá-los.
  - Manter todos os itens acima pendentes até anexar evidências reais por navegador/dispositivo.

## Publicação e cota da Vercel

- [x] Configurar Ignore Build Step na Vercel para pular deploy quando a alteração for somente Markdown, Supabase, testes ou workflows do GitHub Actions.
- [x] Definir que tarefas sem alteração executável do app não incrementam build PWA nem invalidam cache do Service Worker.
- [x] Confirmar no primeiro push elegível que a Vercel marca o build como ignorado para alterações somente documentais.
  - Validado em 27/11/2026 nos commits `458f81a` e `fce2698`: logs da Vercel confirmam que o comando retornou código 0 e cancelou o deploy por `Ignored Build Step`. A configuração compara os SHAs anterior/atual e ignora Markdown, `docs/`, `supabase/`, `tests/` e `.github/`; sem SHA anterior, permite o build por segurança.
- [x] Confirmar que alterações reais do app continuam publicando normalmente após a configuração: os merges #343 (`4190cab`) e #346 (`256b96d`) detectaram arquivos executáveis, registraram `Deployable application changes detected; running the build` e concluíram em produção como `READY` (`dpl_E9KVjfXGWhVG72ayejA43NmbEoyY` e `dpl_51fm8KXhkndP7HtTEbPGb7QbaNU9`).

- [x] Desativar deploys de Preview do projeto para evitar consumo da cota por PR/branches; CI do GitHub permanece como validação.
- [x] Documentar política de publicação: agrupar alterações, não forçar/repetir deploys, reservar produção para merges revisados e confirmar estado READY antes de declarar publicado.
- [x] Confirmar que Preview está desativado e pushes em branches/PRs não criam deploys: consultadas seis SHAs de PRs recentes (`70da42d`, `2d15bce`, `cf61d88`, `cf0ac03`, `b5d834b`, `7c312e7`), todas retornaram zero deployments na Vercel. O merge em `main` continua usando somente o ambiente de produção.
  - A configuração `previewDeploymentsDisabled=true` havia sido aplicada em 27/11/2026; a ausência de deployments para os SHAs de PR confirma o efeito operacional.
- [x] Extrair o Ignore Build Step para `scripts/vercel-ignore-build.sh`, com diagnóstico explícito para SHA anterior ausente, commit anterior indisponível, mudanças executáveis e erro de comparação; preservar fallback seguro (PR #333).
  - [x] Adicionar testes shell para as decisões de skip/build e executá-los no GitHub Actions (PR #333, CI aprovado).
  - [x] Atualizar a configuração do projeto Vercel para executar `bash scripts/vercel-ignore-build.sh`.
  - [x] Validar o novo comando em merges somente documentais: commits `01ea813` e `0e30895` executaram `bash scripts/vercel-ignore-build.sh`, registraram `No deployable application changes detected` e a Vercel cancelou os deployments com `Ignored Build Step` (exit code 0); nenhum build de produção foi consumido nos dois testes.
  - Primeiro uso do script: o deploy `e7e2246` ocorreu antes de a configuração nova ser ativada e usou o comando antigo. Depois, `a84e1b4` e `5732b63` executaram o script novo e construíram porque o único caminho executável detectado foi `scripts/vercel-ignore-build.sh` (adição/ajuste do próprio script). Ambos ficaram `READY`; nenhum alterou o app/PWA ou o Supabase.
  - [x] Corrigida a exclusão de Markdown na raiz com `:(exclude)*.md`; teste de integração usa repositório Git temporário real e confirma que Markdown raiz/subpastas, Supabase, testes e workflows não contam como mudança executável (PR #338).
  - O deploy `2761445` acionou build somente pela alteração de `scripts/vercel-ignore-build.sh`, que era esperada; terminou `READY`.
  - Testes com repositório Git temporário confirmam exclusão de Markdown raiz/subpastas, Supabase, testes e workflows; alteração em `index.html`, SHA/commit ausente ou erro de comparação retorna build (exit code 1).
  - [ ] Confirmar em uma alteração real do app que a Vercel continua publicando normalmente após a nova configuração; a matriz local/CI confirma exit code 1, mas não substitui um deploy funcional real.
  - O fallback continua seguro: SHA/commit ausente, erro de comparação ou mudança executável seguem para build; logs informam SHA anterior e caminhos que acionaram build.

## Infraestrutura PWA e atualizações

- [x] Corrigir o aviso recorrente de atualização causado por divergência entre `APP_BUILD` no HTML e `version.json`.
- [x] Validar automaticamente a consistência entre versão exibida, `version.json`, URLs dos scripts e assets do Service Worker no CI.
- [ ] Validar a atualização de ponta a ponta em iOS/Android após a publicação, incluindo instalação já existente e retorno do app em segundo plano.
  - [x] Validação funcional pós-publicação da versão 1.5.5 / build 20261130.003 no dispositivo do usuário: correções de Evolução, imagem durante o treino e limpeza da busca da Biblioteca confirmadas em 30/11/2026. A validação específica de ciclo de atualização em iOS/Safari e Android permanece pendente.


- [ ] Evoluir o mapa muscular para um atlas anatômico interativo: silhuetas mais realistas, músculos individuais identificáveis nas vistas frontal e posterior, distinção entre músculos primários e secundários e interação por toque para identificar cada região. Usar ilustrações próprias ou licenciadas e preservar o layout validado da tela “Ver execução” até que a nova experiência esteja pronta.

## Imagens demonstrativas próprias

- [x] Internalizar no GitHub do NEXFIT os 277 arquivos WEBP do inventário do catálogo, deduplicados por URL e organizados por slug/posição em `public/exercise-images/library/`.
- [x] Adicionar 24 imagens próprias (12 pares início/fim) em `public/exercise-images/custom/`, com manifesto de associação aos exercícios do catálogo.
- [x] Registrar origem, commit imutável e licença CC0-1.0 no manifesto; validar existência e assinatura RIFF/WEBP de todos os arquivos espelhados e personalizados em teste automatizado do CI.
- [x] Migrar o catálogo e os registros existentes de `training_exercises` para caminhos próprios (`/exercise-images/...`) após a publicação de produção; conferência final: zero URLs externas no catálogo e nos exercícios das fichas.
- [x] Preparar a Biblioteca e a tela de execução para aceitar imagens HTTPS legadas e caminhos locais seguros em `/exercise-images/`, mantendo cache offline e carregamento sob demanda.

Fonte inventariada: `MarvinNazari/exercise-images`, commit `2786aefa4b36a08faeca8114e0d1eb0af3ef6732`, licença CC0-1.0. A PR #282 foi integrada e publicada em produção (build 1.5.0). Os 277 arquivos do inventário e as 24 imagens próprias estão versionados; 301 caminhos distintos usados pelo catálogo foram conferidos contra os manifestos. O Supabase e 223 registros existentes de `training_exercises` foram migrados para caminhos locais; não restam URLs GitHub externas nesses campos. Dois exercícios do catálogo permanecem sem demonstração por falta de imagem correspondente confiável.

## Benchmark externo — Biblioteca SmartWorkout

Referência analisada em 24/11/2026: [SmartWorkout — Biblioteca de exercícios](https://smartworkout.app/pt/biblioteca-de-exerc%C3%ADcios).

A página apresenta uma biblioteca com mais de 1.000 exercícios e destaca:
- Vídeo demonstrativo, descrição da execução, erros comuns e músculos trabalhados em cada exercício.
- Navegação por grupos musculares (peito, costas, ombros, pernas, glúteos, braços, antebraços e abdômen).
- Filtros por equipamento/modalidade: barra, halteres, polia, máquinas, Smith, peso corporal, barra fixa, elásticos e kettlebell.
- Seções específicas para aquecimento e mobilidade.
- Integração da biblioteca com a montagem de fichas para alunos.

Diretriz para o NEXFIT: usar essas funcionalidades como referência de produto, sem copiar vídeos, textos, imagens ou banco de dados de terceiros. Priorizar conteúdo próprio/licenciado e manter catálogo, identidade canônica, RLS e cache offline já existentes.

Evolução planejada da Biblioteca NEXFIT:
- [x] Auditar a cobertura do catálogo por grupo, modalidade, equipamento e padrão; consulta no DBeaver confirmou cobertura estrutural de 197/197 exercícios nas quatro dimensões, sem vínculos inválidos (25/11/2026).
- [x] Expandir filtros por grupo, modalidade, equipamento e padrão de movimento na Biblioteca; validar a cobertura estrutural dos 197 exercícios no Supabase (197/197 nas quatro dimensões, sem vínculos inválidos; auditoria final em 25/11/2026).
- [x] Criar vocabulário de finalidades e filtro cumulativo na Biblioteca; migration `20261127173903_exercise_catalog_purposes.sql`, RLS e testes de CI implementados. Publicado no app 1.5.1 / build 20261127.002.
  - [x] Cadastrar Força, Hipertrofia, Aquecimento e Mobilidade em relação muitos-para-muitos, com aprovação e rastreabilidade dos vínculos.
  - [x] Curadoria piloto: 21 exercícios com Força, 134 com Hipertrofia e 136 exercícios distintos classificados (155 vínculos aprovados).
  - [x] Revisar a existência de exercícios específicos para Aquecimento e Mobilidade: auditoria do catálogo ativo encontrou zero vínculos e nenhum candidato inequívoco; seis menções a alongamento/mobilidade nas instruções são de exercícios de força, não justificam classificação. Nenhum vínculo criado. Relatório em `docs/auditorias/2026-11-27-warmup-mobility-purpose-review.md`.
  - [x] Adicionar filtro por finalidade na Biblioteca; somente finalidades com vínculos aprovados aparecem, e os exercícios sem classificação continuam visíveis quando o filtro está limpo.
  - [x] Validar filtro e migration no CI (PR #283 aprovada e integrada).
- [x] Preservar e apresentar o papel dos equipamentos no detalhe do exercício (principal, acessório e alternativa), mantendo compatibilidade com cache legado sem papel.
- [x] Implementar a estrutura aditiva e a interface da Biblioteca para dicas, erros comuns, estabilizadores e cuidados importantes; migration e fallback legado preparados, PR #277, build 1.4.9 publicado.
- [x] Confirmar no Supabase real a presença das quatro colunas opcionais de orientação estruturada (`execution_tips`, `common_mistakes`, `stabilizer_muscles`, `safety_notes`), todas como arrays.
- [x] Curar e revisar editorialmente o conteúdo técnico dos exercícios em lotes; manter campos vazios até revisão e medir cobertura por campo.
  - [x] Medir cobertura no Supabase: 191/191 exercícios ativos possuem conteúdo nos quatro campos estruturados (27/11/2026); revisão qualitativa concluída, sem campos editoriais vazios.
- [x] Suportar vídeos demonstrativos próprios/licenciados em MP4/WebM: coluna opcional `demonstration_video_url`, carregamento somente após ação do usuário, fallback para imagens e exclusão do cache automático do Service Worker; build 1.5.2 publicado. Nenhum vídeo foi vinculado ainda porque não há arquivos/URLs de vídeo fornecidos no acervo.
- [x] Permitir ao personal selecionar exercícios diretamente da biblioteca ao montar/editar treinos, mantendo vínculo com o ID canônico; seletor com busca e filtros estruturados na inclusão/edição, coberto por `tests/js/workout-catalog-picker.test.js`.
- [x] Criar curadoria e processo de revisão do conteúdo técnico antes de publicar orientações aos atletas; critérios e checklist em `docs/exercise-catalog-editorial-review.md`.
- [ ] Medir cobertura e qualidade do catálogo com testes/relatórios, sem prometer quantidade de exercícios sem conteúdo validado.

## Prioridade 1 — Integridade dos programas e histórico

- [x] Impedir que versões concorrentes sejam criadas com o mesmo número.
- [x] Impedir múltiplas versões pendentes simultâneas do mesmo programa.
- [x] Evitar abrir uma versão enquanto sua cópia de treinos e exercícios ainda está em andamento.
- [ ] Permitir alterações individuais do atleta/personal sem sobrescrever o programa compartilhado ou os demais treinos do atleta (fluxo de versão isolada em implementação).
- [ ] Preservar a continuidade do histórico, datas e contagens de execução dos treinos após alterações e confirmação de versões (incluindo compatibilidade com registros anteriores à identidade estável).
  - [ ] Aplicar reconciliação conservadora de identidades legadas por título e composição única do treino; validar as contagens após a execução do SQL.
  - [x] Preparar prévia somente leitura para contar candidatos, sessões e séries preservadas antes da migration (PR #291; consulta validada no PostgreSQL efêmero).
  - [x] Corrigir fallback de contagem: sessões com identidade estável não contaminam a contagem legada por título; erros de consulta ao histórico deixam de ser exibidos como zero.
- [x] Preservar a evolução de carga e tempo dos exercícios pela identidade estável entre versões, inclusive quando o exercício é renomeado; manter fallback por nome para registros legados.
- [x] Limitar o fallback de contagem por título a treinos legados sem identidade estável, evitando herdar histórico em treinos novos homônimos.
- [x] Definir identidade estável entre treinos/exercícios copiados entre versões, independente de renomeação.
- [ ] Permitir substituição isolada de um treino sem zerar o histórico dos demais.
  - [x] Garantir que novas versões copiem as identidades estáveis dos treinos e exercícios não alterados.

## Prioridade 2 — Exercícios por tempo

- [x] Adicionar modalidade de exercício por tempo, separada de peso/repetições.
- [x] Permitir duração-alvo com contagem regressiva automática (ex.: prancha por 40 segundos).
- [x] Permitir cronômetro livre, iniciado pelo atleta e encerrado ao concluir o exercício.
- [x] Registrar duração realizada em segundos, com suporte offline, sincronização e histórico.
- [x] Exibir evolução de duração dos exercícios temporizados, separada da evolução de carga.
- [x] Preservar compatibilidade com séries tradicionais de repetições e carga.

## Prioridade 3 — Confiabilidade do treino

- [x] Corrigir falha silenciosa ao iniciar treino causada por chamada a helper opcional de notificações inexistente; adicionar estado de carregamento e tratamento visível de exceções no toque de início.

- [x] Iniciar e retomar sessões offline.
- [x] Persistir séries pendentes localmente e sincronizá-las quando houver conexão.
- [x] Proteger o histórico e a evolução contra troca de conta.
- [ ] Continuar testando reconexão, retomada e concorrência entre abas/dispositivos.
  - [x] Extrair e testar as primitivas determinísticas de sincronização offline: isolamento por conta, merge de séries, payloads idempotentes, fila de cancelamento e single-flight por atleta.
  - [x] Testar o fluxo de sincronização com banco simulado: falha/retry, conclusão idempotente, corrida de criação de atividade e troca de conta durante upload.
  - [x] Ampliar a matriz de falhas/retry para interrupções ao persistir séries e ao inserir atividade concluída; confirmar retomada sem duplicar sessão, séries ou atividade (PR #318).
  - [x] Simular duas abas sincronizando a mesma sessão concluída sem Web Locks: preservar uma sessão, uma série e uma única atividade mesmo com corrida de inserção.
  - [x] Cobrir troca de conta durante a consulta do marcador da atividade e falhas na conclusão da sessão/consulta do marcador, sem criar atividade parcial.

## Prioridade 4 — Experiência e desempenho

- [x] Restaurar os controles `+` e `−` de ajuste de carga durante a execução do treino; correção publicada na PR #288 e validada em dispositivo móvel (27/11/2026).

- [x] Melhorar a sugestão de carga durante o descanso.
- [x] Revisar transições entre séries, exercícios e descansos: avanço protegido contra callbacks duplicados/atrasados, validação da etapa ativa, encerramento consistente de timers e retomada idempotente do descanso.
- [x] Ajustar a navegação de retorno durante a execução: ao tocar em Voltar dentro de um exercício, retornar à seleção/lista de exercícios do treino sem encerrar a sessão nem exigir confirmação de saída; solicitar “Sair sem finalizar” somente quando o atleta escolher sair do treino inteiro. Preservar séries já registradas e permitir selecionar outro exercício não iniciado (por exemplo, em caso de dor/lesão), sem marcar automaticamente o exercício anterior como concluído ou pulado.
- [x] Diferenciar claramente as ações de pular descanso, não realizar uma série e pular um exercício: pular descanso deve apenas encerrar a pausa; não realizar série/pular exercício deve sempre solicitar confirmação explícita e informar o impacto no registro do treino.
- [x] Exibir tela amigável de conclusão do treino com resumo, status de sincronização e próximos passos; continuar a substituição de mensagens nativas nas demais etapas.
- [x] Pular automaticamente o descanso após a última série de cada exercício.
- [x] Revisar indicadores de evolução e desempenho no celular: cartões mais legíveis em duas colunas, gráfico com rolagem horizontal quando necessário, valores recentes acessíveis abaixo do gráfico e identificação explícita do 1RM estimado (Epley).
- [x] Implementar a barra de navegação inferior com visual inspirado no Liquid Glass do iPhone: formato cápsula mais arredondado, transparência, desfoque, contraste e área de toque preservados.
  - [x] Exibir a foto de perfil no atalho de Perfil quando cadastrada.
  - [x] Sem foto, exibir o ícone de perfil centralizado em avatar circular.
  - [x] Manter o toque no avatar direcionando à tela Perfil e aplicar recorte circular sem distorção.
  - [ ] Validar o acabamento visual em iPhone/iOS Safari e Android após a próxima publicação.
- [x] Reduzir consultas e renderizações desnecessárias (consulta de exercícios e sessões do gerenciador agrupada para evitar N+1).
  - [x] Agrupar em lote as consultas de treinos e versões dos programas ativos e modelos públicos; gravar o cache offline uma vez por renderização.
  - [x] Revisar consultas restantes do gerenciador e histórico para eliminar N+1 sem alterar regras de acesso.
    - [x] Histórico: selecionar somente os campos usados e indexar séries em memória, sem buscas repetidas por série.
    - [x] Gerenciador: adiar a consulta dos treinos de gerenciamento e dos acessos/notificações até o usuário abrir os respectivos painéis recolhidos; buscar notificações e acessos em paralelo.
  - [x] Histórico: reduzir colunas retornadas nas consultas de sessões, exercícios e séries; evitar consultas `.in()` vazias e indexar séries por exercício/número para eliminar buscas repetidas durante a renderização.

## Prioridade 5 — Comunicação e orientação visual

- [x] Corrigir a navegação da Biblioteca: ao selecionar um menu com o detalhe de exercício aberto, fechar o detalhe e trazer a tela selecionada para primeiro plano; correção publicada na PR #288 e validada em dispositivo móvel (27/11/2026).
- [x] Substituir alertas, confirmações e prompts nativos por mensagens e diálogos consistentes em todas as áreas do aplicativo. Exceção intencional: `promptEvent.prompt()` permanece para acionar a API nativa de instalação PWA do navegador, não sendo um diálogo de alerta/entrada do app.
  - [x] Metas: substituir alertas por mensagens consistentes e trocar prompt/confirm nativos por diálogo acessível para atualizar progresso e excluir metas.
  - [x] Histórico: substituir prompt/confirm nativos na edição e exclusão de atividades por diálogos próprios, mantendo a validação de data, duração e observações.
  - [x] Registro de atividades e perfil: substituir alertas de validação/erro e o prompt de edição do nome por feedback e diálogos do próprio app; manter o prompt de instalação nativo do navegador, que é uma API específica da PWA.
- [x] Criar uma Biblioteca de Exercícios, acessível em área própria e fácil de encontrar, para consulta por atletas e personais.
  - [x] Organizar a biblioteca por nome e grupo muscular, com busca e filtros.
  - [x] Completar a cobertura de orientações objetivas para todos os exercícios ativos: 191/191 possuem instruções, dicas, erros comuns, estabilizadores e cuidados; seis registros permanecem inativos. Auditoria em `docs/auditorias/2026-11-27-exercise-guidance-coverage.md`.
    - [x] Auditar estaticamente o modelo e as migrações do catálogo; preparar diagnóstico somente leitura para medir a cobertura real no Supabase.
    - [x] Executar a auditoria somente leitura do catálogo no DBeaver e revisar os resultados reais; catálogo com 197 registros (191 ativos, 6 inativos), 191 instruções de execução preenchidas nos ativos e 361/361 exercícios de fichas vinculados a IDs canônicos.
    - [x] Criar e revisar instruções originais em português para todos os 197 exercícios ativos; confirmar cobertura de 197/197, sem alterar os campos históricos de `training_exercises`.
    - [x] Auditar os valores legados de `category` contra o grupo principal estruturado; revisão somente leitura de 191 exercícios ativos: 151 iguais, 40 divergências em sete pares semânticos, zero sem grupo principal/cardinalidade irregular. Relatório em `docs/auditorias/2026-11-27-category-vs-primary-group.md`; nenhum dado foi alterado.
      - [x] Incluir as duas consultas diagnósticas somente leitura na validação PostgreSQL do CI.
      - [x] Curadoria técnica individual de Farmer walk, Levantamento terra sumô, Pullover com halter e Pullover na polia concluída (30/11/2026): grupos estruturados atuais mantidos; divergências pertencem à categoria legada e não justificam alteração automática. Evidências e decisão documentadas em `docs/auditorias/2026-11-30-four-exercise-curation.md`. Nenhum dado do Supabase foi alterado.
    - [x] Definir a taxonomia estruturada de grupo de treino, modalidade, equipamento e padrão de movimento, com vocabulários controlados e arquitetura aditiva; preservar `category` e os campos de músculos.
    - [x] Auditar RLS, políticas, grants e default privileges reais do catálogo; manter leitura autenticada e negar acesso `anon` nas novas tabelas.
    - [x] Preparar migration, rollback e auditoria somente leitura em PR #271; concessões explícitas para `anon`, `authenticated` e `service_role`.
    - [x] Revisar e integrar a PR #271 após smoke test PostgreSQL: 22 migrations aplicadas e reaplicadas, RLS, grants, vocabulários, FKs e papéis de equipamento verificados em CI.
    - [x] Aplicar a migration de taxonomia e executar o verifier read-only no Supabase; RLS, policies, grants, vocabulários e FKs aprovados.
    - [x] Consolidar proposta técnica para os 197 exercícios por UUID; 124 classificações de alta confiança, 70 médias e 3 baixas; 4 equipamentos permanecem sem vínculo por evidência insuficiente.
    - [x] Separar implementos alternativos de acessórios no modelo de equipamento e acrescentar os padrões Protração e o equipamento Wrist roller.
    - [x] Revisar as classificações de confiança média/baixa e resolver os quatro equipamentos inicialmente pendentes com evidência das instruções; cobertura final de equipamento 197/197.
    - [x] Integrar a leitura da taxonomia na Biblioteca de Exercícios com filtros por grupo, modalidade, equipamento e padrão de movimento; fallback automático para `category` quando as tabelas/vínculos ainda não estiverem disponíveis; PR #272 aprovada no CI e integrada no build 1.4.6.
    - [x] Auditar as referências visuais do snapshot CC0 e validar a cobertura no catálogo real: 183/197 exercícios com imagens de início e fim (92,9%); 14 permanecem sem imagem por ausência de correspondência visual suficientemente fiel. A confirmação foi feita por consulta somente leitura no DBeaver em 25/11/2026.
    - [x] Internalizar as imagens demonstrativas no GitHub do NEXFIT e migrar o catálogo e as fichas existentes para caminhos locais `/exercise-images/library/...` e `/exercise-images/custom/...`; PR #282 publicada em produção, testes de integridade no CI e zero URLs externas restantes no catálogo/fichas.
    - [ ] Validar visualmente o carregamento online e offline em iOS/Android após a publicação, incluindo cache de imagens já consultadas.
  - [x] Revisar e padronizar a nomenclatura dos exercícios da biblioteca: corrigidos 12 nomes indevidamente em CAIXA ALTA, preservando UUIDs e `normalized_name`; 128 registros correspondentes de fichas foram sincronizados sem alterar identidades.
  - [x] Corrigir a apresentação dos papéis dos equipamentos na biblioteca; testes automatizados adicionados para papéis e compatibilidade com cache legado.
  - [x] Pré-carregar os metadados e instruções da biblioteca no dispositivo, com cache local por conta e atualização quando houver conexão; imagens são armazenadas no Cache Storage quando consultadas.
  - [x] Reutilizar o ID canônico do catálogo e o mesmo cache de imagens na biblioteca e durante a execução, sem criar registros ou cópias de arquivos de imagem.
- [x] Simplificar a tela durante a execução do treino: não exibir a imagem de execução permanentemente junto ao exercício.
  - [x] Exibir apenas um indicador discreto “Ver execução”.
  - [x] Ao tocar, abrir imagens, instruções e mapa muscular em modal, reutilizando a referência canônica e o cache da Biblioteca de Exercícios.
  - [x] Permitir abertura offline quando a imagem já estiver em cache e apresentar fallback claro quando o material não estiver disponível.
- [x] Adicionar imagens representativas aos treinos por grupo muscular (peito/tríceps, ombros, bíceps, costas, pernas etc.) para facilitar a identificação rápida. Usa o catálogo existente e seleção por foco muscular, com fallback sem alteração de dados.
- [x] Aprimorar o mapa ilustrativo do corpo na execução dos exercícios: refinar proporções e regiões musculares nas vistas frontal/posterior, melhorar a correspondência entre nomes e áreas destacadas, diferenciar com clareza músculos principais/secundários, e otimizar escala, leitura e interação em telas de celular.
  - [x] Exibir as vistas frontal e posterior simultaneamente, lado a lado, sem botões de alternância, com enquadramento responsivo e cores consistentes para músculos principais, secundários e demais regiões.
  - [x] Manter o mapa visível mesmo quando os nomes musculares do catálogo ainda não possuem correspondência visual; ampliar aliases anatômicos e informar regiões sem mapeamento.

## Prioridade 6 — Qualidade e engenharia (transversal)

- [x] Organizar os `.sql` da raiz em `supabase/migrations/` com ordem versionada, preservando os originais e documentando dependências, pré-requisitos e operações manuais.
- [x] Fazer auditoria estática individual das 19 migrações, classificando reexecução, operações sensíveis, dependências e riscos de rollback em `supabase/migrations/AUDIT.md`.
- [ ] Validar reprodução do zero e reexecução em PostgreSQL/Supabase descartável; conferir FKs do catálogo e políticas RLS com identidades distintas.
  - [x] Adicionar smoke test de instalação das 19 migrações em PostgreSQL 16 descartável, com camada mínima de compatibilidade Supabase e verificação inicial do isolamento RLS de `activities` (não substitui testes no Supabase local/real).
  - [x] Reaplicar as 19 migrações no mesmo banco descartável para verificar idempotência estrutural; validar separadamente os backfills com dados representativos.
  - [x] Testar isolamento RLS de programas, versões, treinos, exercícios, sessões e séries entre dois atletas, personal com leitura, personal com gestão e profissional sem vínculo.
  - [x] Auditar estaticamente as tabelas públicas e restringir EXECUTE de helpers SECURITY DEFINER; testar isolamento de fotos no PostgreSQL descartável.
  - [x] Executar a auditoria somente leitura no Supabase real em 27/11/2026: 29/29 tabelas `public` e 10/10 `storage` com RLS; bucket `athlete-avatars` privado e policies por UUID; 11 funções `SECURITY DEFINER` sem EXECUTE para `anon`; relatório em `docs/auditorias/2026-11-27-rls-storage-auth-readonly.md`. A revisão ponta a ponta continua aberta para testes PostgREST com identidades reais, configuração Auth e verificação da chave pública no cliente.
  - [x] Revisar o Security Advisor e os arquivos do cliente: a chave publicada usa prefixo `sb_publishable_` e não foram encontrados literais de chave `service_role`/secret nos arquivos cliente examinados. O advisor ainda aponta 11 RPCs `SECURITY DEFINER` acessíveis a `authenticated`, um `search_path` mutável pendente da migration #285 e proteção contra senhas vazadas desabilitada; todos exigem revisão individual/configuração antes de encerrar a auditoria.
  - [x] Revisar estaticamente os corpos das 11 funções `SECURITY DEFINER`: os fluxos de mutação vinculam as operações a `auth.uid()` e às permissões correspondentes; não houve revogação em lote.
  - [ ] Avaliar risco de enumeração de contas nas três RPCs que recebem e-mail e retornam mensagens distintas para conta existente/inexistente; definir proteção sem quebrar convite/compartilhamento.
  - [ ] Completar testes PostgREST com dois usuários autenticados distintos e revisar no Dashboard a proteção contra senhas vazadas, MFA, provedores e URLs de redirecionamento.
  - [x] Validar os backfills sensíveis 008, 010, 016 e 017 com fixtures sintéticas, incluindo preservação de sessões/séries e integridade das referências do catálogo (PostgreSQL 16 descartável; fixtures representativas aprovadas no CI).
- [ ] Criar testes automatizados para as regras críticas: identidade estável, reconciliação de histórico legado, contagem de execuções, evolução de carga/tempo e cálculo de volume.
- [ ] Criar testes de integração para sincronização offline (reconexão, retomada, concorrência entre abas/dispositivos).
  - [ ] **Validação real em navegador (não substituída por mocks):**
    - [ ] Com uma sessão em andamento, ficar offline, registrar séries e confirmar que o estado permanece salvo após recarregar/fechar e reabrir o app.
    - [ ] Reconectar e confirmar que sessão e séries pendentes são sincronizadas; repetir o ciclo para verificar que não há duplicação.
    - [ ] Interromper a conexão durante cada etapa de sincronização (sessão, séries e atividade concluída), reconectar e confirmar retomada idempotente.
    - [ ] Abrir a mesma conta em duas abas, provocar sincronização simultânea e confirmar que Web Locks serializa as tentativas quando disponível.
    - [ ] Repetir em navegador sem Web Locks (ou com a API indisponível) e confirmar que a restrição única/recuperação de corrida mantém uma única atividade.
    - [ ] Trocar de conta durante uma tentativa pendente e confirmar que nenhum dado da conta anterior é gravado/exibido na conta nova.
    - [ ] Repetir em iOS/Safari e Android/Chrome, incluindo retorno do app do segundo plano; registrar navegador, versão, conectividade e resultado.
  - [x] Cobertura automatizada determinística com banco/adaptador simulado: retry de falhas, idempotência, corrida de inserção entre abas simuladas sem Web Locks e troca de conta (PR #318 e #319). Esta cobertura não comprova comportamento real do navegador, Web Locks, armazenamento local ou PostgREST.
- [x] Adicionar lint e verificação automática no GitHub Actions a cada PR.
  - [x] Verificar sintaxe de todos os arquivos JavaScript da aplicação e dos testes em cada PR que altera JavaScript (incluído nesta PR).
  - [ ] Adotar lint sem mascarar problemas legados nem introduzir dependências desnecessárias.
  - [x] Iniciada adoção incremental de ESLint 10.16.0 na suíte `tests/js`, com configuração flat e regras de correção do núcleo do ESLint, sem supressões; execução no GitHub Actions a cada PR que altera JavaScript (PR #314).
  - [ ] Expandir o lint para todos os scripts da aplicação após declarar os ambientes/globais reais e tratar os avisos existentes sem desabilitar regras.
  - [x] Expandido para os módulos puros e independentes de sincronização, evolução, platô e períodos, além da suíte de testes (PR #316).
  - [x] Incluídos `exercise-evolution.js` e `workout-personal-records.js` no ESLint; removidos cinco valores/estados sem uso da Evolução sem alterar o comportamento (PR #326, CI aprovado).
  - [x] Incluído `exercise-library.js` após remover parâmetros `catch` sem uso e trocar atribuições DOM após `await` por atualizações de atributos (PR #328; CI aprovado).
  - [x] Incluído `workout-history.js` após remover estado sem consumo, substituir o handler de salvar por listener com ciclo de vida isolado e usar atributos para estado disabled (PR #329; CI aprovado).
  - [x] Incluído `sw.js` no ESLint/CI; validação de lint e sintaxe aprovada (PR #331), sem mudança no comportamento/cache PWA.
  - [x] Incluído `musculacao.js` no ESLint após corrigir 33 declarações/parâmetros sem uso e 13 alertas de possíveis corridas assíncronas, substituindo flags reatribuídas após `await` por travas baseadas em `Set` e isolando a restauração da sessão; ESLint, sintaxe e suíte de testes aprovados (PR #343). PWA atualizado para 1.5.6 / build `20261130.004`, Service Worker v132; deploy de produção READY confirmado.
  - [x] Aplicado `no-undef` ao único bloco inline de `index.html` por extração temporária no CI, com globais do navegador declarados explicitamente; corrigido listener órfão de `data-profile-history-filter` cuja variável não era lida (PR #346). ESLint, sintaxe e testes aprovados; PWA 1.5.7 / build `20261130.005`, Service Worker v133; deploy de produção READY confirmado.
  - [x] Habilitar `no-unused-vars` para variáveis locais (`vars: local`) e argumentos finais (`args: after-used`), mantendo declarações do escopo global fora desta etapa para não classificar como não utilizadas funções consumidas por handlers HTML ou módulos externos. A primeira execução identificou `cleanNotes` sem uso em `activityHTML`; a chamada pura de limpeza foi removida sem alterar a saída exibida. PWA 1.5.19 / build `20261130.018`, Service Worker v146, publicada READY.
  , `db`, `currentUser`, `activities` e funções compartilhadas). CI identificará declarações globais genuinamente sem uso antes da integração.
  - [x] Habilitar `caughtErrors: all`; CI identificou três bindings de erro não utilizados, substituídos por `catch` sem binding, sem alterar os tratamentos de erro. PR #390 integrada após CI aprovado; produção Vercel READY. PWA 1.5.20 / build `20261130.019`, Service Worker v147.
  - [x] Ativar `args: after-used` em `no-unused-vars` para detectar parâmetros finais não consumidos; CI aprovado na PR #388. Argumentos anteriores ao último argumento utilizado e parâmetros de erro capturado permanecem fora desta etapa.
  - [x] Ampliado o lint inline com oito regras adicionais de fluxo e consistência (`no-cond-assign`, `no-constant-binary-expression`, `no-constant-condition`, `no-dupe-else-if`, `no-misleading-character-class`, `no-self-compare`, `no-unsafe-finally` e `no-useless-backreference`); PR #375 integrada após CI aprovado. `no-unused-vars` continua adiado por depender do contrato global compartilhado.
  - [x] Ampliado o lint inline com oito regras adicionais de segurança e correção (`no-debugger`, `no-eval`, `no-new-func`, `no-new-wrappers`, `no-octal`, `no-script-url`, `no-useless-catch` e `no-useless-return`); PR #377 integrada após CI aprovado. Para satisfazer `no-useless-return`, removido um retorno redundante no fim de uma função sem alterar seu comportamento. Produção Vercel READY; PWA 1.5.18 / build `20261130.017`, Service Worker v145.
  - [x] Ampliado o lint inline com quatro regras de correção de expressões e regex (`no-extra-boolean-cast`, `no-extra-semi`, `no-invalid-regexp` e `no-regex-spaces`); PR #379 integrada após CI aprovado. Alteração somente de configuração/documentação, sem mudança no PWA.
  - [x] Ampliado o lint inline com quatro regras para construtores e lançamentos de erro (`no-array-constructor`, `no-new`, `no-object-constructor` e `no-throw-literal`); PR #381 integrada após CI aprovado. Alteração somente de configuração/documentação, sem mudança no PWA.
  - [x] Ampliado o lint inline com quatro regras de segurança para objetos e globais (`no-extend-native`, `no-global-assign`, `no-proto` e `no-prototype-builtins`); PR #383 integrada após CI aprovado. Varredura prévia confirmou ausência de chamadas `hasOwnProperty` diretas nos módulos auditados.
  - [x] Ampliado o lint inline com três regras de integridade de declarações e rótulos (`no-extra-label`, `no-labels` e `no-redeclare`, incluindo globais nativos); PR #385 integrada após CI aprovado. Alteração somente de configuração/documentação, sem mudança no PWA.
  - [ ] Avaliar regras adicionais de correção e segurança semântica em lotes pequenos; não habilitar regras que dependam de análise de uso entre arquivos sem antes declarar o contrato global.
  - [x] Segunda ampliação proposta: 14 regras adicionais de fluxo, construtores e consistência (`constructor-super`, `for-direction`, `getter-return`, `no-async-promise-executor`, `no-dupe-args`, `no-dupe-class-members`, `no-ex-assign`, `no-fallthrough`, `no-func-assign`, `no-irregular-whitespace`, `no-new-native-nonconstructor`, `no-setter-return`, `no-unexpected-multiline` e `use-isnan`). PR #368 integrada; ESLint inline, suíte de testes e verificações de sintaxe aprovados.
  - [x] Mapear handlers HTML e referências globais entre o bloco inline e os módulos de musculação, histórico, evolução e biblioteca; inventário em `docs/auditorias/2026-11-30-inline-global-scope.md`.
  - [x] Adicionar dez regras seguras de consistência/sintaxe ao lint inline (PR #366), mantendo `no-undef`; ESLint, suíte de testes e verificações de sintaxe aprovados. PR #366 integrada; sem alteração executável do PWA.
  
- [x] Reescrever o README: apresenta o app e sua arquitetura, configuração/segurança do Supabase, ordem dos SQLs, execução local, testes automatizados e política de publicação.
- [ ] Concluir auditoria RLS ponta a ponta: validar policies extras/permissivas, chamadas PostgREST, Storage/Auth e chave pública no front-end.
  - [x] Analisar os retornos reais de RLS/Storage, funções `SECURITY DEFINER`, grants efetivos e default privileges; identificar grants diretos a `anon` que a migration 19 não removia.
  - [x] Preparar migration idempotente de hardening, rollback emergencial e regressões SQL em CI; preservar CRUD autenticado e acesso de `service_role`.
  - [x] Corrigir o `search_path` mutável da função `nexfit_cleanup_deleted_workout_activity()` com `search_path = ''`, mantendo `SECURITY INVOKER` e sem alterar corpo, trigger ou permissões; PR #285 integrada após CI aprovado. Migration ainda não aplicada em produção.
  - [ ] Aplicar a migration 20 no Supabase real após backup e validação do aviso sobre os default privileges de `supabase_admin`; executar novamente as consultas de auditoria e confirmar os privilégios efetivos.
    - [ ] Bloqueio operacional: o backup pelo painel do Supabase não está disponível para o usuário; não aplicar hardening em produção até existir cópia recuperável verificada ou estratégia alternativa de recuperação aprovada.
    - [x] Documentado procedimento alternativo com Supabase CLI, proteção externa dos dumps, itens que exigem backup separado (Storage e configurações), e teste de restauração isolado em docs/procedimentos/backup-e-recuperacao-supabase.md. O backup real e o teste de restore continuam pendentes; nenhum dado foi exportado e nenhuma mudança foi feita no Supabase.
- [ ] Separar o JS da raiz em módulos (`src/`), sem alterar o comportamento.

## Prioridade 7 — Análise de evolução do atleta

- [x] Registrar RPE e/ou RIR opcional por série (com suporte offline, sincronização, exibição e edição no histórico).
- [x] Calcular 1RM estimado (Epley/Brzycki) por exercício, exibindo que é uma estimativa (PR #292 integrada; séries independentes no histórico, Epley até 12 repetições e Brzycki até 10, entradas inválidas rejeitadas; CI aprovado).
- [x] Detectar e destacar PRs automaticamente (carga, repetições, 1RM estimado, duração), com aviso de comemoração ao concluir o treino. Corrigido o repasse dos recordes para a tela de conclusão e a detecção no primeiro treino, sem histórico anterior.
  - [x] Calcular e destacar recordes pessoais de carga, repetições, 1RM estimado (Epley) e duração na tela Evolução, identificando as séries que estabeleceram cada recorde.
  - [x] Exibir aviso de comemoração ao concluir o treino quando uma nova melhor marca de carga, repetições, 1RM estimado (Epley) ou duração superar o histórico de sessões concluídas; a comparação só ocorre após sincronização confirmada e usa identidade estável do exercício.
- [x] Exibir resumo semanal por grupo muscular, contando séries registradas (sem multiplicar carga × repetições), aproveitando os músculos principais do catálogo e distribuindo as séries igualmente quando houver mais de um músculo principal no exercício (PR #293).
- [ ] Gráfico de tendência por exercício (carga, volume, 1RM estimado), comparando blocos/meses.
  - [x] Incluir gráficos por sessão para carga, volume total por sessão e 1RM estimado, mantendo a evolução de duração separada.
  - [x] Comparar períodos equivalentes por exercício, com seleção de 30, 90, 180 ou 365 dias e comparação da média por sessão contra o intervalo imediatamente anterior.
  - [ ] Comparar blocos de treino identificados no programa (micro/mesociclos) quando houver metadados de bloco.
- [x] Detectar possível estabilidade por exercício com critério conservador (mínimo de 5 sessões em 28 dias, comparação das médias das duas primeiras e duas últimas sessões, tolerância de 5%); diferenciar queda recente e orientar revisão de progressão, recuperação e execução sem prescrever deload automaticamente.
- [ ] Resumo semanal: o que melhorou, o que estagnou, aderência ao programa. O resumo objetivo de treinos, séries e exercícios realizados, com comparação à semana anterior, está implementado nesta PR; análise de melhora/estagnação e aderência permanece pendente até existir uma agenda planejada confiável.

## Prioridade 8 — Wellness e controle de carga

- [ ] Questionário diário rápido (menos de 1 minuto): sono, fadiga, dor, humor, prontidão.
- [ ] Carga interna por sessão (sRPE × duração) e acumulado semanal.
- [ ] Indicadores de carga aguda x crônica, apresentados como apoio à decisão e não como verdade absoluta.
- [ ] Mapa corporal de dor/lesão com histórico.
- [ ] Sugestão de redução de carga/deload quando os indicadores piorarem, sempre com decisão final do atleta/personal.

## Prioridade 9 — Painel do treinador

- [ ] Painel com todos os atletas: aderência, última sessão, PRs recentes, alertas.
- [ ] Feedback do atleta ao fim de cada sessão (nota, comentário, dor).
- [ ] Comentários do personal por treino/exercício.
- [ ] Níveis de permissão por perfil (atleta, personal) com RLS correspondente.
- [ ] Relatório de evolução em PDF para compartilhar.

## Prioridade 10 — Dados, privacidade e engajamento

- [ ] Exportação dos dados do atleta (CSV/JSON) e importação de treinos.
- [ ] LGPD: consentimento explícito para dados de saúde, política de privacidade, exclusão de conta e dos dados.
- [ ] Notificações e lembretes de treino (PWA push).
- [ ] Metas e conquistas leves (sequência de treinos, metas de carga).

## Prioridade 11 — Medição avançada

- [x] Elaborar proposta de modelo de dados aditivo para avaliações, VBT, resistência/FC, fotos e integrações, com RLS, consentimento e sincronização offline. Documento: `docs/propostas/modelo-medicao-avancada.md`.
- [ ] Aguardar aprovação do modelo e das permissões antes de criar migrations ou implementar coleta de dados.

- [ ] Avaliações e testes (1RM, salto, medidas corporais, fotos de progresso) com histórico e reavaliação agendada.
- [ ] Registro de velocidade da barra (VBT): velocidade média/pico por repetição, perfil carga-velocidade e perda de velocidade por série.
- [ ] Integração com sensores de VBT (Bluetooth) ou medição por câmera.
- [ ] Modalidades de resistência: distância, pace, FC e zonas, parciais.
- [ ] Integrações: Apple Health, Health Connect, Garmin, Strava.
