# Destaque de raridade no resumo de loot

Base: `origin/develop` c8abc67. Melhoria futura "destacar itens raros", limitada à janela "Recompensas" exibida após a vitória (`Arena_Loot`, `Summary`). Tabelas, chances, categorias, catálogo, banco e concessão não foram alterados.

## Como o projeto representa raridade hoje

| Fonte | O que é | Uso no destaque |
| --- | --- | --- |
| `rare: true` na linha sorteada (`MV_LootRules.roll`) | Marca a linha vinda do ramo raro da tabela: `rare.items` (Livro de Cura 5 e Livro de Dardo de fogo 6, com 1% no goblin e 2% no homem-lagarto) e a antiga substituição por variante, hoje desativada (`rare.chance` 0). A marca segue no recibo e na reserva. | Destacada |
| `<ArenaRare>` no banco | Weapons 3/4 (Adaga rara, Espada curta rara) e Armors 3/4 (Couraça de couro rara, Cota de malha rara). São as variantes legadas, retiradas dos novos sorteios em [RETIRADA_VARIANTES_RARAS_M01_20.md](RETIRADA_VARIANTES_RARAS_M01_20.md), que ainda podem existir em saves e reservas antigos. | Destacada, mesmo sem `rare` na linha |
| Nome contendo "rara/raro" | Informal. Coincide hoje só com os quatro itens acima, que já têm o metadado. | Ignorado: um item com "rara" no nome e sem metadado não é destacado (fixture do teste) |
| `category` (`rare`, `quest`, `gold` etc.) | Categoria de sorteio, não classificação de raridade | Não usada |
| Equipamento encantado | Não existe no projeto. Encantamentos, poções superiores e catálogo continuam futuros ([REVISAO_OURO_RARIDADE_M01_20.md](REVISAO_OURO_RARIDADE_M01_20.md)) | Lacuna registrada, sem regra inventada |

Os livros 5/6 vindos de outra origem, sem a marca `rare`, não são destacados. Poções, livros e equipamentos não viram raros por tipo.

## Mudança visual (`Arena_Loot` 0.4.1)

- Linha rara: etiqueta de texto **RARO** com borda, antes da quantidade; faixa dourada de 4 px à esquerda; fundo âmbar no lugar do azul-petróleo; nome em dourado claro. O texto da etiqueta garante a leitura sem depender da cor.
- Foco: a linha rara selecionada fica com fundo âmbar mais claro, redesenhado a cada seleção, porque o tom âmbar apagava o cursor nativo. Linhas comuns mantêm o cursor nativo sem mudança.
- Linha de ajuda: a descrição da linha rara começa com "Item raro.". Reservas raras mantêm "Reserva · " no nome e o texto de reserva na ajuda.
- Ícones, nomes, quantidades, ordem, agregação, paginação, Enter/toque/Esc e janela (640×430) preservados. O nome da linha rara perde 8 px mais a largura da etiqueta (cerca de 60 px). Sem novos assets, categorias vazias ou confirmação por item.
- `ArenaLoot.isRareRow(row)` exposto para testes e reutilização.

Fora do recorte: as mensagens de texto de baús (`Arena_Quests`, `Arena_FangCells`, `Arena_FangLava`, `Arena_StonekeepWhole`) e o inventário continuam sem destaque. Cada um tem seu próprio formato, e a tarefa limitou a mudança ao resumo.

## Verificação

- `tools/test-loot-rarity.cjs` (novo, servidor e perfil próprios, sessão RAM do laboratório de loot): 5 grupos aprovados no Chrome 159.
  1. Regra de classificação, incluindo a fixture de nome sem metadado.
  2. Batalha real contra goblin com sorteio forçado (rng 0): só o livro do ramo raro recebe a etiqueta. Ouro, peça e poção ficam iguais. A diferença no inventário e no ouro equivale ao recibo, navegar e fechar não concede de novo e há um único recibo.
  3. **FIXTURE** só na exibição, sem concessão: legado `<ArenaRare>` recebido e em reserva, livro com e sem marca, rolagem até a última linha. Inventário e estado de loot ficam intactos.
  4. Geometria: etiqueta antes da quantidade, nome com mais de 300 px e janela dentro de 816×624.
  5. Janela de navegador 640×480.
- `validate-current-loot` e `test-loot` (11 cenários) passaram. `test-loot-presentation` e `test-retired-equipment-loot` já falham na base c8abc67: acesso "Loot técnico" movido para o hub técnico e asserção fixada em dados antigos.

Capturas em [evidencias/qualidade-destaque-loot](evidencias/qualidade-destaque-loot/). 02–04 são fixtures identificadas. Aprovação visual do responsável continua pendente. Aparelho físico não foi testado.
