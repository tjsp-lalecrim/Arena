# Avisos de progresso de quests — recorte antecipado de qualidade (REF06)

Base: `origin/develop` c8abc67. Recorte autorizado isoladamente; não executa o restante do QUALIDADE-01. Critérios de origem: [REF06](REFINAMENTOS_POS_INTEGRACAO_M01.md).

## Comportamento

- `Arena_QuestNotices` (após `Arena_QuestJournal`) lê o estado das quests e o modelo do diário (`MV_JournalModel.entry`). Não altera etapas, requisitos, objetivos, recibos nem saves.
- **Etapa concluída**: passo do diário que passa a concluído. Mostra rótulo, título da quest e o texto de conclusão do passo (`completedText`).
- **Quest concluída**: `completed` passa a verdadeiro. Os passos concluídos na mesma transição são absorvidos: um aviso só (ex.: Shift Gate em MQ01; visão de Tharn/retaliação em MQ02 110).
- Início de quest não gera aviso.
- Ao iniciar ou carregar partida (novo `$gameSystem`), o estado atual vira referência antes dos ganchos de `Scene_Map`: sem avisos retroativos. Avisos ainda pendentes no momento do carregamento são descartados.
- Chave por transição (`quest:step:id` / `quest:complete`) impede duplicação por verificações repetidas.
- Fila em memória, exibida um aviso por vez (~3,9 s com fade) somente com o mapa ativo e sem mensagem, evento, transferência, encontro ou batalha. Durante essas janelas o aviso fica suspenso e oculto. O jogador mantém o controle; não há confirmação.
- Cartão centralizado no topo (y = 84, abaixo das faixas de rótulo de Fang/Corte), até 420 px, paleta e losango do Diário. Etapa: borda fina e losango vazado. Quest: borda dourada e losango preenchido.

## Verificação

`tools/test-quest-notices.cjs` (Chrome headless, laboratório da dungeon, slot 18 descartável; `ARENA_URL` e `ARENA_EVIDENCE_DIR` opcionais). Cobre: início sem aviso; transição real com diálogo (aviso só depois); reconcile/takeKey repetidos sem duplicação; duas etapas sucessivas em ordem; save/load com aviso pendente e sem retroativos; conclusão durante batalha exibida ao voltar ao mapa com um único aviso; etapa por objetivo e conclusão final de MQ02; janela 560×430 com o cartão dentro do quadro.

Capturas em [evidencias/qualidade-avisos-quests](evidencias/qualidade-avisos-quests/). Testes automatizados não substituem a aprovação visual/funcional do responsável.

## Integração conjunta — 15/12/2026

O aviso também pausa durante `ArenaRecovery.transitionActive()`: o fade transitório não integrava o `Scene_Map.isBusy()` nativo. A fila e a idade do cartão são preservadas, sem novas transições de quest ou escrita de save. Depois do descanso/narrativa, a apresentação retoma sem duplicar. Reprodução e resultado no [roteiro conjunto](ROTEIRO_AVALIACAO_QUALIDADE.md#integração-conjunta--15122026). Avaliação manual permanece pendente.
