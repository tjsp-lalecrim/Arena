# Arena_M02DungeonObjects

## Bases de props e retomada — 01/12/2026

`M02_OBJETOS_DUNGEONS.json` declara `collision`: `solid` para base nativa de um tile, `flat` para peça plana sob o personagem, `passable` para suporte/elemento suspenso. Ausência mantém o contrato visual anterior. Gerador cria eventos estáticos; sprite e extensão visual não decidem colisão. O consumidor sincroniza eventos ausentes antes dos sprites e repara uma posição antiga sobre base nova apenas por passo nativo ao piso adjacente. Falta de piso seguro produz diagnóstico, sem gravar sobre a partida. Não concede loot/quest, não reabre portas nem muda namespace.

[Ocorrências, fontes e limites](../FANG_CELAS_M02_06A.md#objetos-das-salas-centrosul--01122026). Três BRACE confirmados ainda aguardam geometria, sem pisos/apoios inventados. [Regressão focal](../../tools/test-fang-props.cjs), apenas objetos/retomada; evidências de enigmas e MQ02 reutilizadas.
