# Arena_Ghost — inspeção RAM de dois conjuntos de assets

O plugin existente continua preparando o Fantasma, mantendo `ArenaGhost.start()` e `active()`. A entrega do Lobo da Neve acrescenta um segundo consumidor concreto, `ArenaSnowWolf.start()` / `active()`, sem duplicar o laboratório. Dependências: `Arena_DebugHub`, `Arena_Continuation`, `Arena_CampaignConfig`, `Arena_Encounters`, combate/movimentos/loot e Map016 da sala técnica existente. Dados separados `ArenaGhost.json` / `ArenaSnowWolf.json`.

`begin` escolhe a entrada/configuração, cria a fixture já isolada de Continuação e marca o tipo no Game_System só dessa sessão. O hook de área retorna a configuração selecionada apenas enquanto o laboratório RAM estiver ativo. No carregamento, copia o evento de inspeção do Map016 em memória e troca sua nota/handler; o arquivo do mapa e os eventos da campanha permanecem intocados. Animação/patrulha/contato/derrota/recibo pertencem aos núcleos existentes. Ao sair, a fixture anterior é restaurada; sem namespace, gravação de slots, registro de MQ03 ou conversão de laboratório em campanha.

Ambos têm recompensas técnicas vazias; Fantasma fora do laboratório conserva sua EXP100 de campanha. Lobo da Neve tem `campaign:null`: seus zeros não são promessa de recompensa futura. Encontros reais dependerão do levantamento de M03 e de configuração própria, incluindo Ice Bolt.

Os dois acessos ficam em **Testes / Debug → Combate**, com `enabled` explícito. A configuração do pacote de jogador oculta o hub; não depende de localhost. [Piloto e fontes](../LOBO_DA_NEVE_M03.md), [regressão focal compartilhada](../../tools/test-snow-wolf.cjs). Preservar as evidências de combate/arte do Fantasma, sem repetir campanha ou exigir avaliação manual de estruturas internas.
