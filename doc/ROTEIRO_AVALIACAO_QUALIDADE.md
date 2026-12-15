# Roteiro de avaliação conjunta — melhorias de qualidade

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
