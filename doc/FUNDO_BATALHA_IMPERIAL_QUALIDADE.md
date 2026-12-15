# Fundo genérico de batalha das Masmorras Imperiais (REF03)

Base: `origin/develop` c8abc67. Branch `feature/qualidade-fundo-batalha-imperial`. Uma única proposta integrada; avaliação visual do responsável pendente.

## Configuração encontrada

| Área (`ArenaCampaignConfig.forMap`) | Mapa | Fundo antes | Fundo depois |
| --- | --- | --- | --- |
| `imperial-dungeons` | Map008 | padrão global `arena_dungeon_estudo_r02` (conceito da cela R02: chave, laje/mesa, correntes, grade, perspectiva de cima) | **`Arena_Imperial_Battle_V01`**, `cover` |
| `rihad.outskirts` | Map010 | `Arena_Rihad_Outskirts_Battle_V01` | inalterado |
| `stonekeep`, `fang-lair.upper`, `fang-lair.lower`, `rihad`, `rihad.court`, `rihad.inn`, sem área | 12, 13, 17, 9, 11, 18 | padrão global | inalterado (padrão global) |

`arena_dungeon_estudo_r02.png` continua no repositório, como `background` global e como ilustração narrativa da cela no Map003. Nenhum fundo de outra área foi trocado.

## Composição e produção

- Imagem 816×459 (mestre 1632×918), mesmo contrato `cover` dos Arredores: escala uniforme cobrindo o campo visível acima da barra de atalhos.
- Parede de fundo e duas pilastras com a alvenaria cinza aprovada; piso de lajes marrons projetado como plano de chão; teto em sombra e luz difusa vinda da esquerda. Sem chave, mesa, correntes, grade, portas, personagens ou texto.
- Junção parede/piso em y≈224 na tela, acima de todas as posições de inimigos (a mais alta é a do trio legado, y 266). O chão fica livre à esquerda (jogador, x 160) e à direita (inimigos).
- Processo: montagem em canvas no Chrome a partir de `art/masters/integracao-r04/superficies-r04.png`, as mesmas superfícies do tileset do Map008. Não foi usado gerador de imagem nem pintura manual. Os gradientes servem só para sombra e luz. A reprodução é determinística: `node tools/build-imperial-battle-backdrop.cjs` regrava o mestre, a exportação e `doc/arte/imperial-battle-v01/exports.json` (mesmo hash).
- [Fontes, referências e adaptação](arte/imperial-battle-v01/generation.json) · [hashes e parâmetros](arte/imperial-battle-v01/exports.json).

## Código e dados

Somente `data/ArenaBattleUI.json` recebeu a entrada `areaBackgrounds["imperial-dungeons"]`. `Arena_BattleUI` já seleciona o fundo pela área de origem; posições de combatentes, escalas, formação, janelas, regras e save não mudaram.

## Verificação

`tools/test-imperial-battleback.cjs` (servidor próprio na porta 0, perfil descartável, Chrome; sem saves pessoais), aprovado:

1. Seleção por área: só Map008 usa o novo fundo; Stonekeep, Fang Lair (superior/inferior) e Rihad (cidade/corte/pousada) mantêm o padrão global; Arredores mantêm o seu; `null`/desconhecido caem no global.
2. Um goblin, trio legado (rato, goblin e homem-lagarto, três tamanhos de sprite) e trio em formação de contato: área `imperial-dungeons`, fundo carregado e posições/escalas de jogador e inimigos idênticas às medidas em c8abc67.
3. Janela 1100×850 e 640×480: `cover` uniforme preenche o campo e o canvas cabe na janela.
4. Contato real no Map008 abre a batalha com o novo fundo; a vitória nativa volta ao Map008 com o inimigo registrado como derrotado.

Capturas em [evidencias/imperial-battle-v01](evidencias/imperial-battle-v01/): `um-*`, `trio-legado-*`, `trio-contato-*` (1100 e 640) e `contato-real-1100.png`.

## Limitações

- Avaliação visual pendente. O fundo antigo, por ser desenhado sem `cover`, se estendia sob a área à esquerda da barra de atalhos. Com `cover`, essa faixa fica com o fundo escuro do campo, como já acontece nos Arredores.
- Ataques, magias e efeitos não foram capturados em movimento. A leitura foi conferida com personagens, armas, nomes, barras e menus parados.
- `test-rihad-outskirts-battleback.cjs` usa a porta fixa 8774 do servidor do Codex e não foi executado. A seleção dos Arredores foi coberta pelo item 1.
