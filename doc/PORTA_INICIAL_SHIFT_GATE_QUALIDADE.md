# Porta inicial e Shift Gate versus ilustrações (item 6 · REF08)

Estado: **diagnóstico registrado, sem ajuste proposto**. Nenhum asset, mapa, evento ou gatilho foi alterado.

Pendência de origem: REF08 em [REFINAMENTOS_POS_INTEGRACAO_M01.md](REFINAMENTOS_POS_INTEGRACAO_M01.md). Pede para comparar formas, materiais e função, distinguir adaptação de fato original e ajustar só o cenário, se houver defeito, preservando as ilustrações.

## Fontes comparadas

- Ilustrações aprovadas: `Arena_intro_R03_r02` (parede norte da cela com a chave e a porta ao fundo) e `Arena_intro_R06_r02` (passagem para o Shift Gate). Os prompts registrados em `doc/arte/m01-integracao-r02/prompts.json` declaram que as composições ambientais são interpretações, não reconstruções documentais.
- Mapa: `door.07` (porta da cela, registro trancado, eixo leste/oeste, centro 139,73) e Shift Gate (visual 13,148; contato 13,145), capturados no Map008 real.

## Porta inicial

| Aspecto | Ilustração R03 | Mapa | Leitura |
| --- | --- | --- | --- |
| Função | porta da cela, aberta pela chave | mesma função: trancada até a chave, abre por interação | coerente |
| Forma | grade de ferro em vão arqueado, vista frontal | folha lateral vista de cima (projeção ortogonal do projeto) | adaptação da projeção aprovada |
| Material | ferro | madeira com ferragens, folha compartilhada das 14 portas | simplificação documentada em DUNGEON_M01_14.md ("arte frontal compartilhada é simplificação") |

Não há defeito demonstrável que peça ajuste só nesta porta. Trocar o material para grade exigiria arte nova e uma exceção na folha compartilhada aprovada (`!$Arena_Doors_M14_R03`). A única deficiência visível é a espessura e o contraste da folha lateral, que já está tratada na amostra do item 5 ([PORTA_LATERAL_QUALIDADE.md](PORTA_LATERAL_QUALIDADE.md), branch `feature/qualidade-porta-lateral`). Essa amostra vale também para esta porta, que é lateral.

## Shift Gate

| Aspecto | Ilustração R06 | Mapa | Leitura |
| --- | --- | --- | --- |
| Função | portal no fim do corredor sudoeste | superfície terminal no fim do corredor sudoeste, contato na frente | coerente |
| Forma | arco de pedra elevado sobre degraus, vista em perspectiva | quadrado 3×3 com moldura de pedra, visto de cima | projeção do mapa |
| Cor | azul-violeta luminoso | azul saturado com centro escuro | **fato original**: DIRECAO_DE_ARTE.md e DUNGEON_M01_14.md registram que o azul do Gate vem do print do Arena, sem trocar por portal genérico |

Aproximar o mapa da ilustração (violeta, brilho ou arco) contrariaria a decisão registrada de seguir o print original. A divergência é da ilustração, que é uma interpretação artística preservada. Também não há problema de leitura funcional: o Gate fica no fim de um corredor sem saída e tem contato na frente.

## Conclusão

Nenhum ajuste de cenário é proposto para REF08. As diferenças são de projeção (vista de cima no mapa e em perspectiva na ilustração) ou de interpretação artística, e o mapa segue a fonte original ou a convenção aprovada. Se o responsável preferir aproximar o Gate da ilustração, isso muda uma decisão de fidelidade já registrada e precisa de orientação explícita.

## Evidências

`doc/evidencias/porta-inicial-shift-gate/`:

- `comparacao-porta-inicial.png` e `comparacao-shift-gate.png`: ilustração aprovada e mapa lado a lado;
- `porta-inicial-cela.png`, `porta-inicial-fechada.png`, `shift-gate.png`, `shift-gate-aproximacao.png`: canvas do jogo;
- `resultado.json`: posições, configuração e tiles do entorno do Gate.

Ferramentas: `tools/capture-initial-door-shift-gate.cjs` (só leitura; os contatos do M01-15 ficam retidos durante as capturas) e `tools/build-initial-door-shift-gate-board.cjs`.
