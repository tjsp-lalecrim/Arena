## Seleção de contratos M02-02B

M02-02B: perfis selecionados pelo mapa/área, com completeArea(areaId)/onExit(areaId) opcionais; chamadas antigas sem ID continuam MQ01. Sem novo encontro/respawn ou mapa. [Contrato e APIs](Arena_CampaignConfig.md), [evidências](../CONFIGURACOES_M02_02B.md).

# Arena_Encounters0.1.0 e MV_EncounterRules0.1.0

Codex; sem dependências externas. Ordem: MV_StateStore/Arena_Persistence, recursos/habilidades/combate/movimentos/UI/inventário/loot, Arena_Dungeon, MV_EncounterRules, Arena_Encounters. Mantém os consumidores originais de custos e recompensas. Sem parâmetros no gerenciador; dados em `data/ArenaEncounters.json`.

MV_EncounterRules é núcleo puro, sem IDs Arena: `directions(tick)` ordena quatro direções, `within(x,y,origin,radius)` limita a patrulha, `exit(area,enemies)` devolve cópia com saída/geração/derrotas atualizadas. Não lê ou modifica o MV. Testes puros junto de `tools/validate-encounters.cjs`.

Arena_Encounters adapta eventos nativos/Scene_Battle/transferência e renderiza perfis existentes. API: `start(id)` retorna boolean, revalida estado/cena/contato e trava o início; `sync()` preenche defaults/eventos ausentes e aplica derrota; `completeArea()` assinala conclusão **de área**, nunca de quest; `onExit()` é chamado pelo hook de transferência para outro mapa, não chamar por reentrada ou por carregar; `startLab()` cria contexto técnico explícito.

Config schema1: mapId, areaId, completionQuestId, entries. Entrada: id estável, eventId nativo, enemyId visual, troopId, origin[x,y], sourceFlat(proveniência interpretada), questSpecific, radius, interval, regions permitidas, scale visual. Não renumerar IDs existentes em saves. Não configurar regiões sólidas/água para contornar colisões. Novas tropas/perfis devem existir; a cobertura atual é rato/goblin. `build-encounters.cjs` recria somente169–235 a partir dos marcadores; preserve edições autorais na origem antes de recompilar.

Persistência: contracts `enemies/areas` de Arena_Persistence, sem novo namespace; posição/tick nativos, trava em Game_Temp não salva. Migração preenche os eventos de saves anteriores antes dos sprites. Vitória não cura nem reequipa; recompensa continua Arena_Loot. Quest-specific excluído do respawn comum. Sem encontros aleatórios, respawn por tempo ou fuga. A perseguição passou a ser autorizada e implementada na v0.3 abaixo.

Apresentação: usa idle aprovado de ArenaBattleMotion em Sprite_Character, com ground e escala próprios. Perfis laterais no mapa são adaptação explícita, não caminhada superior de quatro direções. Animações e assets de batalha não são reescritos.

Ver `../ENCONTROS_M01_15.md` para roteiro, fontes, testes, cobertura e pendências.

## v0.3 — perseguição configurável (08/12/2026)

Implementada no adaptador existente e no núcleo puro `MV_EncounterRules`, sem novo plugin, alteração do motor ou de NPCs civis. `data/ArenaPursuit.json` é a fonte de configuração, carregada pelo DataManager; o servidor/pacote incluem o JSON pela receita atual. Nenhum gerador escreve esse cadastro. `species[enemyId]` define `enabled`, `detect`, `abandon` e `speed`. Valores iniciais: habilitado, detecção até **5**, desistência a partir de **10**, velocidade MV **4** durante perseguição/retorno; a velocidade original da patrulha é restaurada. São parâmetros provisórios de comportamento, sem aprovação de balanceamento.

Métrica **Manhattan**, `|dx|+|dy|`, em tiles MV, coerente com movimento ortogonal, contato e raio de patrulha. Entre6 e9tiles, a perseguição iniciada continua mesmo sem linha de visão; novos alvos exigem distância≤5 e linha de visão. A linha conservadora verifica as células/arestas atravessadas e ambos os lados dos cantos diagonais, incluindo bases sólidas de eventos/portas fechadas. Não há percepção por paredes, abertura automática de portas ou nova mobilidade.

Estados no evento: `_arenaPursuitMode` = `patrol`, `chase`, `return`. Fora da área natal, o retorno caminha até um tile dentro do raio original; só então retoma o circuito. A perseguição/retorno podem ultrapassar o raio original, sempre respeitando regiões da espécie, flags bilaterais do mapa e colisões nativas. `encounters[id].fixed=true` conserva também o raio durante a perseguição; aplicado aos seis ghouls da ilha de Stonekeep e dois da ilha de lava. `enabled=false` pode excluir individualmente um encontro. Esses IDs e motivos estão no próprio cadastro. As condições atuais de respawn permanecem intactas.

Decisões a cada12frames disponíveis, não a cadaframe. Busca ortogonal limitada a512nós por decisão; o retorno continua a mesma busca em decisões seguintes caso exceda esse orçamento. Não teleporta, atravessa obstáculos nem altera terreno para concluir um caminho; se a rota estiver bloqueada, espera/tenta novamente. Buscas ficam em `WeakMap`, fora dos saves. Inimigos retornando podem continuar fora da tela; patrulha normal conserva a otimização nativa de proximidade da tela. `pursuitOptions(id)` expõe a configuração efetiva para diagnóstico no contexto atual.

Conversas/eventos, cerca narrativa, menus, transferências e batalhas bloqueiam novas decisões/passos; a interpolação de um passo já iniciado pode terminar como na exploração nativa. Ao voltar ao mapa/carregar, a busca é descartada e o estado é reavaliado contra o jogador atual: preserva a histerese de uma perseguição ainda válida e retorna se estiver longe. Saves antigos sem estado iniciam patrulha na área natal ou retorno se estiverem fora. Não modifica namespace, recibos, derrotas ou recompensas. O contato continua passando exclusivamente por `ArenaEncounters.start` e sua trava.

Abrangência: Imperial Dungeons, Arredores de Rihad, Stonekeep integral e os dois níveis de Fang Lair que usam esse adaptador. Sessões de espécies com `areaId` iniciado em `technical.` conservam inspeção delimitada; prova sintética de carga tem movimento próprio; Servo de Tharn é encontro roteirizado. Não são convertidos para perseguição nem NPCs civis nem seus trajetos nativos. As espécies M03 já têm cadastro reutilizável, mas MQ03 não foi ativada.

[Regressão focal](../evidencias/perseguicao-v01/resultado.json) e `tools/test-pursuit.cjs`: limites/histerese, linha de visão e desvio, retorno nativo, pausa, dois contatos concorrentes, vitória e recibo único, RAM/slot isolado e portas reais. Evidências de animação e NPCs são reutilizadas de `winterhold-npcs-v01`; a avaliação visual segue adiada. M02 continua aberto.

Roteiro integrado: na campanha, sair de Rihad para os Arredores; aproximar-se de um rato até5tiles sem obstáculo, afastar-se mantendo6–9tiles e depois≥10, observar o retorno caminhando. Repetir junto ao volume sólido central. Vencer um encontro, salvar/carregar e conferir que ele continua derrotado. Prosseguir por Stonekeep/Fang Lair conforme os saves disponíveis; portas fechadas não dão visão através delas e os guardiões das ilhas mantêm seus limites. Não requer repetir a avaliação de combate/artes já disponível.

**Entrada pelo Novo Jogo também conferida:** os67encontros do Map008 já usam o perfil acima. [Roteiro da cela ao primeiro rato e ao Shift Gate](../ENCONTROS_M01_15.md#estado-vigente--perseguição-no-novo-jogo-08122026), com corrida nativa Shift para aumentar a distância, combate/Save/Load da própria partida. `tools/test-imperial-pursuit-campaign.cjs` cobre a lacuna anterior de entrada normal; não existe chave técnica adicional para habilitar a IA na campanha. Os registros antigos de M01 sem perseguição são históricos. Ausência relatada não foi reproduzida na revisão2167cb4; não atribuir causa à sessão do responsável sem evidência.


## R02 vigente — v0.2

mapVisuals[enemyId]: file($ folha única), cell[64,64], ground62, animationWait10. Rato acrescenta groundByDirection8=52 para compensar a cauda em10px. Cada evento usa imagem nativa por direção/padrão, walkAnime=true, stepAnime=false, scale1. Cadência percorre as três poses durante um passo em velocidade3; pausa mostra repouso. Sync também reconstrói imagens de saves antigos. Sem fallback para atlas de espera da batalha. Colisão, raio, intervalo90, encontros, loot e respawn preservados. Fonte de configuração/geração: build-encounters.cjs; arquivos e prompts em arte/m01-integracao-r02/.
