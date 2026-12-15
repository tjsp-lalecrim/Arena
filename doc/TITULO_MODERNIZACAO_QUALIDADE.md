# Modernização do título: proposta única e isolada (item 16 · REF16)

Estado: **proposta aguardando decisão**. O título aprovado V01 (901dfcb) e o fundo a39d71e continuam ativos e intactos: o hash do mestre SVG e do PNG é conferido antes e depois.

## O que muda e o que se preserva

A candidata usa **os mesmos contornos vetoriais** do mestre aprovado. Por isso ficam idênticos, e o script verifica:

- a grafia "The Elder / Scrolls / Arena";
- a quebra de linhas;
- as proporções;
- a hierarquia;
- o posicionamento na tela.

Muda só o acabamento:

| Parte | Aprovado V01 | Candidato |
| --- | --- | --- |
| Metal | degradê vertical de quatro tons, do creme ao bronze | latão polido: do marfim ao latão, com uma linha de horizonte suave no meio (#f7efd9 → #e3cc9a → #b88d52 → #d1ad6c → #8c6232) |
| Contorno | #332015, 1,25 (≈6 px no mestre) | #1d140d, 0,8 (≈4 px): mais fino e limpo |
| Sombra | uma sombra curta e dura | duas camadas: uma sombra suave mais profunda e um filete curto, para dar destaque sobre o céu |

A intenção é um acabamento mais limpo e atual, com menos peso de contorno, sem trocar a letra derivada do TITLE.IMG nem introduzir fonte ou texto gerado.

## Arquivos

- `art/candidates/titulo-modernizacao-v01/title-logo-modern-v01.svg`: mestre candidato, com os mesmos paths;
- `art/candidates/titulo-modernizacao-v01/Arena_logo_modern_v01.png`: 2000×1240 RGBA, mesma receita de `tools/export-title-logo.cjs`;
- `tools/build-title-modern-sample.cjs`: gera o candidato, verifica paths e grupos idênticos, captura antes e depois e confere os hashes do aprovado.

No jogo, o candidato aparece só por rota do navegador na captura. `img/titles2/Arena_logo_v01.png` não foi substituído.

## Verificação

- Mesmos paths e mesmas transformações de linha que o mestre (asserção).
- Na tela de título em 1100×850 e 640×480: mesma posição e tamanho do logo (centro 408,138, 393×243 no canvas) e o menu na mesma altura.
- Sem erros de página.
- Hashes do SVG e PNG aprovados iguais antes e depois.

## Evidências

`doc/evidencias/qualidade-titulo-modernizacao/`:

- `comparacao-logo.png`: o logo na tela, aprovado e candidato, em 1:1;
- `detalhe-arena-1x1.png`: a palavra "Arena" em resolução de exportação;
- `{normal,menor}-{aprovado,candidato}.png`: telas inteiras;
- `resultado.json`.

## Se aprovada

A integração consiste em trocar o PNG exportado e versionar o mestre como V02, numa entrega própria. Não há outras variantes; uma nova rodada só com retorno do responsável.
