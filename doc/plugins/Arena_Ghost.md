# Arena_Ghost — inspeção RAM de oito conjuntos de assets

O plugin existente continua preparando o Fantasma, mantendo `ArenaGhost.start()` e `active()`. A entrega do Lobo da Neve acrescenta um segundo consumidor concreto, `ArenaSnowWolf.start()` / `active()`, sem duplicar o laboratório. Dependências: `Arena_DebugHub`, `Arena_Continuation`, `Arena_CampaignConfig`, `Arena_Encounters`, combate/movimentos/loot e Map016 da sala técnica existente. Dados separados `ArenaGhost.json` / `ArenaSnowWolf.json`.

Golem de Gelo acrescenta o terceiro consumidor `ArenaIceGolem.start/active` e `ArenaIceGolem.json`, pelo mesmo preparador e sala. `begin(kind)` ativa somente o tipo selecionado (`ghost`, `snow`, `ice`, `warrior`, `wraith`, `zombie`, `troll`, `iron`), preservando as APIs anteriores. Não é um novo sistema geral de laboratório ou clone do plugin. [Exemplar, regras originais e limitações](../GOLEM_DE_GELO_M03.md).

Warrior acrescenta o quarto consumidor concreto `ArenaWarrior.start/active` e `ArenaWarrior.json`, com Enemy14/Troop15 e `technical.m03.warrior.01`, sem distribuir encontros. [Fontes e limites](../WARRIOR_M03.md).

Wraith acrescenta o quinto consumidor concreto `ArenaWraith.start/active` e `ArenaWraith.json`, com Enemy15/Troop16 e ID `technical.m03.wraith.01`. Reutiliza os contratos do Fantasma sem alterar seus assets, stats ou encontro de campanha. [Identidade, fontes e limites](../WRAITH_M03.md).

Zumbi acrescenta o sexto consumidor concreto `ArenaZombie.start/active` e `ArenaZombie.json`, Enemy16/Troop17 e `technical.m03.zombie.01`. Reutiliza a sala e os contratos; não altera o ghoul nem distribui encontros. [Fontes e limites](../ZUMBI_M03.md).

Troll acrescenta o sétimo consumidor concreto `ArenaTroll.start/active` e `ArenaTroll.json`, Enemy17/Troop18 e `technical.m03.troll.01`. Mesmos núcleos/sala; perfil de batalha256×176 dedicado, sem alterar o padrão global. [Identidade/regeneração/limites](../TROLL_M03.md).

Golem de Ferro acrescenta o oitavo consumidor concreto `ArenaIronGolem.start/active` e `ArenaIronGolem.json`, Enemy18/Troop19, ID `technical.m03.iron-golem.01`. Perfil256×192 dedicado; mesmo preparador/sala, preservando o Golem de Gelo. [Fontes/comparação/consolidação](../GOLEM_DE_FERRO_M03.md).

`begin` escolhe a entrada/configuração, cria a fixture já isolada de Continuação e marca o tipo no Game_System só dessa sessão. O hook de área retorna a configuração selecionada apenas enquanto o laboratório RAM estiver ativo. No carregamento, copia o evento de inspeção do Map016 em memória e troca sua nota/handler; o arquivo do mapa e os eventos da campanha permanecem intocados. Animação/patrulha/contato/derrota/recibo pertencem aos núcleos existentes. Ao sair, a fixture anterior é restaurada; sem namespace, gravação de slots, registro de MQ03 ou conversão de laboratório em campanha.

Os oito têm recompensas técnicas vazias; Fantasma fora do laboratório conserva sua EXP100 de campanha. Lobo da Neve, Golem de Gelo, Warrior, Wraith, Zumbi, Troll e Golem de Ferro têm `campaign:null`: seus zeros não são promessa de recompensa futura. Encontros reais dependerão do levantamento de M03 e de configuração própria, incluindo Ice Bolt e as regras de armas/frio/fogo do Golem e a configuração humana de Warrior/Knight e as magias/regras de exploração do Wraith e a doença/configuração do Zumbi e a regeneração/subjugação/morte do Troll e os requisitos de arma/resistência/choque do Golem de Ferro.

Os oito acessos ficam em **Testes / Debug → Combate**, com `enabled` explícito. A configuração do pacote de jogador oculta o hub; não depende de localhost. [Lobo e fontes](../LOBO_DA_NEVE_M03.md), [regressão anterior](../../tools/test-snow-wolf.cjs), [delta do Golem](../../tools/test-ice-golem.cjs), [delta Warrior](../../tools/test-warrior.cjs), [Wraith](../../tools/test-wraith.cjs), [Zumbi](../../tools/test-zombie.cjs), [Troll](../../tools/test-troll.cjs), [Golem de Ferro e roteamento compartilhado](../../tools/test-iron-golem.cjs). Preservar as evidências de combate/arte anteriores, sem repetir campanha ou exigir avaliação manual de estruturas internas.
