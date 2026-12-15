# Roteiro de avaliação conjunta — melhorias de qualidade

## Estado vigente consolidado — 15/12/2026

**Precedência:** esta seção é a fonte única do estado da qualidade. Ela prevalece sobre tabelas históricas que ainda tratam estes recortes como ausentes ou "não iniciados", inclusive em [REFINAMENTOS_POS_INTEGRACAO_M01.md](REFINAMENTOS_POS_INTEGRACAO_M01.md), [QUALIDADE_01.md](QUALIDADE_01.md) e [INICIO_NO_CODEX.md](INICIO_NO_CODEX.md). As seções seguintes preservam o histórico de cada integração. **QUALIDADE-01 e M02 continuam abertos.** Publicação e teste automatizado não são aprovação manual.

**Versão jogável e registro posterior.** O jogo servido no Pages vem da fonte `d976d655` (promoção de favoritos e adagas). Os commits seguintes de `develop`, até `f0c6f75`, alteram só `doc/` e `tools/`: registram evidências, manifesto e publicação. Entre `d976d655` e `f0c6f75` não há diferença em `js/`, `data/`, `img/`, `audio/`, `fonts/` nem `index.html`. A prévia anterior, `205e472`, está preservada no histórico abaixo.

| Situação | Itens | Fonte |
| --- | --- | --- |
| **Integradas e publicadas para teste** | Comparação de equipamentos (**aprovada visualmente**); avisos de quests (REF06); tela de atributos (REF15 visual); transição de descanso (REF12, fade); destaque de loot raro; consulta de habilidades (REF15 visual), publicadas primeiro em `205e472`; favoritos de atalhos (REF01), arma na mão da Alta-elfa e amostra de estocada da Bretã (REF09), acrescentados em `d976d655`. As nove estão na fonte servida `d976d655` | seções abaixo; documentos `*_QUALIDADE.md` de cada entrega |
| **Propostas visuais separadas, não ativadas** | fundo de batalha imperial (REF03); contraste de pisos de Stonekeep (REF17); retratos raciais (amostra única: nórdico M; 16 candidatos não aprovados); porta lateral; porta inicial e Shift Gate (REF08, candidatas A e B); gerações da aranha; composição narrativa; paleta dos menus; protótipo de menu; modernização do título (REF16) | branches `feature/qualidade-…` de mesmo nome; nenhuma é ancestral de `develop` |
| **Estudos documentais concluídos** | análise do menu principal (integrada como documento, sem remover comandos); roteiro de avaliação; blocos narrativos por ilustração (REF07); revisão de loot; uso da janela desktop (REF14) | `ANALISE_MENU_PRINCIPAL_QUALIDADE.md` e este roteiro em `develop`; os demais nas branches `qualidade-blocos-narrativos`, `qualidade-revisao-loot` e `qualidade-janela-desktop` |
| **Testes manuais pendentes** | todos os recortes integrados, exceto a comparação de equipamentos: percurso público curto e roteiro de favoritos e adagas abaixo. Aparelho físico e toque real não foram testados em nenhuma entrega | seções "Percurso público curto" e "Roteiro público" |
| **Decisões do responsável** | avaliação visual de cada proposta separada; manter ou renomear "Estocada pesada — adaga" (alternativa registrada: "Punhalada"); se a proposta de reorganização do menu avança; arco de pedra da porta inicial, que exigiria alterar o mapa; extensão de REF09 a outras identidades; estudos de surpresa e respawn no descanso (REF12); seleção da próxima janela de QUALIDADE-01 | documentos de cada item; [QUALIDADE_01.md](QUALIDADE_01.md) |

Manutenção técnica fora do runtime: `validate-battle-motion.cjs` e `validate-narrative.cjs` foram recuperados na branch `feature/qualidade-validadores`, ainda não integrada (`doc/VALIDADORES_QUALIDADE.md` nessa branch). A suíte completa não está aprovada.

## Favoritos e duas amostras de adaga — integração para teste (15/12/2026)

**Estado vigente:** três entregas autorizadas reunidas em `feature/m02-integracao-favoritos-adagas`, baseada em `develop 5e340ca`. Remotos confirmados: favoritos `d70072285114e1ab64b5852f6090b0242a55c70f`, mãos `98b6588dbcba7ca71b873ece249759fa6c2a2ea6`, estocada `bf4d794f4ca0a260159529067c046c7603e59a63`. Merges `30ee9a4`, `57e293a`, `20a281e`; nenhum merge repetido. Publicação e promoção são autorização técnica para teste, **sem aprovação manual/visual presumida**. As seis melhorias anteriores, seus aceites específicos e os testes integrados adiados continuam válidos nos limites registrados abaixo.

**Prévia vigente:** [jogo](https://tjsp-lalecrim.github.io/Arena/), fonte **d976d655c233321d654b989bdb1aec4c8459406c**, [execução49645908235](https://github.com/tjsp-lalecrim/Arena/actions/runs/49645908235). [Manifesto/514checksums e abertura no Chrome](evidencias/favoritos-adagas-pages/resultado.json) conferidos; mesma origem/namespace e debug desabilitado. Esta versão substitui a205e472 como jogo servido; o registro abaixo preserva a entrega anterior.

Somente quatro arquivos de runtime diferem da base: `Arena_Persistence.js`, `Arena_BattleUI.js`, `Arena_BattleMotion.js` e `ArenaBattleMotion.json`. Registro/ordem de plugins, imagens, mapas, interfaces, nomes/custos/duração/impacto/dano, tabelas, namespace `arena:m01:save-v1`, Stonekeep180/180 contatos e70portas, agrupamento200ms/raio4/caminho local/sem cadeia preservados. Não houve correção adicional de runtime durante a integração. As duas alterações JSON coexistem; `rect` continua opcional e usa o atlas existente.

**Verificações combinadas:** [favoritos](evidencias/favoritos-adagas-v01/favoritos.json), [Alta-elfa](evidencias/favoritos-adagas-v01/alta-elfa.json), [Bretã e espada-controle](evidencias/favoritos-adagas-v01/breta.json), [campanha e save anterior](evidencias/favoritos-adagas-v01/campanha-save-anterior.json), [12cenários anteriores de atalhos](evidencias/favoritos-adagas-v01/atalhos-regressao.json), [mouse/toque emulado e6/8espaços](evidencias/favoritos-adagas-v01/ponteiro-regressao.json). Chrome159 isolado. Marcar/desmarcar por F/mouse, ordenar sem duplicar, associar/cancelar, estoque0, Mana insuficiente, incompatibilidade de arma, consumo único e salvar/carregar conferidos. Alta-elfa/Adaga/Atacar e Corte leve:22dano,0/5Vigor; Bretã/Adaga/Estocada pesada:34dano,12Vigor,40ticks,impacto3; espada curta pesada idêntica à base. Valores são controle determinístico de teste, não dano garantido/balanceamento aprovado.

**Compatibilidade distinguida:** o focal de favoritos contém uma fixture **sintética**, produzida pelo código atual retirando o campo. Separadamente, o teste conjunto criou um save nativo pela versão anterior real `205e472`, em Novo Jogo/campanha e perfil descartável, sem retirar campos. Fonte, hash do save e do plugin antigo constam no resultado. Nenhum arquivo histórico arquivado foi encontrado nas evidências consultadas; não foram acessados saves pessoais. O save gerado agora pelo código antigo preservou todos os campos Arena/outros namespaces, atalhos, inventário/equipamentos/nível/ouro, posição, switches/quest/recibos e recebeu `favorites=[]`. Fixture e índice de slots ficam ignorados em `tmp/favoritos-adagas/conjunta`; não integram o pacote público.

A checagem de campanha usou Novo Jogo/criação/introdução/cela, contato real de rato nas Imperial Dungeons, favorito/atalho e ação nativa em cada personagem, vitória/recibo, retorno e save/load. Concessão/equipamento da adaga, posições, HP do rato e RNG foram preparações controladas; não é percurso integral ou teste de dificuldade. As primeiras tentativas da automação precisaram importar o índice nativo dos slots, equipar uma arma compatível e aguardar a janela de resultado; nenhuma falha funcional nova foi reproduzida. O [validador legado](evidencias/favoritos-adagas-v01/validador-antigo.json) falha tanto na versão anterior quanto na integrada porque fixa apenas3inimigos na linha3; não foi apresentado como aprovado nem alterado para mascarar a falha.

[Auditoria](evidencias/favoritos-adagas-v01/auditoria.json): worktrees originais preservadas, incluindo40arquivos locais da entrega de descanso. As13propostas abaixo não são ancestrais da integração e seus recursos não entraram no runtime. SHAs completos e links estão na auditoria.

| Mantido separado | Branches `feature/qualidade-…` |
| --- | --- |
| Candidatos visuais, não ativados | fundo-batalha-imperial; contraste-pisos-stonekeep; retratos-raciais; porta-lateral; porta-inicial-shift-gate; aranha-geracoes; composicao-narrativa; paleta-menus; prototipo-menu; titulo-modernizacao |
| Estudos/documentação, sem merge completo | blocos-narrativos; revisao-loot; janela-desktop |

### Roteiro público: favoritos e adagas

1. Na campanha, retomar uma partida ou iniciar Novo Jogo. Para conferir ambas as amostras, usar duas personagens: **Alta-elfa feminina** e **Bretã feminina**, com **Adaga comum (arma1)** equipada. Outras identidades/armas permanecem na versão anterior. A chave e o equipamento inicial seguem suas fontes normais; não é necessário laboratório.
2. Entrar num combate. Em Habilidades/Itens ou no seletor de **Configurar [C]**, selecionar um cartão e pressionar **F** ou clicar sua estrela. Marcar/desmarcar não executa a ação. Fechar/reabrir o seletor: favoritos vêm primeiro, sem duplicatas. Escolher o cartão associa ao espaço; Esc cancela a associação.
3. Usar o atalho uma vez e conferir o custo único. Desmarcar um favorito não apaga a associação. Item esgotado fica×0 e não consome; recurso insuficiente impede execução; técnica incompatível não pode ser associada. Não é preciso esgotar deliberadamente os recursos no teste público.
4. Com a Alta-elfa, observar **Atacar** e **Corte leve — adaga**; com a Bretã, **Estocada pesada — adaga**. Conferir arma na mão/retorno e a amostra de estocada; não há mudança de nome, dano ou custo.
5. Após vencer, salvar/carregar pelo menu normal e entrar noutro encontro. Conferir favoritos/associações preservados. Num save anterior sem favoritos, os atalhos compatíveis devem continuar associados. Manter os testes anteriores do roteiro abaixo conforme interesse; avaliação manual/visual continua pendente, sem exigência de repetição integral antes da prévia.

Capturas técnicas: [seletor](evidencias/favoritos-adagas-v01/favoritos.png), [Bretã na campanha](evidencias/favoritos-adagas-v01/campanha-breta.png), [Alta-elfa na campanha](evidencias/favoritos-adagas-v01/campanha-alta-elfa.png). Fontes de publicação/SHA/manifesto e execução em [PAGES_INFRA.md](PAGES_INFRA.md#favoritos-e-adagas--prévia-agrupada). Sem tag/release ou fechamento do M02.

## Integração conjunta — 15/12/2026

Fonte jogável promovida à main: `205e472cae9f146af6514963b0601e26d232774b` (correção conjunta `a88f816`). As oito branches foram reunidas em `feature/m02-integracao-qualidade-claude`, a partir de `develop c8abc67`; merges preservados até `6031ec8`. SHAs remotos conferidos antes da integração: comparação `992749c`, avisos `be5cd5f`, atributos `ff3fece`, descanso `2dd57bd`, loot `ebcca51`, habilidades `4b6194f`, análise `e25e9a5` e roteiro `404818b`. A análise do menu permanece **proposta documental**: nenhum comando foi removido/reordenado e nenhuma tela Personagem foi criada.

**Aprovação recebida:** comparação de equipamentos aprovada visualmente pelo responsável; referência local `doc/prints/aprovacao-comparacao-equipamentos-bbbef5d9.png`. As demais cinco melhorias continuam com avaliação manual/visual adiada. A integração técnica não substitui esses aceites nem encerra M02. Agrupamento com raio4 confirmado anteriormente;200ms/caminho local/sem cadeia e correções A3/C3 de Stonekeep preservados.

**Revisão e verificações:** seis testes focais executados sobre a árvore integrada ([resultados](evidencias/qualidade-integrada-v01/focais.json)), além de [uma mesma sessão de campanha](evidencias/qualidade-integrada-v01/campanha.json) com Novo Jogo/criação/introdução, chave, comparação/cancelamento/confirmação, atributos/retorno, consulta sem custo, contato real de goblin, resumo de loot, vitória/recibo únicos, save/load, porta da cela/Gate/continuação para Rihad, cama e visão de Ria. Preparação controlada de nível2/arma2, posições de porta/Gate/pousada, rolagem rara e vitória HP0 estão identificadas: não representam teste integral das dungeons ou balanceamento. Perfil Chrome descartável e slot29 isolado; nenhum save pessoal.

**Correção conjunta:** o aviso que já estava visível continuava sobre o fade do descanso. `Arena_QuestNotices.safe` agora pausa/oculta a apresentação enquanto `ArenaRecovery.transitionActive()` estiver ativo, conservando fila, idade e deduplicação; depois retoma. [Reprodução anterior](evidencias/qualidade-integrada-v01/antes-aviso-durante-descanso.json) e [traço posterior](evidencias/qualidade-integrada-v01/notificacao-descanso.json). Descanso não duplica a recuperação; Ria assume a narrativa sem fade residual, e seu único aviso aparece depois de voltar ao mapa. Repetidos os focais de descanso e avisos após o ajuste. Os arquivos `falha-conjunta.*` preservam tentativas iniciais de sincronização da automação; o resultado vigente é `campanha.json`.

O registro mantém todas as entradas anteriores, com **um único** `Arena_QuestNotices`, após Journal e antes de Recovery. Exportação aditiva `ArenaBattleUI.itemIcon`; regras/tabelas de atributos, habilidades, progressão, loot e combate sem alteração. Dados/mapas/namespace/estrutura de save não mudaram. As oito worktrees originais foram preservadas;40 arquivos locais modificados na worktree de descanso não entraram na integração.

**Prévia disponível e verificada:** [jogo no Pages](https://tjsp-lalecrim.github.io/Arena/), fonte `205e472cae9f146af6514963b0601e26d232774b`, [execução49587207926](https://github.com/tjsp-lalecrim/Arena/actions/runs/49587207926). Manifesto/514arquivos e abertura no Chrome conferidos; perfil público sem debug. [Resultado](evidencias/qualidade-integrada-pages/resultado.json). Os testes manuais abaixo permanecem pendentes.

### Percurso público curto, sem laboratório

1. Retomar uma partida da campanha ou iniciar **Novo Jogo**. Na cela, pegar a chave e abrir a porta: um aviso por etapa, após fechar o texto, sem confirmação adicional.
2. Abrir **Habilidade**: consultar técnicas/Magias, custos e categorias; Enter em técnica de combate não gasta recurso. Esc retorna à categorias e ao menu. Conferir também em janela menor.
3. Vencer um encontro e conferir **Recompensas**. Linhas comuns continuam normais; `RARO` acompanha somente metadado/rolagem já existente. A raridade não é garantida no teste manual: não repetir combates indefinidamente para obtê-la; capturas técnicas identificadas já cobrem esse ramo.
4. Com recursos gastos, usar um refúgio: escurecer/clarear (~600ms), recuperação integral única e retorno dos controles. Avisos aguardam o fim do fade. Enter repetido não repete o descanso. No nível2+, Item → Atributos: montar/cancelar e confirmar um conjunto; voltar ao inventário. Comparação de equipamento pode ser consultada sem reabrir sua aprovação visual.
5. Retomar um save **em Rihad, nível2+, antes da visão**. Seguir o informante/placas Pousada até a cama, descansar e ler Ria. Depois deve aparecer um único aviso da etapa. Salvar/carregar e descansar novamente: recuperação preservada, visão e aviso não se repetem. Um save posterior à visão serve para testar o descanso comum, mas não reproduz a primeira apresentação.

Debug permanece habilitado só no desenvolvimento; o pacote público usa perfil de jogador desabilitado. Mesma origem `https://tjsp-lalecrim.github.io/Arena/` e namespace `arena:m01:save-v1`, sem limpar dados. Versão/manifesto/execução pública em [PAGES_INFRA](PAGES_INFRA.md); publicação não é release.

As seções seguintes preservam o inventário e o roteiro preparatório de Claude. A seção de laboratórios vale somente no ambiente de desenvolvimento; não é requisito para avaliar a prévia pública. A sequência sugerida foi utilizada, não é uma nova ordem de implementação.

## 1. Entregas

| Entrega | Branch | Commit | Base | Arquivos de código | Dependências usadas (já em develop) |
| --- | --- | --- | --- | --- | --- |
| Comparação de equipamentos | `feature/qualidade-comparacao-equipamentos` | 18d18eb + 992749c (docs) | 776fd71 | `js/plugins/Arena_Inventory.js` | MV_EquipmentTransaction, `ArenaBattleUI.theme` |
| Avisos de quests (REF06) | `feature/qualidade-avisos-quests` | be5cd5f | c8abc67 | `js/plugins/Arena_QuestNotices.js` (novo), **`js/plugins.js`** (+1 linha) | Arena_QuestJournal, MV_JournalModel, Arena_Persistence |
| Tela de atributos (REF15 visual) | `feature/qualidade-tela-atributos` | ff3fece | c8abc67 | `js/plugins/Arena_Attributes.js` | MV_AttributePoints, `ArenaBattleUI.theme`, acesso pela aba Atributos do inventário |
| Transição de descanso (REF12) | `feature/qualidade-transicao-descanso` | 2dd57bd | c8abc67 | `js/plugins/Arena_Recovery.js` (0.6.0) | Arena_Resources (`rest`), narrativa da visão de Ria |
| Destaque de loot | `feature/qualidade-destaque-loot` | ebcca51 | c8abc67 | `js/plugins/Arena_Loot.js` (0.4.1) | MV_LootRules (`rare`), `<ArenaRare>`, `ArenaInventory.drawItemIcon` |
| Consulta de habilidades (REF15 visual) | `feature/qualidade-consulta-habilidades` | 4b6194f | c8abc67 | `js/plugins/Arena_Abilities.js`, `js/plugins/Arena_BattleUI.js` (exportação `itemIcon`, 1 linha) | `ArenaBattleUI.theme`, Arena_Resources (Vigor) |

Cada branch também traz um teste focal em `tools/`, um documento em `doc/` e capturas em `doc/evidencias/qualidade-*`. Nenhuma altera banco, mapas, saves, combate, progressão ou narrativa.

## 2. Arquivos compartilhados e conflitos

- **Conflito de texto: nenhum hoje.** Os conjuntos de arquivos não se cruzam, e `git merge-tree` de cada branch contra develop c8abc67 terminou limpo. Repetir a conferência na hora de integrar se develop tiver avançado.
- **`js/plugins.js`**: só os avisos de quests o alteram, com uma linha após `Arena_QuestJournal`. Se o Codex principal mexer nas linhas vizinhas, o conflito é trivial: manter as duas linhas, com `Arena_QuestNotices` logo após `Arena_QuestJournal` e antes de `Arena_Recovery`. Testes que fixam a contagem do registro (`test-court-delivery`, `test-fang-cells`, `validate-inventory`, `validate-battle-ui`, `validate-abilities`) já falham na base e passam a ver um plugin a mais.
- **`Arena_BattleUI.js`**: só a consulta de habilidades, com a exportação aditiva `itemIcon`. A batalha não muda.
- **Base antiga**: a comparação de equipamentos parte de 776fd71. Entre 776fd71 e c8abc67, develop não tocou em `Arena_Inventory.js`, `doc/plugins/Arena_Inventory.md` nem em `js/plugins.js`.
- **Contatos funcionais sem arquivo comum**:
  - Inventário › Atributos: a tela de atributos abre a partir do inventário da comparação de equipamentos e volta para ele.
  - O resumo de loot usa `ArenaInventory.drawItemIcon`, que a comparação não alterou.
  - O descanso no nível 2 dispara a visão de Ria, que conclui etapas de MQ02 e gera avisos de quest.

## 3. Ordem de integração sugerida

1. **Comparação de equipamentos**: já aprovada visualmente e sem dependência das outras.
2. **Tela de atributos**: depois do inventário, porque abre a partir dele.
3. **Consulta de habilidades**: independente, mas altera `Arena_BattleUI.js`. Fica isolada das entregas de mapa.
4. **Destaque de loot**: depende só do ícone do inventário.
5. **Transição de descanso**.
6. **Avisos de quests** por último: é a única que altera `js/plugins.js`, adiciona um plugin e interage com o descanso e a visão de Ria.

Depois de cada passo, rodar o teste focal da entrega. Ao final, rodar todos os focais juntos, porque nenhum deles foi executado com as outras branches presentes.

## 4. Aprovação, verificações técnicas e pendências

| Entrega | Aprovação visual | Verificação técnica (já executada por branch) | Teste manual pendente |
| --- | --- | --- | --- |
| Comparação de equipamentos | **Aprovada** pelo responsável | `test-equipment-comparison` (816×624, 640×520, toque emulado) | Nenhum. Não repetir, salvo se a integração alterar `Arena_Inventory.js` |
| Avisos de quests | Pendente | `test-quest-notices` (fila, diálogo, batalha, save/load, MQ02, janela pequena) | Percurso de campanha e janela menor |
| Tela de atributos | Pendente | `test-attribute-screen`; `test-attribute-campaign` (intermitente também na base) | Teclado, mouse e confirmação na campanha |
| Transição de descanso | Pendente | `test-rest-transition` (10 grupos), `test-recovery` | Descanso real, Enter repetido e visão de Ria |
| Destaque de loot | Pendente | `test-loot-rarity` (batalha real com sorteio forçado e fixtures de exibição), `test-loot`, `validate-current-loot` | Avaliação visual pelas capturas, mais a conferência das linhas comuns numa batalha real |
| Consulta de habilidades | Pendente | `test-skill-menu` e caminho real Menu › Habilidade › Esc | Teclado, mouse e janela menor |

Aparelho físico e toque real não foram testados em nenhuma entrega. Os testes já falhavam na base c8abc67 pelos mesmos motivos (acessos movidos para o hub técnico, registro de plugins fixado, roteiros antigos); a lista de cada entrega está no documento da própria branch.

## 5. Percurso curto de avaliação

Uma árvore integrada servida em http://127.0.0.1:8774/ (ver [EXECUCAO_LOCAL.md](EXECUCAO_LOCAL.md)). Uma partida nova de campanha e três acessos do laboratório. A comparação de equipamentos fica fora.

### A. Campanha (uma partida nova, MQ01)

1. **Avisos**: na cela, pegue a chave de rubi. Depois do diálogo, um aviso "Etapa concluída · Chave de rubi obtida" deve aparecer no topo sem tirar o controle. Abra a porta: um segundo aviso, sem repetir o primeiro.
2. **Consulta de habilidades**: abra Esc › Habilidade.
   - Confira Vida/Mana/Vigor, as categorias com contagem, Técnicas com "Somente em combate" e o custo em Vigor, e Magias vazia com mensagem.
   - Enter numa técnica não gasta nada. Esc volta às categorias e Esc de novo volta ao menu.
   - Repita com o mouse. Ao equipar outra arma, as técnicas listadas mudam.
3. **Loot**: vença o primeiro combate. Na janela "Recompensas", as linhas comuns devem estar iguais às de antes: sem etiqueta, cursor nativo, Enter/Esc fecham.
4. **Descanso**: com Vida ou Vigor abaixo do máximo, use o refúgio MQ01.refuge.01. A tela escurece e clareia (~0,6 s), as barras "Descanso" aparecem e os controles voltam sozinhos. Tente Enter repetido e Esc durante o escuro. Com recursos cheios, o refúgio não escurece.
5. **Atributos**: ao chegar ao nível 2, abra Item › Atributos (n). Confira:
   - `+`/`−` por teclado e mouse, e a prévia em verde;
   - "Confirmar conjunto" com resumo; Esc no resumo cancela o conjunto;
   - Esc na tabela volta ao inventário sem aplicar.
6. **Aviso de quest concluída**: ao alcançar o Shift Gate, aparece um único aviso dourado "Quest concluída", sem um aviso separado da última etapa.

Se possível, faça os passos 2 e 5 também com o navegador em janela menor.

### B. Laboratório (Título › Testes / Debug)

- **Campanha e mapas › Descanso técnico (refúgio)**: transição isolada, para repetir rapidamente os casos de entrada do passo A4.
- **Campanha e mapas › Rihad · visão de Ria (RAM)**: o preparo coloca o personagem em Rihad, no nível 2 e com recursos reduzidos. Descanse na cama da pousada: a narrativa abre como antes, sem escurecimento do descanso. Ao voltar ao mapa, aparece o aviso "Etapa concluída · Ouvi a visão de Ria sobre os oito fragmentos."
- **Combate › Loot técnico**: só para observar linhas comuns. O ramo raro sai em 1–2% dos sorteios e não pode ser forçado pela interface. A aprovação do destaque **RARO** é feita pelas capturas `01-batalha-real-livro-raro.png` a `04-fixture-janela-640x480.png` da branch, das quais 02–04 são fixtures identificadas.

### O que exige campanha e o que basta no laboratório

| Verificação | Laboratório | Campanha |
| --- | --- | --- |
| Avisos de etapa e de quest concluída | Parcial (Ria/MQ02) | Sim: MQ01 do início ao Shift Gate |
| Consulta de habilidades | — | Sim: precisa de personagem criado; qualquer momento da partida |
| Tela de atributos | — | Sim: pontos só a partir do nível 2 |
| Transição de descanso | Sim: refúgio técnico e visão de Ria | Refúgio do MQ01 com recursos gastos |
| Destaque de loot raro | Capturas da branch, porque o sorteio raro não é reproduzível à mão | Só as linhas comuns |
| Comparação de equipamentos | Já aprovada | Não repetir |
