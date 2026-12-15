# Porta inicial e Shift Gate versus ilustrações (item 6 · REF08)

Estado: **parcialmente atendido**. O diagnóstico está revisado e há duas candidatas visuais aguardando avaliação: A, a porta da cela, e B, o Shift Gate. Nenhum asset ativo, ilustração, mapa, evento, colisão ou gatilho foi alterado.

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

- **A. Porta da cela:** candidata v01 pronta para avaliação (detalhes abaixo).
- **B. Shift Gate:** candidata v01 pronta para avaliação (detalhes abaixo).

## A. Candidata da porta da cela (v01)

**Arquivo:** `art/candidates/porta-cela-inicial-v01/!$Arena_Door_Cell_M14_v01.png`. É uma folha própria só para a porta da cela, com o mesmo layout da folha compartilhada (432×576, 3×4 quadros de 144×144). A folha compartilhada `!$Arena_Doors_M14_R03` não foi alterada; o hash dela é conferido no script.

**Adaptações à projeção:**
- A porta continua uma linha fina no eixo do vão, como as demais.
- Vista de cima, uma grade aparece como a **travessa** (banda fina de ferro) com as **seções das barras verticais** em intervalos de 8 px. Entre as barras o piso aparece, o que comunica grade e não folha maciça.
- O material passa de madeira a **ferro escuro**, com realce frio. As pontas das dobradiças ficam em ferro maciço.
- Os quadros frontais (linhas de cima e de baixo) não são usados por `door.07`. Para manter a folha coerente, viraram grade de ferro com moldura, duas travessas e barras sobre fundo escuro.
- O **arco de pedra** não cabe num sprite de porta sem alterar paredes ou tiles do mapa. Essa parcela fica **pendente**, sem mudança no mapa.

**Preservado:** mesmas posições das folhas e das dobradiças, sem pixel fora do envelope da folha original, mesmos quadros (fechada, intermediária e aberta), âncora, colisão e travessia.

**Como foi exibida:** só no ambiente de captura. A imagem candidata é servida por rota e o nome de imagem do evento 62 (visual de `door.07`) é sobrescrito em memória. As outras 13 portas continuam com a folha compartilhada.

**Verificação** (`node tools/capture-cell-door-candidate.cjs`, PASS):
- Mesmo evento (139,74), mesmo sprite (408,384, âncora 0,5/1) e mesmos quadros nas duas execuções: fechada (0,288) e aberta (288,288). A intermediária (144,288) foi conferida na captura.
- A colisão da porta fechada está ativa e a da aberta está liberada.
- A travessia de 4 passos pela porta aberta é igual nas duas execuções.
- As 13 outras portas continuam com a folha compartilhada.
- A abertura usa a transição de porta do próprio jogo, acionada diretamente na captura. O fluxo da chave e da quest não foi exercitado nesta captura.

**Evidências** em `doc/evidencias/porta-cela-inicial-v01/`:
- `comparacao-porta-cela.png`: ilustração R03, quadro atual e candidato em escala real, e a porta no mapa (2×);
- `{fechada,intermediaria,aberta,aberta-lado-de-fora}-{atual,candidata}.png`;
- `folha.json` e `resultado.json`.

Ferramentas: `tools/build-cell-door-candidate.cjs`, `tools/capture-cell-door-candidate.cjs` e `tools/build-cell-door-board.cjs`.

Nenhuma variante adicional foi feita; a próxima rodada depende do retorno do responsável.

## B. Candidata do Shift Gate (v01)

**Referência:** somente `img/pictures/Arena_intro_R06_r02.png`, a ilustração de R06 e do encerramento F01 (`endingPicture`).

**Arquivos:**
- `art/candidates/shift-gate-v01/Arena_ShiftGate_M14_v01.png`: o Gate em 144×144, que corresponde aos 3×3 tiles 36–38/44–46/52–54;
- `art/candidates/shift-gate-v01/Arena_Dungeon_M14_R03_previa-gate-v01.png`: tileset de prévia. É idêntico byte a byte ao aprovado fora da área de 144×144 do Gate (0 pixels diferentes fora dela). Serve só para a captura.

O tileset aprovado não foi alterado. Só os eventos 128–136 do Map008 usam esses tiles; isso foi conferido em todos os mapas com este tileset.

**Tradução da ilustração para a vista de cima** (acesso pelo norte, como no mapa):

| Ilustração | Candidata |
| --- | --- |
| Degraus diante do portal | duas pisadas de pedra na faixa norte, com bordas iluminadas e espelhos sombreados |
| Pilares escalonados | dois níveis de pedra a oeste e a leste, com luz violeta na face interna |
| Anel ou óculo no alto do arco | anel de pedra com centro escuro na borda sul, onde o arco seria visto de cima |
| Energia azul-violeta turbulenta com centro escuro | vão com energia predominantemente azul, realces lavanda, filamentos em espiral e centro escuro |
| Luz derramada no piso | brilho suave sobre os degraus e as faces internas |

A pedra vem do próprio tileset aprovado (bloco de parede e moldura do Gate atual), em escala nativa. Nenhuma imagem foi gerada por IA.

**Limitações de projeção:**
- A altura do arco e a silhueta vertical não aparecem numa vista de cima; ficam sugeridas pelos pilares e pelo anel.
- Os degraus ocupam a primeira fileira do Gate, que continua dentro da mesma planta 3×3. Não avançam sobre o corredor, para não mexer em tiles do mapa.

**Preservado** (`node tools/capture-shift-gate-candidate.cjs`, PASS):
- os 15 eventos do Gate com mesmas posições, tiles, prioridade, gatilho e travessia;
- a passabilidade de 11..15 × 144..150 nas quatro direções, igual antes e depois;
- posição, área de contato (12..14 × 145..146), exigência de nível, colisão e gatilho. Nenhum arquivo de dados foi tocado.

As capturas de aproximação não pisam nos contatos, então o gatilho não foi disparado aqui.

**Evidências** em `doc/evidencias/shift-gate-v01/`:
- `comparacao-shift-gate.png`: ilustração, Gate atual e candidata em 1:1 e 2×, e o mapa;
- `{aproximacao,diante-do-gate}-{atual,candidata}.png`;
- `resultado.json`.

Ferramentas: `tools/build-shift-gate-candidate.cjs` (usa `pngjs` do runtime para a prévia exata), `tools/capture-shift-gate-candidate.cjs` e `tools/build-shift-gate-board.cjs`.

Nenhuma variante adicional foi feita.

## Estado

**Parcialmente atendido**, aguardando avaliação do responsável. As duas candidatas, A e B, estão prontas. O arco de pedra da porta e a elevação do Gate ficam como limitações de projeção registradas. Nada foi integrado aos assets ativos.

## Evidências da revisão anterior

`doc/evidencias/porta-inicial-shift-gate/`:

- `comparacao-porta-inicial.png` e `comparacao-shift-gate.png`;
- as capturas do canvas;
- `resultado.json`.

Ferramentas: `tools/capture-initial-door-shift-gate.cjs` e `tools/build-initial-door-shift-gate-board.cjs`.
