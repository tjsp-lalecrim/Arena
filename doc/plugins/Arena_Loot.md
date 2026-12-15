# Arena_Loot0.4.1 — destaque de raridade no resumo

Somente apresentação: linha com rare=true do sorteio ou item <ArenaRare> recebe etiqueta RARO, faixa dourada e prefixo "Item raro." na ajuda. Sorteio, recibos, reservas e concessão inalterados. Fontes, lacunas e evidências em [DESTAQUE_LOOT_QUALIDADE.md](../DESTAQUE_LOOT_QUALIDADE.md).

# Arena_Loot0.4.0 — origens de encontros

Contatos agrupados reutilizam `tableForEnemy`, `MVLootRules.roll`, entrega transacional e resumo existentes. Cada membro tem seu próprio sorteio, ainda que repita a espécie. O plano identifica `encounter/<areaId>/<id>/generation/<n>` e EXP nativa daquele membro. `arenaLoot.origins` guarda o recibo com batalha, origem, espécie, EXP, linhas recebidas e pendentes. `arenaLoot.receipts[battle/n]` continua sendo o resumo único da batalha; não foi substituído nem apagado. Nomes A/B pertencem à apresentação, IDs lógicos distinguem as origens.

A mesma transação concede somente as origens ainda não liquidadas e soma somente sua EXP. Uma nova sequência de batalha não permite reapagar/recompensar a geração anterior. Uma geração nova autorizada pelo respawn tem outro recibo e pode conceder normalmente. `encounterReceipt(id,areaId,generation)` permite ao adaptador sincronizar derrotas a partir do recibo. Scripts/tropas diretas sem origem mantêm `enemy/index` e o recibo da batalha, inclusive retaliação de Tharn. Tesouros, itens importantes, reservas e chances não mudaram.

Namespace/schema permanecem `arenaLoot` v1; o campo `origins:{}` é preenchido pelo normalizador existente nos saves antigos, conservando recibos/pendências/derrotas. Não há limpeza, novo namespace ou concessão no carregamento. [Contrato/foco v0.4](Arena_Encounters.md#contrato-vigente-v04--contatos-simultâneos-08122026), [regressão](../evidencias/contatos-multiplos-v01/resultado.json) e [11cenários legados](../evidencias/contatos-multiplos-v01/loot-legado/resultado.json). Sem revisão geral de loot ou aprovação de M02-BAL.

# Arena_Loot0.3.0 — fallback de tesouros (histórico)

Extensão focal M02: `tableForEnemy(enemy)` retorna por padrão a tabela existente do ID. `makeRewards` passa por esse seletor; a concessão/recibo/transação não mudou. Arena_Ghoul o estende somente para uma instância marcada da batalha RAM antiga, com tabela vazia explícita, enquanto a campanha usa suas recompensas próprias. Não trocar `$arenaLoot.enemies` temporariamente nem criar outro sorteador/concessor. Outros inimigos e saves mantêm o comportamento anterior. [Consumidor/evidências](Arena_Ghoul.md).

`claimContainer(id, table, fallbackGold, rng?)`: terceiro argumento aceita `{min,max}` inteiros positivos; vazio recebe quantidade uniforme inclusiva. RNG opcional de teste retorna[0,1); chamada normal usa Math.random. Número positivo legado continua aceito; configuração MQ01 atual usa2–8. Recibo existente retorna antes de qualquer sorteio; pending/recibos antigos e namespace arenaLoot v1 intactos. Campo `treasureFallbackGold` substitui o escalar na configuração, com leitura compatível de `treasureMinimumGold` antigo. [Contrato/evidências atuais](../OURO_RESERVA_VARIAVEL_M01_20.md). O relato de mínimo5 abaixo é histórico. Sem alteração do loot de batalhas, raridade ou dados de itens.

# Arena_Loot0.1.0 — histórico

Produzido pelo Codex; após MV_LootRules e Arena_Inventory. Dependências reais: MV_StateStore, ArenaPersistence (incluindo sourceStatus), ArenaInventory.drawItemIcon/resolve/important, ArenaBattleUI.theme, ArenaBattle.startLab/prepare para entrada técnica e fluxo MV. Sem dependência externa/Battlespire. Sem parâmetros/comandos de plugin; configuração IDs/valores em data/ArenaLoot.json. Exige tabela válida para cada inimigo incluído; erro explícito em referência/chance/faixa/variante ausente, importante em pool comum ou fonte não cadastrada.

API ArenaLoot.snapshot() cópia do ledger; collectPending() entrega reserva até capacidade e devolve linhas recebidas; recoverSource(id) encaminha claimSource sem recompensas extras; startLab() abre cenário técnico; validate() valida tabelas carregadas. Não usar snapshot como bolsa ou estado de quest. Contratos namespace arenaLoot v1 e transação em LOOT_M01_13.md.

Aliases: BattleManager.setup/processVictory/isBusy, Scene_Battle.createAllWindows/update, Scene_Map.start e título. Substitui makeRewards/displayRewards/gainRewards e bloqueia pagamentos nativos gold/drops durante token próprio. EXP via ator nativo na mesma concessão única. Não chamar gainExp diretamente de outro sistema para a mesma vitória. Não há concessão em seleção, derrota/abort ou makeRewards externo. Somente participantes mortos/aparecidos têm origens sorteadas. Batalhas novas alocam novo token; futuras fontes persistentes/respawn dependem de M01-15.

Resumo é apresentação transitória após mensagens nativas; seleção descreve conteúdo, Enter/Esc/toque fecha tudo. Não é janela de coleta individual. Sem slots vazios; origem mantida no ledger embora pilhas sejam agregadas. Reservas têm indicação explícita e se entregam no mapa, sem sorteio/EXP novos. Não salvar janelas/planos transitórios ou assumir salvamento em batalha.

A configuração atual tem3 inimigos; quatro variantes provisórias permanecem **somente como banco legado**, sem referências/chance de substituição no loot futuro. Livros5/6 e suas chances continuam. [Retirada e compatibilidade](../RETIRADA_VARIANTES_RARAS_M01_20.md). Fonte de chave não é drop normal; fonte/recuperação usa API já existente, não reinventa etapas. Ver LOOT_M01_13.md para histórico de roteiro/evidências.

M01-16 acrescenta claimContainer(id,table): sorteio puro existente seguido do mesmo settle atômico, token container/ID, zero EXP; repetição devolve o recibo sem sortear/conceder novamente. Não altera recompensas/tabelas de inimigos. A escolha do proxy provisório de tabela é do conteúdo MQ01, não do núcleo. Capacidade continua usando reservas existentes.


## R02 vigente — v0.2

claimContainer(id, table, minimumGold): terceiro argumento opcional inteiro positivo. Se fornecido e não houver quantidade positiva em rows, usa essa quantidade de ouro. Um resultado ouro0 também é vazio para essa finalidade. Não afeta BattleManager/sorteios de inimigos. Settlement, recibo único, limite de equipamento/raridade e reserva permanecem existentes. Recibo já resolvido não é recalculado. Garantia atual do mapa é5, provisória e configurada fora do plugin.
