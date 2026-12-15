# Retratos raciais: inventário e amostra de padronização (item 4)

Estado: **amostra única aguardando avaliação; padronização não concluída**. Nada ativo foi alterado: `data/ArenaCharacterVisuals.json` e `img/faces/*` estão iguais à base `5e340ca`.

## Correção de cadência (revisão das entregas)

A orientação era começar com **uma** amostra. Esta entrega gerou **16 candidatos por processamento automático** (a mesma máscara aplicada a todos os retratos) antes de qualquer avaliação. O desvio fica registrado aqui. Para corrigir:

- Os 16 arquivos em `art/candidates/retratos-padronizacao-v01/` permanecem como **candidatos não aprovados**. Não foram apagados nem aplicados, e o jogo não os carrega.
- A primeira avaliação usa **um único retrato representativo: nórdico masculino**. É o caso mais comum do inventário: corte reto embaixo, borda esquerda cortada, sem crista nem orelhas que mascarem o efeito, e com cabelo, roupa e fundo bem legíveis.
- Comparação para avaliação: `doc/evidencias/retratos-padronizacao-v01/primeira-avaliacao-nord-m.png`. Ela mostra o retrato ativo e o candidato em 1:1 e 2× e, abaixo, a tela de criação de personagem antes e depois, com o candidato trocado só no navegador. Ferramenta: `tools/build-portrait-first-review.cjs`. Ela só monta a prancha e não gera novo candidato.
- Os retratos ativos não foram substituídos. Nenhuma variante nova foi criada e o tratamento não foi estendido. As pranchas de 16 (`comparacao-16.png`, `detalhe-2x.png`) ficam como material de referência, **não** como proposta de aplicação em lote.
- A padronização **não está concluída**. Só depois do retorno sobre o nórdico M cabe decidir se o tratamento, ajustado ou não, deve ser avaliado em outro retrato.

## Inventário (célula 0, 144×144, dos 16 retratos ativos)

Todos olham para a direita em três quartos, com a linha dos olhos já normalizada pela revisão r02/r03 (`eyeTarget` y 52; x 88 em argoniano/khajiit, 92 nos demais). A escala também já é uniforme por grupo (`scaleUniform`). Por isso a amostra **não mexe em direção, escala nem posição**.

A inconsistência concreta encontrada é o acabamento das bordas:

| Retrato | Caixa alfa (x0,y0,x1,y1) | Borda inferior | Borda esquerda | Margem do topo |
| --- | --- | --- | --- | --- |
| argonian M (`pose_r03`) | 0,15,143,143 | corte reto | cortada | 15 |
| argonian F (`pose_r03`) | 0,16,143,143 | corte reto | cortada | 16 |
| breton M | 2,9,135,143 | corte reto | margem | 9 |
| breton F | 3,9,135,143 | corte reto | margem | 9 |
| dark_elf M | 10,6,137,136 | **oval** | margem | 6 |
| dark_elf F | 6,7,132,143 | corte reto | margem | 7 |
| high_elf M | 6,9,134,143 | corte reto | margem | 9 |
| high_elf F | 6,9,130,143 | corte reto | margem | 9 |
| khajiit M (`pose_r03`) | 8,7,136,143 | corte reto | margem | 7 |
| khajiit F (`pose_r03`) | 7,5,136,143 | corte reto | margem | 5 |
| nord M | 0,10,140,143 | corte reto | cortada | 10 |
| nord F | 0,13,133,143 | corte reto | cortada | 13 |
| redguard M | 0,15,136,143 | corte reto | margem | 15 |
| redguard F | 5,7,133,142 | parcial | margem | 7 |
| wood_elf M | 11,5,128,137 | **oval** | margem | 5 |
| wood_elf F | 1,10,136,143 | corte reto | margem | 10 |

Leitura: dois retratos terminam num busto oval e catorze são cortados reto na borda da célula, quatro deles também na borda esquerda. Na criação de personagem, ao trocar de raça, o retrato alterna entre "medalhão" e "recorte quadrado". A margem do topo varia de 5 a 16 px por causa de cristas, orelhas e penteados; isso é da silhueta e não foi tratado.

## Amostra única

Uma máscara oval comum aplicada apenas à metade inferior (abaixo de y 62), com centro (72,62), raios 72×78 e transição de 3 px. Resultado: todos os retratos terminam no mesmo busto oval em y 139–140, sem tocar as bordas da célula. A metade superior não é mascarada, então cristas, orelhas e focinhos nunca são cortados. Só o canal alfa muda; cor, escala, posição e direção ficam idênticas.

- Candidatas: `art/candidates/retratos-padronizacao-v01/*.png` (mesmo formato 576×288 das folhas ativas; só a célula 0 muda). Não são carregadas pelo jogo.
- Metadados e hashes: `doc/arte/retratos-padronizacao-v01.json`.
- Ferramentas: `tools/build-portrait-standardization-sample.cjs` (gera candidatas, pranchas e inventário) e `tools/capture-portrait-standardization-sample.cjs` (criação de personagem antes/depois com troca só no navegador).

## Evidências

`doc/evidencias/retratos-padronizacao-v01/`:

- `comparacao-16.png`: os 16 retratos, ativo em cima e amostra embaixo.
- `detalhe-2x.png`: elfo negro M, nórdico M, argoniano M e khajiit F ampliados.
- `criacao-<raça>-<gênero>-antes|depois(-retrato).png`: tela de criação a 1100×850 para elfo negro M (já oval), nórdico M e argoniana F.

## Se a amostra for aprovada

Não há aplicação em lote prevista. O próximo passo seria avaliar o tratamento em outro retrato, um de cada vez, antes de qualquer cópia sobre `img/faces/`. Não há mudança de dados, save, regras ou interface. O retrato aparece também no menu e no status; nessas telas vale uma conferência visual antes da aplicação.

## Pendente

Avaliação visual do responsável sobre a amostra única (nórdico M). Variações (outro raio, vinheta mais suave, tratamento do topo) só com retorno sobre essa amostra.
