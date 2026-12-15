# Porta lateral: amostra de legibilidade (item 5)

Estado: **proposta aguardando decisão visual**. A folha ativa `img/characters/!$Arena_Doors_M14_R03.png` não foi alterada.

## Problema

Ressalva registrada na aprovação do M01-14 ([APROVACAO_MAPA_M01_14.md](APROVACAO_MAPA_M01_14.md)): as portas laterais têm formato e orientação aprovados, mas a folha fica fina e pouco visível. A orientação era avaliar espessura aparente, contraste e legibilidade, preservando pivôs, encaixe, animação, projeção ortogonal e colisão, sem regenerar o asset.

Diagnóstico: o componente lateral visto de cima tem 8 px de largura por 136 px (DIRETIVA_DE_MAPAS) e usa madeira marrom sobre o piso marrom. Sem contorno, ele some no piso, principalmente nos quadros em giro.

## Amostra única

Processamento só das linhas oeste e leste (linhas 1 e 2) da folha aprovada, nos três quadros:

- uma borda de ferro escuro de 2 px em volta da folha existente (dilatação do alfa), que a faz parecer mais grossa (cerca de 12 px) e a separa do piso;
- uma sombra curta de contato (deslocamento de 3 px, opacidade de cerca de 47%, desfoque de 2 px).

Todos os pixels opacos originais ficam idênticos e no mesmo lugar, por cima. Isso preserva as dobradiças (72,4)/(72,140), a âncora, os nove eventos, a animação de 3 quadros e a projeção. As linhas frontal e de verso não mudam. Não há arte nova nem mudança de mapa, evento ou colisão.

- Candidata: `art/candidates/porta-lateral-v01/!$Arena_Doors_M14_R03.png` (mesmo nome e formato 432×576; não carregada pelo jogo).
- Parâmetros e hashes: `doc/arte/porta-lateral-v01.json`.
- Ferramentas: `tools/build-side-door-visibility-sample.cjs` e `tools/capture-side-door-visibility-sample.cjs`.

## Evidências

`doc/evidencias/porta-lateral-v01/`:

- `detalhe-antes-depois.png`: porta representativa `door.02` do Map008, fechada, em giro e aberta (antes à esquerda, ampliada 2×).
- `door.02-{fechada,intermediaria,aberta}-{antes,depois}.png`: o canvas inteiro do jogo.
- `door.02-comparavel-agua-{antes,depois}.png`: `door.04`, junto da água.
- `quadros-antes-depois.png`: os seis quadros laterais sobre a cor do piso.
- `resultado.json`.

## Verificações

A captura roda o jogo real duas vezes, com a folha ativa e com a candidata (troca só no navegador). Nas duas execuções conferiu:

- evento, posição do sprite, âncora e retângulo do quadro idênticos, fechada e aberta;
- abertura pelo teclado e travessia nativa de 4 passos pela porta aberta.

Os contatos do M01-15 ficaram retidos só durante as capturas, para não abrir batalha. Não houve erros de página.

## Cuidados para aplicação

A mesma folha é referenciada por `Map008`, `Map009`, `Map015` e pelo laboratório de arquitetura (`ArenaArchitectureLab.json`), incluindo portas do Stonekeep. Se a amostra for aprovada, a aplicação seria trocar a folha ativa pela candidata (mesmo nome) e conferir visualmente as portas laterais desses mapas. Variações de espessura ou cor só com retorno sobre esta amostra.
