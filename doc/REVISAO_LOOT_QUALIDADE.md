# Revisão da apresentação de loot após o destaque de raridade (item 12)

Estado: **diagnóstico, sem defeito concreto e sem alteração**. Base `origin/develop` `5e340ca`, com `Arena_Loot` 0.4.1 e o destaque de raridade já integrado ([DESTAQUE_LOOT_QUALIDADE.md](DESTAQUE_LOOT_QUALIDADE.md)).

## O que foi revisado

| Aspecto | Resultado |
| --- | --- |
| Etiqueta **RARO**, faixa dourada e fundo âmbar | Só aparecem em linhas raras (sorteio do ramo raro ou `<ArenaRare>`), também em reserva. Gold, poções e equipamento comum ficam como antes |
| Foco | Linha rara focada fica visivelmente mais clara que as raras vizinhas e mantém o cursor nativo. Linha comum focada entre raras mantém o cursor nativo |
| Nomes | Nenhum nome do banco (19 itens, armas e armaduras) ultrapassa a coluna, mesmo com "Reserva · " e a etiqueta (o maior ocupa 361 de 419 px) |
| Linha de ajuda (2 linhas) | Todas as descrições cabem com o prefixo "Item raro.". A única que passaria de 2 linhas é a da Poção de resistência ao fogo (item 11), que vem da provisão de Fang Lair pela janela de mensagem e nunca aparece no resumo de loot |
| Rolagem, 640×480 e janela dentro do canvas | Preservados |
| Concessão | Recibo único; a diferença de inventário e ouro é igual ao recibo; navegar e fechar não concede de novo |

As mensagens de baú (`Arena_Quests`, `Arena_FangCells`, `Arena_FangLava`, `Arena_StonekeepWhole`) e o inventário continuam sem destaque de raridade. Isso foi um recorte deliberado do destaque, não um defeito. Ampliar o destaque para esses lugares seria uma melhoria nova e precisa de atribuição.

## Verificações

- `tools/test-loot-rarity.cjs`: PASS, 5 grupos. Inclui batalha real com sorteio forçado, fixtures só de exibição, geometria e janela 640×480. Capturas novas em `doc/evidencias/qualidade-revisao-loot/`.
- `tools/validate-current-loot.cjs`: PASS (144 sorteios controlados).
- `tools/probe-loot-summary-text-fit.cjs` (novo, só leitura): mede no jogo o encaixe de todos os nomes e descrições. Única saída: o item 11 citado acima.

Não houve teste em aparelho físico. Aprovação visual do destaque continua pendente com o responsável.
