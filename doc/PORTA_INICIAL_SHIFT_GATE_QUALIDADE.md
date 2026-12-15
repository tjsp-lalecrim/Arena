# Porta inicial e Shift Gate versus ilustrações (item 6 · REF08)

Estado: **parcialmente atendido**. O diagnóstico está revisado e as candidatas visuais estão em preparação, uma de cada vez (seções A e B). Nenhum asset ativo, ilustração, mapa, evento, colisão ou gatilho foi alterado.

## Critério vigente: orientação do responsável

O responsável orientou explicitamente, e isso é o critério de aceite desta pendência:

1. A **porta da cela inicial** deve ser coerente com a porta exibida na ilustração aprovada.
2. O **Shift Gate** do mapa deve se aproximar da ilustração aprovada de encerramento.
3. As **ilustrações** devem ser preservadas.

A primeira versão deste documento (0532cf5) concluiu que nenhum ajuste era necessário. **Essa conclusão está revogada.** Ela tratava a diferença de material como efeito da projeção e dava prioridade a uma decisão anterior sobre a cor do Gate, contrariando a orientação acima.

## Ilustrações de referência (somente as aprovadas e identificadas no repositório)

| Uso | Arquivo | Onde é usado |
| --- | --- | --- |
| Porta da cela | `img/pictures/Arena_intro_R03_r02.png`. A mesma grade aparece em R01 e R05 | R03 é o bloco da chave: "Ela abrirá a porta" |
| Shift Gate | `img/pictures/Arena_intro_R06_r02.png` | R06, passagem para o Gate, **e encerramento F01** (`endingPicture` em `data/ArenaNarrative.json`) |

O que as ilustrações mostram:

- **Porta da cela (R01, R03, R05):** grade de **ferro** escuro, com barras verticais e duas travessas horizontais, num vão de pedra arqueado. Não há folha de madeira.
- **Gate (R06):** portal de pedra austero e elevado sobre **degraus**. Tem moldura em pilares escalonados, um anel ou óculo no topo e um vão interno de energia **azul-violeta** turbulenta, com centro escuro e brilho que se derrama sobre o piso.

## Diferenças: projeção inevitável versus o que é corrigível

### Porta inicial (`door.07`, evento visual 62, folha `!$Arena_Doors_M14_R03`, linha "direita", quadro 144×144)

| Diferença | Tipo | Tratamento |
| --- | --- | --- |
| Vista frontal na ilustração; folha vista de cima (fina) no mapa | **projeção**, inevitável na convenção ortogonal aprovada | manter: a porta continua uma linha fina no eixo do vão |
| Arco de pedra do vão | projeção e geometria do mapa (paredes em tiles) | fora do alcance de um sprite de porta; pendente, sem alterar o mapa |
| **Madeira com ferragens no mapa e ferro em grade na ilustração** | **material, corrigível**. Não é efeito da perspectiva | candidata A: material de ferro |
| **Folha lisa no mapa e barras com travessas na ilustração** | **forma e acabamento, corrigíveis** | candidata A: a grade vista de cima, com seções das barras como nós e a travessa como banda |
| Animação de abrir (três fases em diagonal) | função | preservada: mesmos quadros, âncora, dobradiças e máscara de movimento |

### Shift Gate (eventos 128–136, tiles B 36–38/44–46/52–54 de `Arena_Dungeon_M14_R03`, 3×3 em 12..14 × 147..149)

| Diferença | Tipo | Tratamento |
| --- | --- | --- |
| Arco elevado em perspectiva; quadrado visto de cima | **projeção** | a planta continua 3×3 no fim do corredor |
| Moldura de blocos simples e azul uniforme | **forma e acabamento, corrigíveis** | candidata B: moldura de pedra em pilares escalonados, degraus no lado de acesso, anel no lado oposto |
| **Azul saturado uniforme e azul-violeta turbulento na ilustração** | **cor e acabamento, corrigíveis** | candidata B: vão azul-violeta com energia, mantendo o centro escuro |
| Posição, contato (12..14 × 145..146), exigência de nível, colisão e gatilho | função | **não alterados** |

## Conflito de referências e decisão aplicada

[DIRECAO_DE_ARTE.md](DIRECAO_DE_ARTE.md) e [DUNGEON_M01_14.md](DUNGEON_M01_14.md) registram que o "Gate quadrado azul" segue o print original do Arena, sem portal genérico. A orientação posterior do responsável pede que o Gate se aproxime da ilustração de encerramento. **Prevalece a orientação mais recente.**

A candidata B preserva da decisão antiga o que não conflita:

- forma quadrada na planta;
- predominância azul;
- não ser um portal circular genérico.

A cor e a moldura se aproximam da ilustração.

O mesmo vale para a porta. DUNGEON_M01_14.md diz que a "arte frontal compartilhada é simplificação". Essa simplificação continua valendo para as **outras 13 portas**, mas não para a porta da cela, que agora tem critério próprio.

## Fidelidade e adaptação

- **Fato original do Arena:** a existência da cela trancada, da chave e do Shift Gate no fim da prisão, e o portal azul no print original.
- **Adaptação artística autorizada:** o ferro em grade da porta e a moldura e a cor do Gate seguem as ilustrações aprovadas. As ilustrações são interpretações registradas em `doc/arte/m01-integracao-r02/prompts.json` ("não reconstruções documentais"). As candidatas herdam esse estado: são adaptação, não evidência do original.

## Candidatas

- **A. Porta da cela:** em preparação.
- **B. Shift Gate:** depois da A, conforme a cadência pedida.

## Evidências da revisão anterior

`doc/evidencias/porta-inicial-shift-gate/`:

- `comparacao-porta-inicial.png` e `comparacao-shift-gate.png`;
- as capturas do canvas;
- `resultado.json`.

Ferramentas: `tools/capture-initial-door-shift-gate.cjs` e `tools/build-initial-door-shift-gate-board.cjs`.
