# Protótipo visual da simplificação do menu principal (item 15 · REF15)

Estado: **protótipo para decisão, sem remoções no jogo**. Ele materializa a proposta de [ANALISE_MENU_PRINCIPAL_QUALIDADE.md](ANALISE_MENU_PRINCIPAL_QUALIDADE.md), seção 3: a versão enxuta e a alternativa mínima.

As listas e a tela "Personagem" existem **somente na página da captura**. Nenhum arquivo do jogo mudou, e as decisões D1 a D7 continuam com o responsável.

## O que o protótipo mostra

| Variante | Menu raiz | Para onde vão as funções retiradas da raiz |
| --- | --- | --- |
| Atual (10) | Item, Habilidade, Equipar, Status, Recursos / evolução, Diário, Mapa mundial, Opções, Salvar, Sair | — |
| Enxuta (8) | Inventário, **Personagem**, Habilidades, Diário, Mapa mundial, Opções, Salvar, Voltar ao título | Equipar fica na aba Equipamentos do Inventário. Status e Recursos / evolução ficam em Personagem |
| Mínima (9) | Item, Habilidade, Status, Recursos / evolução **(n)**, Diário, Mapa mundial, Opções, Salvar, Voltar ao título | Equipar fica na aba Equipamentos |

A tela **Personagem** do protótipo é só de leitura. Ela reúne o que hoje é exclusivo de Status (nível e EXP) com Vida, Mana, Vigor e parâmetros, e tem dois atalhos:

- **Recursos / evolução (n)** abre a tela atual de Recursos;
- **Atributos (n)** abre a tela atual de Atributos.

As regras são as mesmas. O ouro continua no painel do menu e aparece também em Personagem, que é uma das possibilidades de D5. O visual do menu raiz é o nativo atual; o restyle não faz parte da proposta.

## Verificação

`node tools/capture-menu-simplification-prototype.cjs` parte de uma campanha sintética: Bretã, Map008 depois da introdução, nível 3 só na memória e nenhum save gravado.

- Em cada variante, cada comando é aberto pelo teclado e fechado com Esc. Em "Voltar ao título", escolhe-se Cancelar.
- Telas alcançadas na enxuta:
  - Inventário → `Scene_ArenaInventory`, com a aba Equipamentos alcançada;
  - Personagem → protótipo, e dele `Scene_ArenaResources`;
  - Habilidades → `Scene_Skill`;
  - Diário → `Scene_ArenaJournal`;
  - Mapa mundial → `Scene_ArenaWorldMap`;
  - Opções → `Scene_Options`;
  - Voltar ao título → `Scene_GameEnd`.
- A asserção final confirma que nenhum comando atual se perde: cada um continua na raiz ou alcançável pelo caminho documentado.
- Salvar não foi aberto, para não gravar nada.

O caminho Personagem → Atributos não foi exercitado automaticamente. A aba Atributos (n) do Inventário continua existindo.

## Evidências

`doc/evidencias/qualidade-prototipo-menu/`:

- `comparacao.png`: atual, enxuta, mínima e a tela Personagem;
- `atual-menu.png`, `enxuta-menu.png`, `minima-menu.png` e `enxuta-personagem.png`;
- `resultado.json`.

## Se aprovado

A implementação seria uma entrega própria, depois das decisões D1–D7. Pontos a cuidar:

- foco e retorno: Esc em Personagem volta ao menu na mesma posição;
- toque;
- texto técnico do perfil do ator, já registrado na análise, que não deve migrar para Personagem;
- parcela mobile no MOBILE-01.2.
