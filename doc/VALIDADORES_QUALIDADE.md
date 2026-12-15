# Manutenção de dois validadores desatualizados

Estado: **validadores recuperados para o estado atual**. Isto não aprova a suíte inteira nem substitui testes manuais.

Base: `origin/develop` em `f0c6f75`, branch `feature/qualidade-validadores`. Nenhuma outra branch remota altera estes arquivos.

## Antes

Os dois falhavam na base, no mesmo ponto já registrado nas entregas anteriores:

- `tools/validate-battle-motion.cjs`: falha na linha 3. Esperava os inimigos `['1','2','3']`, mas o projeto tem 18. Ver `evidencias/validadores-qualidade/validate-battle-motion-antes.txt`.
- `tools/validate-narrative.cjs`: só carrega `tools/validate-integration-r02.cjs`, o validador da integração M01-18 R02. Falhava na linha 3, em `data/Enemies.json`. Ver `evidencias/validadores-qualidade/validate-narrative-antes.txt`.

Como cada script para na primeira falha, rodei os dois com uma asserção que registra a falha e segue. Assim apareceram **todas** as divergências, não só a primeira.

## Causa

Os dois validadores misturam dois tipos de verificação:

1. **Contratos vigentes:** quadros, limites do atlas, apoios das armas, arma recolhida em conjuração e item, seções e imagens da narrativa, paginação, contatos do Gate, folhas de caminhada.
2. **Guardas de escopo da entrega:** "o arquivo X não mudou desde o commit Y". Foram escritas para provar que M01-10 (base `a61977b`/`8137dac`) e M01-18 (base `0a0106e`) não mexeram em outros sistemas.

Todas as falhas eram do tipo 2. Entregas integradas posteriores ampliaram os mesmos arquivos de forma legítima. Nenhuma falha veio de um contrato vigente quebrado, e **nenhum defeito funcional foi encontrado**.

| Validador | Expectativa antiga | Estado atual comprovado | Atualização |
| --- | --- | --- | --- |
| battle-motion | inimigos `1,2,3` | 18 inimigos em `data/Enemies.json`, todos com perfil | o elenco de perfis deve ser igual aos IDs de `Enemies.json` |
| battle-motion | perfil R02 da Bretã idêntico a `a61977b` | a única diferença é `weaponLayer`, acrescentado na M01-18 R02 com a regra documentada (atrás no leve 1 e no pesado 2) | confere a regra e compara o restante com `a61977b` |
| battle-motion | seis quadros em todo movimento | atores 6; inimigos 1–8 com 6, exceto o lobo em espera com 5 (LOBO_M02); 9–18 com 4 (ARANHA_M02, docs M03) | atores continuam exigindo 6; inimigos seguem uma tabela explícita por perfil |
| battle-motion | registro de plugins nas posições 0–13, 14–15, 16–17 e 18+ | `MV_WebStorageNamespace` foi inserido na posição 1 (`9fab698`), e plugins posteriores foram acrescentados ao final | exige `MV_WebStorageNamespace` na posição 1 e mantém a mesma ordem para o restante; o bloco de cinco plugins é conferido só nos índices 18–22 |
| battle-motion | `Arena_Battle.js`, `Arena_Abilities.js` e `Items.json` iguais a `8137dac` | alterados por `4b49e5d`, `0031ea0`, `bc71752`, `f198987`, `4b6194f`; os itens só ganharam registros novos | motor e regras intocados continuam presos a `8137dac`; os dois plugins são comparados com a base auditada `f0c6f75`; os itens que existiam em `8137dac` têm de continuar idênticos |
| narrativa | `Enemies`, `Troops` iguais a `0a0106e` | só registros novos acrescentados | os registros que existiam em `0a0106e` têm de continuar idênticos; o mesmo vale para `Items` |
| narrativa | `Arena_Persistence.js`, `Arena_Recovery.js`, `Arena_BattleUI.js` e `ArenaLoot.json` iguais a `0a0106e` | reescritos por 2, 5, 6 e 23 commits integrados (favoritos, refúgios, atalhos, loot) | comparados com a base auditada `f0c6f75`; os demais 11 arquivos continuam presos a `0a0106e` |
| narrativa | `js/plugins.js` idêntico e com 32 registros | 71 registros: os 32 antigos estão na mesma ordem e inalterados; só a descrição de `Arena_Narrative` acompanhou a v0.3.0 | os 32 registros antigos têm de aparecer na mesma ordem e idênticos, com uma exceção explícita para essa descrição; todos os 71 arquivos continuam com existência e sintaxe conferidas |
| narrativa | `ArenaBattleMotion.json` idêntico a `0a0106e`, sem a camada | todas as chaves antigas estão iguais; foram acrescentados inimigos 4–18 e a seção `weaponPoses` | toda chave antiga continua idêntica; a única seção nova permitida é `weaponPoses` |
| narrativa | nenhum arquivo em `img/sv_actors`, `img/enemies`, `img/faces` e `audio` | só arquivos novos (15 inimigos, 13 rostos) | nenhum arquivo existente pode ser modificado, apagado ou renomeado |
| narrativa | Map008 com 241 eventos | 281: os refúgios 241–280 (`ArenaRecovery`) | os eventos 236–240 continuam sendo os contatos do Gate, e só eles têm essa nota |
| narrativa | `MapInfos` idêntico | mapas novos acrescentados | toda entrada antiga continua idêntica (o nome do mapa 8 já era normalizado) |

As guardas presas a `f0c6f75` têm o mesmo papel das originais: qualquer mudança futura nesses arquivos faz o validador falhar. Para atualizar essa base, é preciso revisar o diff e registrar a nova base aqui. Nenhuma asserção foi removida ou ignorada.

## Depois

- `node tools/validate-battle-motion.cjs`: PASS, com 16 identidades e 18 inimigos. Ver `evidencias/validadores-qualidade/validate-battle-motion-depois.txt`.
- `node tools/validate-narrative.cjs`: PASS, com 126 casos de paginação e 32 registros canônicos preservados. Ver `evidencias/validadores-qualidade/validate-narrative-depois.txt`.

## Detecção confirmada

`node tools/check-validator-mutations.cjs` aplica 25 alterações inválidas, controladas e descartáveis, uma de cada vez. Em seguida restaura os bytes originais e confere com `git status` que nada ficou alterado. Os dois validadores passam na árvore limpa, e **todas as 25 alterações são detectadas pela asserção correspondente**. Resultado em `evidencias/validadores-qualidade/mutacoes.json`.

Exemplos:
- quadro removido de um ator;
- perfil de inimigo removido;
- contagem de quadros da aranha ou do lobo alterada;
- `rect` fora do atlas;
- apoio R02 movido;
- regra de `weaponLayer` quebrada;
- mão em conjuração;
- ordem de plugins trocada;
- item antigo, rato ou tropa alterados;
- motor alterado;
- seção narrativa removida ou imagem trocada;
- contato do Gate movido, com gatilho trocado ou duplicado;
- parâmetro de plugin canônico alterado ou plugin desativado;
- retrato aprovado modificado;
- entrada de `MapInfos` alterada.

## Limites

- Não alterei código ou dados do jogo. Só mudaram estes dois validadores, e acrescentei a verificação de mutações.
- Os demais testes do repositório não foram revisados. As falhas preexistentes de `test-inventory`, `test-abilities`, `test-local-groups` e `test-persistence`, registradas na entrega de favoritos, continuam fora desta manutenção.
- Isto não aprova a suíte inteira e não equivale a aprovação manual.
