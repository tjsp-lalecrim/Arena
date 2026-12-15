# Arma e mãos: Alta-elfa / adaga, golpe leve (item 8 · REF09)

**Integração vigente para teste:** revisão conjunta das três entregas e limites de aprovação no [roteiro](ROTEIRO_AVALIACAO_QUALIDADE.md#favoritos-e-duas-amostras-de-adaga--integração-para-teste-15122026). Evidências individuais abaixo preservadas como histórico; avaliação do responsável permanece pendente.

Estado: **implementado para revisão**, uma única combinação.

## Defeito encontrado

REF09 pede corrigir a continuidade arma/pose começando por um caso defeituoso identificado. Fiz uma varredura técnica dos 480 apoios de mão das 16 identidades (`data/ArenaBattleMotion.json`), medindo a distância de cada apoio ao pixel opaco mais próximo do quadro. Depois conferi visualmente os casos suspeitos.

O mais visível foi `high_elf.female.base`, movimento `light` (usado por **Atacar** e **Corte leve — adaga**), quadros 2, 3 e 4. Os apoios reaproveitavam as coordenadas da Bretã (32,40 / 26,38 / 49,41), mas o punho da Alta-elfa fica em 42,44 / 38,41 / 58,44. A adaga aparecia solta, 8 a 12 px à frente da mão, no momento do golpe.

Outros apoios afastados da varredura, registrados sem correção (fora do recorte desta entrega): `high_elf.male` e `redguard.male` light 2–4, `wood_elf.male` light 4, `redguard.female` light 2, `dark_elf.female` light 3, além de quadros isolados de heavy/defeat de khajiit, wood elf e nord. Precisam de inspeção visual própria antes de qualquer ajuste.

## Correção

Novo registro opcional, no mesmo mecanismo do piloto aprovado da Bretã: `weaponPoses["high_elf.female.base"]["1"].light`, só para a arma 1 (Adaga).

- Quadros 2, 3 e 4: apoio no centro do punho, com os mesmos ângulos (−70°, −90°, −65°) e o mesmo plano (frente), mais `gripCover` recompondo os pixels do próprio punho por cima do cabo.
- Quadros 0, 1 e 5: cópia exata dos apoios e planos atuais.

Não muda arte, perfil da personagem, tempos, impacto, dano, custo, ações, código ou save. Removido o registro, o comportamento volta exatamente ao da base.

## Verificações

`node tools/test-high-elf-dagger-grip.cjs` (servidor próprio na porta 0):

- confirma que o único dado alterado em relação à base `5e340ca` é o novo registro;
- executa a batalha nativa duas vezes, antes (JSON da base servido por rota) e depois, com Alta-elfa, Adaga e rato de 500 HP. O aleatório fica fixo em 0,5 e a variância em 0 só no teste.
- **Atacar** e **Corte leve — adaga**: um uso e um efeito por comando, 22 de dano e Vigor 0/5, iguais antes e depois.
- A cobertura da pega aparece só nos quadros 2–4 dos dois comandos, e os quadros 0, 1 e 5 ficam idênticos.


## Evidências

`doc/evidencias/qualidade-arma-maos/`:

- `comparacao-atacar.png`: antes à esquerda e depois à direita, nos quadros 2, 3 e 4 do Atacar, ampliado 3×;
- `{antes,depois}-{atacar,corte-leve}-q0..q5.png`: o canvas inteiro de cada quadro;
- `resultado.json`.

## Para avaliar

Playtest → Combate técnico (piloto) com Alta-elfa e Adaga equipada. Use **Atacar** e **Habilidades → Corte leve — adaga**.

Não cobertos: Adaga rara (arma 3), espada e as outras identidades.

## Estado dos testes

| Situação | Teste | Resultado |
| --- | --- | --- |
| Executado e aprovado | `tools/test-high-elf-dagger-grip.cjs` | PASS, como descrito acima |
| Falha também na base | `tools/validate-battle-motion.cjs` | Falha na asserção da lista de inimigos esperada (`'1','2','3'` contra `'1'…'6'`). Reexecutado em 15/12/2026 numa worktree destacada em `5e340ca`, com o mesmo resultado; também falha nesta branch. Não foi corrigido por estar fora do escopo. |
| Não executado | `tools/test-weapon-grip-focused.cjs`, teste do piloto da adaga da Bretã e demais testes de combate | Não cobertos por esta entrega. |

A suíte de combate **não** está aprovada como um todo: há uma falha preexistente e há cobertura pendente.

## Integração

O único arquivo de dados alterado é `data/ArenaBattleMotion.json`, compartilhado com o trabalho de combate do Codex. A mudança é só uma chave nova: `weaponPoses["high_elf.female.base"]["1"].light`.

**Cuidado com o item 9** (`feature/qualidade-estocada-adaga`, estocada pesada). Ele também altera `data/ArenaBattleMotion.json`, mas em outro ponto: `weaponPoses["breton.female.base"]["1"].heavy`. Além disso, depende do campo opcional `rect` de `js/plugins/Arena_BattleMotion.js` v0.4.2. A integração precisa **manter as duas mudanças**.

Conferido em 15/12/2026 com `git merge-tree` entre `15a597d` e `4675098`: a fusão textual é limpa. O JSON resultante é válido e contém as duas chaves, e o pesado da Bretã mantém o `rect`. Isso não substitui reexecutar os dois testes focais, `test-high-elf-dagger-grip.cjs` e `test-dagger-thrust-sample.cjs`, sobre o resultado integrado. Esses testes **não** foram executados juntos.

Se houver conflito com o trabalho do Codex, reaplique cada bloco separadamente, sem escolher um lado inteiro do arquivo.
