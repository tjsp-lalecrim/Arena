# Estocada pesada da adaga: amostra com identidade de perfuração (item 9 · REF09)

**Integração vigente para teste:** revisão conjunta das três entregas e limites de aprovação no [roteiro](ROTEIRO_AVALIACAO_QUALIDADE.md#favoritos-e-duas-amostras-de-adaga--integração-para-teste-15122026). Evidências individuais abaixo preservadas como histórico; avaliação do responsável permanece pendente.

Estado: **amostra implementada para avaliação**. Cobre uma combinação: Bretã feminina, Adaga (arma 1) e golpe pesado (habilidade 6).

## Problema

Ressalva registrada em REF09 ([REFINAMENTOS_POS_INTEGRACAO_M01.md](REFINAMENTOS_POS_INTEGRACAO_M01.md)): o pesado da adaga reproduzia o golpe da espada. Era uma preparação acima da cabeça seguida de um corte descendente na diagonal, e não uma estocada. O nome "Estocada pesada" ficou pendente até haver um movimento final. Pedido: uma única amostra integrada da Bretã/adaga, conferindo apoio, trajetória de perfuração, retorno, leitura e nome.

## Amostra

Sem arte nova. A sequência usa quadros já aprovados do mesmo atlas da Bretã:

| Quadro | Antes (igual à espada) | Amostra |
| --- | --- | --- |
| 0 | guarda (pesado 0) | igual |
| 1 | braço erguido acima da cabeça | recolhe a adaga junto ao peito, ponta para a frente (quadro 1 do golpe leve, −80°) |
| 2 | preparação acima da cabeça | braço estendido, lâmina na horizontal (quadro 2 do leve, −88°) |
| 3 (impacto) | corte baixo na diagonal, ponta para baixo | mesmo avanço agachado do pesado, mas com a ponta para a frente (−100°): perfuração baixa |
| 4 | lâmina girada para trás | recolhe com a ponta ainda para a frente (quadro 4 do leve, −75°) |
| 5 | guarda | igual |

A leitura passa a ser preparar, estender, avançar e perfurar, depois recolher, diferente do golpe leve: há um avanço agachado no impacto e o ritmo é mais lento. Durações (5/8/7/5/7/8, 40 ticks no total), impacto no quadro 3, dano 34, custo de 12 de Vigor e a ação continuam iguais.

## Nome

Mantido **"Estocada pesada — adaga"**. Com o novo movimento, ele passa a descrever corretamente uma perfuração com ponta. "Punhalada" seria uma alternativa mais específica de adaga, mas não foi aplicada: renomear muda o texto de habilidade já aprovado e fica para decisão do responsável.

## Mudanças

- `data/ArenaBattleMotion.json`: só `weaponPoses["breton.female.base"]["1"].heavy` (seis registros). Espada e demais identidades ficam intactas.
- `js/plugins/Arena_BattleMotion.js` v0.4.2: um registro de `weaponPoses` pode trazer `rect` opcional, que é outro quadro do mesmo atlas para o corpo. Duração e impacto continuam sendo os do movimento. Sem `rect`, o comportamento é idêntico ao anterior. Nenhuma outra entrada usa o campo.

## Verificações

`node tools/test-dagger-thrust-sample.cjs` (servidor próprio na porta 0): batalha nativa antes (JSON e plugin da base `5e340ca` servidos por rota) e depois.

- Adaga e Estocada pesada: um uso e um efeito, 34 de dano e 12 de Vigor, 40 ticks e impacto no quadro 3 nas duas versões. Os seis quadros exibidos são os da tabela.
- Espada curta e Estocada pesada (habilidade 8): quadros, apoios, dano e Vigor idênticos antes e depois.
- O único dado alterado é o pesado da Bretã com adaga.

### Estado dos testes

| Situação | Teste | Resultado |
| --- | --- | --- |
| Executado e aprovado | `tools/test-dagger-thrust-sample.cjs` | PASS, como descrito acima |
| Falha também na base | `tools/validate-battle-motion.cjs` | Falha na asserção da lista de inimigos esperada. Reexecutado em 15/12/2026 nesta branch e numa worktree destacada em `5e340ca`, com a mesma falha. Não foi corrigido por estar fora do escopo. |
| Não executado | `tools/test-weapon-grip-focused.cjs` | Cobre a espada. A espada inalterada foi conferida pelo teste acima, mas este teste não rodou. |
| Não executado | teste do piloto da adaga da Bretã | Grava as evidências da adaga aprovada e passaria a refletir a amostra. Pendente até a decisão sobre a amostra. |

A suíte de combate **não** está aprovada como um todo: há uma falha preexistente e há cobertura pendente.

## Evidências

`doc/evidencias/qualidade-estocada-adaga/`:

- `comparacao-estocada.png`: antes em cima e amostra embaixo, quadros 0 a 5, ampliado 2×;
- `{antes,depois}-adaga-q0..q5.png`;
- `resultado.json`.

## Para avaliar

Playtest → Combate técnico (piloto) → Teste da arma: Bretã / adaga → Combater → Habilidades → Estocada pesada — adaga.

Se aprovada, a extensão a outras identidades exige inspeção própria por identidade.

## Integração

**Cuidado com o item 8** (`feature/qualidade-arma-maos`, arma e mãos da Alta-elfa). Ele também altera `data/ArenaBattleMotion.json`, mas em outro ponto: `weaponPoses["high_elf.female.base"]["1"].light`. Esta entrega altera `weaponPoses["breton.female.base"]["1"].heavy` e o plugin `js/plugins/Arena_BattleMotion.js` (v0.4.2, campo `rect`). A integração precisa **manter as duas mudanças**; sem o plugin v0.4.2, os registros com `rect` desta amostra perdem o quadro de corpo próprio.

Conferido em 15/12/2026 com `git merge-tree` entre `15a597d` (item 8) e `4675098` (este item): a fusão textual é limpa. O JSON resultante é válido, contém as duas chaves e mantém o `rect`. Os dois testes focais **não** foram executados juntos sobre o resultado integrado; isso fica pendente para a integração.

O plugin `Arena_BattleMotion.js` também é compartilhado com o trabalho de combate do Codex. Se houver conflito, preserve a leitura opcional de `rect` e reaplique os blocos de dados separadamente.

