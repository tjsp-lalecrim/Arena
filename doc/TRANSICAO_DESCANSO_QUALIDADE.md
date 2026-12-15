# Transição visual do descanso (REF12, refinamento de fade)

Base: `origin/develop` c8abc67. Somente o fade-out/fade-in previsto como refinamento futuro da REF12. Surpresa, respawn parcial, passagem de horas, custos e novas condições continuam fora, como registra [REFINAMENTOS_POS_INTEGRACAO_M01.md](REFINAMENTOS_POS_INTEGRACAO_M01.md).

## Comportamento

- `Arena_Recovery` 0.6.0. A transição começa só quando `ArenaRecovery.usePoint` aceita o descanso e `restAt` restaura os recursos (`result.ok`). Recusas, recursos completos ("Recursos completos"), batalha e eventos alheios não escurecem a tela.
- Recuperação única e no mesmo instante de antes, pelo mecanismo existente (`restAt` → `ArenaResources.rest`). A transição é apenas apresentação e nunca chama `rest`.
- Fases padrão: escurece 200 ms, preto 150 ms, clareia 250 ms (600 ms no total). As barras "Descanso" existentes surgem no início do clareamento e animam como antes. A indicação "Descansar · Enter / toque" fica oculta durante a transição.
- Durações configuráveis pela chave opcional `restTransition` de `data/ArenaRecovery.json` (`fadeOutMs`, `holdMs`, `fadeInMs`, inteiros de 0 a 1000). A chave não foi acrescentada ao arquivo. Sem ela valem os padrões, e 0/0/0 desliga o fade.
- Durante a transição: `Game_Player.canMove` e `triggerAction` recusam, o menu fica desabilitado e clique ou toque no mapa não define destino. Enter, setas, Esc e cliques são ignorados. Ao terminar, os controles voltam sozinhos. Um novo descanso continua exigindo soltar e pressionar a tecla, como antes.
- A camada escura é um `ScreenSprite` na mesma posição do fade nativo (acima do mapa, abaixo das janelas). Mensagens, cabeçalhos e barras continuam legíveis. `$gameScreen` não é alterado e o estado fica em `Game_Temp`, fora do save.
- Não duplica fades existentes: se `$gameScreen` já estiver escurecido ou com fade em curso, ou se a cena estiver mudando, o descanso acontece sem transição.
- A visão de Ria (nível 2) abre a cena narrativa exatamente como antes, sem fade de descanso, porque a narrativa limpa o feedback e a transição é cancelada. Na pousada no nível 1, o fade ocorre por baixo da mensagem de orientação já existente.
- Troca de cena no meio (menu, transferência, batalha, narrativa): `Scene_Map.terminate` encerra a transição. A tela não fica escura e os controles não ficam presos. A trava também expira pelo relógio, mesmo sem atualização de cena.

A cama técnica `lab.resources.bed` (Map005) usa `restAt` direto e segue sem transição, porque é uma ferramenta técnica.

## Verificação

- `tools/test-rest-transition.cjs` (novo, servidor e perfil próprios, fixtures RAM): 10 grupos aprovados no Chrome 159. São eles: descanso comum no refúgio piloto, comandos durante o escuro, novo Enter com recursos cheios, oito Enter rápidos, troca de cena por menu e por transferência, fade nativo já em curso, durações configuradas (0/0/0 e 60/40/80), ausência no save, cama da pousada no nível 1 e visão de Ria no nível 2.
- `tools/test-recovery.cjs` passou. `test-rest-platform-pilot`, `test-rest-expansion`, `test-ria-vision` e `test-rihad-inn` já falham na base c8abc67, antes desta mudança: acessos do título movidos para o hub técnico e cama de Rihad transferida para a pousada.

Capturas em [evidencias/qualidade-transicao-descanso](evidencias/qualidade-transicao-descanso/). As fotos 02–05 usam durações ampliadas (900/700/900) só para fotografar cada fase. `08-sequencia-tempo-real.png` mostra quadros reais a cada ~100 ms com as durações padrão. Não há vídeo: a gravação do Playwright exige baixar o ffmpeg, o que não foi feito. Aprovação visual e funcional do responsável continua pendente. Aparelho físico e toque real não foram testados.
