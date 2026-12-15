# Composição narrativa: amostra em um bloco (item 10 · REF07-B)

Estado: **amostra implementada para avaliação**, aplicada somente ao bloco **R06** (passagem para o Shift Gate). Os outros 13 blocos e as visões de capítulo continuam com o layout aprovado.

## Pedido

REF07-B e [DIRETIVA_DE_NAVEGACAO.md](DIRETIVA_DE_NAVEGACAO.md#composição-narrativa-futura) pedem:

- a ilustração como fundo da cena, com proporção preservada e enquadramento adequado;
- caixa de texto sem borda, com contraste por degradê localizado, sem escurecer a arte inteira;
- margens, controles, foco, teclado, mouse e toque e paginação preservados;
- validação em enquadramentos diferentes, começando por uma cena.

A amostra reutiliza a arte e o texto existentes (`Arena_intro_R06_r02`).

## Escolha do bloco

R06 tem o texto mais longo da introdução (301 caracteres), o que exercita a paginação, e uma ilustração com foco central claro.

## Implementação

- `data/ArenaNarrative.json`: R06 recebe `"composition": "backdrop"` e `"focus": [0.5, 0.42]`. Texto e imagem não mudam.
- `js/plugins/Arena_Narrative.js` v0.3.1, só para seções com `composition: "backdrop"`:
  - a arte cobre a tela inteira em modo *cover*, sem deformar, recortada em volta do ponto de foco;
  - o título e o texto ficam sem moldura (opacidade da janela 0), sobre um degradê escuro apenas no topo (96 px) e na faixa do texto;
  - o texto usa a faixa inferior, cerca de 30% da altura (36% em telas baixas), com as mesmas margens laterais de 24 px;
  - a barra de controles (Voltar/Continuar), o foco, teclado, toque, soltura e paginação permanecem os aprovados.
- Sem o campo, o layout é exatamente o anterior; só o R06 usa o campo.

## Verificações

`node tools/test-narrative-backdrop-sample.cjs`: campanha nova isolada, antes (dados e plugin da base `5e340ca` servidos por rota) e depois, em 1100×850 (canvas 816×624) e 640×480.

- O único dado alterado é o R06.
- No R06, a arte cobre toda a cena, o texto não tem moldura e há degradê. Os botões ficam dentro da tela.
- Continuar sai do R06 para o R07 e Esc volta à última página do R06.
- O R07 mantém a moldura e a posição aprovadas.
- Na janela normal, o R06 passa de 2 páginas para 1, porque a faixa de texto é mais alta. Na janela menor continua com 2.

`validate-narrative.cjs` já falha na base `5e340ca`, com e sem esta mudança. Não há teste físico em celular nem de toque real; o toque continua no código aprovado sem alteração.

## Evidências

`doc/evidencias/qualidade-composicao-narrativa/`:

- `comparacao-normal.png`: antes à esquerda e amostra à direita, janela normal;
- `{normal,menor}-{antes,depois}-r06-p1|p2.png` e `-r07.png`;
- `resultado.json`.

## Para avaliar

Novo Jogo → criar personagem → avançar a introdução até a fala de Ria sobre o Shift Gate. Testar Continuar, Voltar e Esc, e uma janela menor.

Se aprovada, a expansão é bloco a bloco, com foco próprio por imagem.
