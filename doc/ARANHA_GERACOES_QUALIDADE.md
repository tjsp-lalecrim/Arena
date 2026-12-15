# Aranha: comparação das duas gerações de batalha (item 7)

Estado: **comparação entregue, decisão do responsável pendente**. A arte ativa `img/enemies/Arena_Combat_spider_v01.png` não foi trocada nem regenerada.

Pendência de origem: [ARANHA_M02.md](ARANHA_M02.md) e [comparacao-futura.json](arte/spider-v01/comparacao-futura.json). O responsável aprovou combate e patrulha, mas considerou a primeira geração de batalha visualmente melhor, e o aceite futuro pede comparar a primeira composição lateral com a ativa de oito pernas quanto à continuidade, animação, alfa e escala nativa.

## Método

- A primeira geração (`sheet-v01`) foi exportada com as mesmas regras de `tools/export-stonekeep-spider.py`: recorte das 16 figuras, alfa ≤16 zerado, escala igual a 144 dividido pela largura da figura de espera 0, eixo do corpo em x 112, chão em 152 e células de 224×160. O porte para canvas está em `tools/build-spider-generation-comparison.cjs`.
- Para provar a fidelidade do porte, a geração ativa (`sheet-v04-alpha`) foi reexportada pela mesma ferramenta. Os 16 recortes de origem e posições coincidem com `doc/arte/spider-v01/exports.json`.
- A batalha real (`ArenaSpider.startLab`, inimigo 9, mesma posição 650,388 e mesmos retângulos de quadro) foi capturada duas vezes. Na segunda, a folha da primeira geração substitui a ativa só no navegador. Foram capturados o quadro de espera e o quadro de impacto do ataque.

Arquivo de comparação, não usado pelo jogo: `art/candidates/aranha-geracoes/Arena_Combat_spider_first_v01.png` (896×640, mesmo perfil de animação).

## Observações na mesma escala

| Aspecto | Ativa (V04-alpha) | Primeira (V01) |
| --- | --- | --- |
| Vista | três quartos, de cima | perfil lateral |
| Espera, caixa visível | cerca de 144×100 px | cerca de 144×56 px |
| Massa e leitura no piso | corpo e abdômen volumosos; destaca-se do piso Stonekeep | silhueta baixa e pernas finas; com a mesma largura, ocupa cerca da metade da altura e se confunde mais com o piso |
| Pernas | oito pernas rastreáveis (motivo das revisões V02 e V03) | ressalva técnica registrada: só seis pernas rastreáveis em algumas poses laterais |
| Continuidade com a patrulha | coerente com `$Arena_spider_walk_v01`, também vista de cima | perfil diferente da patrulha |
| Acabamento | textura mais nítida, abdômen manchado | pintura mais suave; é a composição que o responsável preferiu |
| Animação | 4 desenhos por ação, impacto no 3º | 4 desenhos por ação, compatível com o mesmo perfil |

Não proponho troca nem uma nova variação. A escolha é visual e cabe ao responsável. Se preferir a primeira geração, a aplicação seria reexportar `sheet-v01` pelo exportador oficial. Isso exige decidir antes sobre a ressalva das seis pernas, porque a preferência visual registrada não aprova esse defeito.

## Evidências

`doc/evidencias/aranha-geracoes/`:

- `detalhe-batalha.png`: ativa à esquerda e primeira à direita, em espera (em cima) e no impacto do ataque (embaixo), ampliado 2×;
- `batalha-{ativa,primeira}.png`, `ataque-{ativa,primeira}.png`: canvas inteiro;
- `atlas-ativa-e-primeira.png`: as duas folhas lado a lado;
- `resultado.json`.

Metadados e hashes: `doc/arte/aranha-geracoes.json`. Captura: `tools/capture-spider-generation-comparison.cjs`.
