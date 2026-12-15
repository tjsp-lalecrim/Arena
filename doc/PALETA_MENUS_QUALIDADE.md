# Comparação localizada de paleta de menus (item 13)

Estado: **comparação para decisão**. A paleta ativa não foi alterada. Ela atende à pendência "reavaliar paleta" registrada em PENDENCIAS_ATUAIS, VALIDACAO_M01 e REFINAMENTOS_POS_INTEGRACAO_M01.

## Recorte

- **Tela:** somente o Inventário (`Scene_ArenaInventory`), nas vistas itens, equipamento e confirmação de equipamento.
- **O que muda na candidata:** a moldura dos menus (`ArenaBattleUI.theme`: fundo, bordas e cursor) e o degradê de fundo da cena.
- **Como foi feita:** a candidata é injetada apenas no navegador da captura. Nenhum arquivo do jogo mudou.
- **O que não muda:** geometria, raios, espessuras, fontes, textos e cores internas das janelas (células, tabela de comparação e barras de recurso).

## Paletas

| Parte | Ativa (aprovada) | Candidata "pedra e latão" |
| --- | --- | --- |
| Fundo da janela | #122022 → #081114 → #040a0d (azul-petróleo) | #23262b → #17191d → #0e0f12 (carvão e ardósia) |
| Borda externa / interna | #82775c / #34494b | #a58a55 (latão envelhecido) / #343a40 (pedra escura) |
| Filete superior | #b4a581 | #d8ccaf (marfim) |
| Cursor | #376669 → #173539, filete #aa9b72 | #5c4232 → #33261d (couro), filete #d28b43 (âmbar) |
| Fundo da cena | #142027 → #080f13 | #1f2226 → #0e0f12 |

A candidata usa só cores da [Paleta-base](DIRECAO_DE_ARTE.md#paleta-base). A intenção é aproximar o menu da pedra, couro e latão das ilustrações e dos cenários, tirando o tom azul-petróleo que não aparece na paleta-base.

## Contraste (WCAG, texto sobre fundo médio e sobre cursor)

| Texto | Ativa, fundo | Ativa, cursor | Candidata, fundo | Candidata, cursor |
| --- | --- | --- | --- | --- |
| Comum #b7c1bc | 10,33 | 3,48 | 9,53 | 4,98 |
| Focado #fff3d0 | 17,25 | 5,81 | 15,91 | 8,32 |
| Título #e2cf9c | 12,39 | 4,17 | 11,43 | 5,98 |
| Dica #aeb9b4 | 9,45 | 3,18 | 8,71 | 4,56 |

Sobre o fundo as duas paletas ficam muito acima de 7:1. Sobre o cursor, a candidata ganha contraste: o texto comum sobe de 3,48 para 4,98.

## Observações para a decisão

- As cores internas fixas, como as células e a tabela de comparação, continuam azuladas. Na candidata, elas aparecem como áreas frias dentro da moldura quente. Adotar a candidata de forma completa exigiria revisar essas cores em `Arena_Inventory`, `Arena_Loot`, `Arena_Attributes`, `Arena_Abilities`, `Arena_Narrative` e no HUD de batalha. Isso é trabalho próprio, que precisa de atribuição.
- A paleta ativa foi aprovada com o menu de loot e o inventário. A candidata é só uma alternativa para avaliação. Não apresento outras variantes sem retorno.

## Evidências

`node tools/capture-menu-palette-comparison.cjs` gera as capturas em `doc/evidencias/qualidade-paleta-menus/`:

- `comparacao-normal.png`: ativa à esquerda e candidata à direita. Em cima, a vista de itens; embaixo, a confirmação.
- `{normal,menor}-{ativa,pedra-latao}-{itens,equipamento,confirmacao}.png`, em janela de 1100×850 e de 640×480.
- `resultado.json`: paletas e contrastes.

Não houve teste em aparelho físico.
