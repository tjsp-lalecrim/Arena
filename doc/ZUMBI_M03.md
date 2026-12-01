# M03 — Zumbi de Labyrinthian: assets e exemplar RAM

01/12/2026. Base main `27a5011`, feature `feature/m03-zumbi-assets`. Um exemplar com combate e caminhada; **avaliação visual adiada para prévia agrupada**, sem aprovação presumida. M02 permanece aberto. MQ03, configuração definitiva e distribuição dos encontros continuam pendentes.

## Identidade e referências

Conferência somente leitura de `41418704.MIF` e `LABRNTH2.INF`: segundo nível de100×100, **flat36 → ZOMBIE.DFA → ITEM44 → índice12**, confirmado por ACD.EXE (`Zombie`, `zombie@.cfa`). Arquivos efetivos **ZOMBIE1–6.CFA**, com12/8/8/8/8/3quadros, decodificados com os leitores existentes e PAL.COL. DFA é o vínculo lógico do INF, não um arquivo novo a produzir.

Sete posições **MIF brutas, base zero**: **(73,31), (73,32), (96,32), (96,33), (54,88), (61,90), (61,91)**. X=índice%100; Y=parte inteira(índice/100). Não são posições adaptadas, encontros distribuídos ou comprovação de rota. [Recursos, dimensões, hashes e registros](arte/zombie-v01/sources.json).

**Monsters/PDF25–26**, imagem renderizada da página26 e vistas CFA confirmam o humanoide muito magro/cinzento, cabeça frouxa inclinada, pernas longas/canelas e pés descobertos, roupa ocre/castanha rasgada e mãos vazias. A comparação com **GHOUL1–6.CFA / ITEM41** e **Monsters/PDF5** distingue o ghoul verde/oliva, mais curvado e armado com clava. Reutilizados apenas sistemas, acabamento/escala e ferramentas; os assets aprovados do ghoul foram preservados, sem recoloração ou substituição.

Tecido/pregas, modelagem de pele, cabelo ralo, manchas secas contidas, projeção lateral/superior e encenação de dano/derrota são **interpretações dark fantasy** dos identificadores originais. Não há arma, olhos luminosos, roupa nova, variante ou efeito de doença implícito. Extrações/imagens originais permanecem em `tmp/zombie` ignorado, fora do pacote. Não houve nova observação de gameplay DOS ou levantamento de circulação de MQ03.

## Produção e reconstrução

| Uso | Arquivo / contrato |
| --- | --- |
| Mestre de combate | `art/masters/zombie-v01/battle-source.png` |
| Mestre de caminhada | `art/masters/zombie-v01/walk-source.png` |
| Combate lateral | `img/enemies/Arena_Combat_zombie_v01.png`,768×640; células192×160, apoio152; 4espera + 4ataque + 4dano + 4derrota; altura neutra96px |
| Mapa ortogonal | `img/characters/$Arena_zombie_walk_v01.png`,192×320; células64×80, apoio78; sul/oeste/leste/norte com3fases reais por direção, maior extensão66px |

Marcha rígida com transferência de apoio, flexão de joelhos/quadril/tornozelo e contrapeso dos braços; pé que arrasta é levantado e replantado, sem transladar uma pose estática. Ataque por alcance da mão, dano por recuo e derrota por colapso até corpo caído; sem converter em mordida, clava ou efeito novo. Escala comum por mestre, suporte estável, alfa real e margens. O exportador reaproveita o isolamento de componentes por célula do Wraith para descartar ruído desconectado, sem repintar, deformar ou gerar fases. Batalha desenhada à direita e espelhada uma vez pelo consumidor; direções de mapa independentes.

`python tools/export-zombie.py`, depois `node tools/build-zombie.cjs`; gerador pai `node tools/build-rihad-arrival.cjs` recompõe o cadastro ao final. [Prompts exatos, ferramenta e referências](arte/zombie-v01/generation.json) · [exportações/âncoras/hashes](arte/zombie-v01/exports.json) · [combate1:1](arte/zombie-v01/battle-scale.png) · [12poses de mapa](arte/zombie-v01/walk-scale.png) · [orientações/contraste](arte/zombie-v01/orientations-contrast.png). Fundos de pedra/sombra são diagnóstico de valores, não um mapa/atlas definitivo de Labyrinthian; contraste final deve ser revisto no contexto ao implementar MQ03.

## Características originais e configuração provisória

Fonte: Monsters/PDF25–26 e dados do executável. Vida70–90, dano5–30; STR70/INT30/WIL70/AGI75/END50/PER20/SPD40/LUC50; EXP=Vida×35+2.000 (4.450–5.150);25% de9–90ouro. A wiki descreve movimento lento e transmissão de doença. São dados originais, não conversão direta dos parâmetros MV.

O piloto **somente RAM** usa Vida80, dentro da faixa original, e o patamar físico já empregado no ghoul para ATQ11/DEF5/MDF5/SOR5; Mana0/MAT0, AGI8 e acerto90% provisórios. Cadência visual16 e patrulha com intervalo120 adaptam a leitura lenta, sem alterar velocidade global, fórmulas ou inimigos aprovados. Ataque físico padrão; **doença não implementada**. Antes da configuração MQ03, avaliar contágio, prevenção/tratamento e impacto no percurso; não atribuir resistência ou habilidade por associação.

EXP0 e loot vazio são técnicos. **`campaign:null`** exige configuração explícita de campanha; não transferir os zeros do laboratório. Os números/loots originais ficam documentados para avaliação futura, sem balanceamento definitivo nesta entrega.

## Acesso e verificação focal

`http://127.0.0.1:8774/` → **Testes / Debug → Combate → M03 · Zumbi (RAM)**. O consumidor `ArenaZombie.start/active`, com `ArenaZombie.json`, usa Map016 em memória, Enemy16/Troop17, ID `technical.m03.zombie.01`. Reutiliza Arena_Ghost e os núcleos de encontro/combate/persistência. Nenhum mapa, quest ou grupo de Labyrinthian criado. Slots normais bloqueados; Guardar/Carregar teste somente RAM; sair restaura a fixture anterior, sem tocar em saves pessoais/namespace.

`node tools/test-zombie.cjs`: abertura limpa no Chrome, três padrões nas quatro direções, patrulha/colisões, checkpoint de posição, contato único, quatro animações completas, ações/dano/custo únicos, vitória/retorno, recibo técnico único e restauração da derrota. Game over em fixture separada; roteamento dos cinco consumidores anteriores e perfil jogador sem hub. Dados/mapas/combate anteriores preservados, reconstrução pelo gerador pai estável. [Resultados](evidencias/zombie-v01/resultado.json), [mapa](evidencias/zombie-v01/deslocamento.png), [combate](evidencias/zombie-v01/combate.png), [vídeo normal](evidencias/zombie-v01/deslocamento-combate-normal.webm). Captura nativa do canvas, RNG controlado para observação, sem acelerar animações ou reduzir a Vida do inimigo.

Avaliação futura, sem exigir teste agora: observar as quatro direções, aproximar-se do exemplar e combater; Guardar/Carregar teste depois da vitória conserva sua ausência. Verificações técnicas não aprovam visual, balanceamento ou distribuição.

## Inventário e próxima preparação

[Inventário vigente M03](FANG_CELAS_M02_06A.md#preparação-de-assets-do-m03--01122026): **10/12espécies confirmadas de Labyrinthian com combate/deslocamento disponíveis**. Faltam **Troll (6registros, flat37/ITEM45)** e **Golem de Ferro (2registros, flat42/ITEM50)**. À época desta entrega, recomendado **Troll a seguir**; preparado posteriormente em [TROLL_M03](TROLL_M03.md). Próximas dependências no inventário vigente; regeneração de campanha continua pendente. Golem de Ferro vem depois, com identidade própria, não simples troca de cor do Golem de Gelo. Nenhum dos grupos está implementado por esta preparação, nem o censo de toda MQ03 está encerrado.

Aguardam prévia agrupada no Pages: objetos de Fang Lair **50733da**, Lobo da Neve **33024af**, Golem de Gelo **2b67f74**, Warrior **972d463**, Wraith **a4fdb26** e este Zumbi. Última fonte pública registrada permanece7798d590; esta tarefa não atualiza Pages/tag/release. Avaliação visual adiada; M02 e sua release continuam dependentes do fechamento e das pendências existentes.
