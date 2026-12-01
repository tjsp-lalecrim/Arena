# M03 — Wraith de Labyrinthian: assets e exemplar RAM

01/12/2026. Base main `0bdecc6`, feature `feature/m03-wraith-assets`. Um exemplar com combate e deslocamento; **avaliação visual adiada para prévia agrupada**, sem aprovação presumida. M02 continua aberto. Não implementa MQ03, Labyrinthian, enigmas ou distribuição de encontros.

## Identificação e comparação

Leitura da instalação original com os leitores existentes: `41418704.MIF`, dois níveis de 100×100, `LABRNTH1.INF`/`LABRNTH2.INF`. No segundo nível, flat **38 → WRAITH.DFA → ITEM46 → índice de criatura14**. ACD.EXE confirma **Wraith** e `wraith@.cfa`; os arquivos efetivos são **WRAITH1–6.CFA**. O nome DFA no INF é o vínculo lógico, não um arquivo que deva ser inventado. MAP1 `0x8026` aparece em **(10,9)** e **(84,90)**, coordenadas MIF brutas base zero: X=índice%100, Y=parte inteira(índice/100). Não são posições já convertidas ou distribuídas no projeto.

`LABRNTH2.INF` contém os textos de Mogrus/Kanen; o guia da quest/PDF4–5 confirma suas formas Wraith e hostilidade por resposta incorreta. A associação nominal de cada evento, condições, respostas e portas pertence à implementação de MQ03, não a duas variantes artísticas. [Recursos, hashes, dimensões e registros dos dois níveis](arte/wraith-v01/sources.json).

| Comparação | Evidência e aplicação |
| --- | --- |
| Fantasma / Ghost | ITEM43, índice11, `ghost@.cfa`; corpo cinza liso, cabeça sem cabelo e extremidade inferior afilada. Arte de campanha preservada |
| Wraith | ITEM46, índice14, `wraith@.cfa`; corpo/cabeça mais angulares, silhueta superior irregular, veste escura longa com cintura e extremidades rasgadas, forma clara junto à mão. Olhos vermelhos e aparência cinza-carvão conferidos na imagem renderizada da wiki |
| Reuso | Núcleos de combate/patrulha, enquadramento e perfil de animações, isolamento do alfa espectral e sala RAM. **Não** recolorir ou renomear o Fantasma como Wraith |

Os CFA brutos exibem cores de efeito quando decodificados apenas com PAL.COL; **não representam a paleta final da criatura**. Foram usados para silhueta/direções/fases; a imagem renderizada de **Monsters/PDF25** fundamenta cores. Não houve nova observação de gameplay DOS nem reprodução do renderizador espectral original. A forma clara angular da mão foi preservada como motivo visual interpretado de conjuração, sem identificá-la como arma/objeto independente. Pregas, textura espectral, modelagem dark fantasy, transição lateral/superior e encenação de dano/derrota são adaptações artísticas explícitas.

## Produção e exportação

| Uso | Arquivo / contrato |
| --- | --- |
| Mestre de combate | `art/masters/wraith-v01/battle-source.png` |
| Mestre de deslocamento | `art/masters/wraith-v01/walk-source.png` |
| Combate lateral | `img/enemies/Arena_Combat_wraith_v01.png`, 768×640; células192×160, apoio150; 4espera + 4ataque + 4dano + 4derrota; altura neutra104px |
| Mapa ortogonal | `img/characters/$Arena_wraith_float_v01.png`, 288×384; células96×96, apoio90; sul/oeste/leste/norte, 3fases por direção, maior extensão70px |

Movimento flutuante com braços/ombros articulados e caudas/pregas que mudam entre fases; sem pés marchando ou pose estática apenas transladada. A derrota se dissolve, sem cadáver. Alfa real, margens e densidade comum por mestre; corpo cinza legível e franjas contidas. O exportador reaproveita o isolamento espectral **por célula** usado no Fantasma: evita atribuir névoa desconectada ao quadro vizinho, sem pintar correções, trocar poses ou deformar vistas. Mestre de batalha voltado à direita; o consumidor espelha uma vez. Direções de mapa desenhadas separadamente.

`python tools/export-wraith.py`, seguido de `node tools/build-wraith.cjs`; o gerador pai `node tools/build-rihad-arrival.cjs` repõe o cadastro ao final. [Prompts exatos e referências](arte/wraith-v01/generation.json) · [exportações/âncoras/hashes](arte/wraith-v01/exports.json) · [combate1:1](arte/wraith-v01/battle-scale.png) · [12poses](arte/wraith-v01/walk-scale.png) · [orientações/contraste](arte/wraith-v01/orientations-contrast.png). Fundos de pedra/sombra da folha são diagnóstico, não um atlas ou mapa definitivo de Labyrinthian. INF declara pisos FLOORB/RFLOOR/R2FLOOR e paredes DWA02–DWS02; uso localizado e materiais finais aguardam levantamento próprio. Extrações/imagens originais permanecem em `tmp/wraith` ignorado, fora da distribuição.

## Características originais e piloto provisório

**Monsters/PDF24–25** e **Player Guide/PDF89 (página impressa81)**: espírito de mago morto, voo, conjuração e visão de invisíveis. A wiki descreve Fireball e possibilidade de dano da própria explosão. Vida80–110, dano10–35, STR50/INT50/WIL70/AGI85/END60/PER50/SPD70/LUC50; EXP=Vida×45+5.000 (8.600–9.950). Loot não determinado na fonte. Não inferir imunidades, dreno do Fantasma, arma obrigatória, ouro ou itens.

Exemplar **somente RAM** reutiliza o patamar físico provisório do Fantasma para observar animações/ações: Vida70, Mana0, ATQ12, DEF4, MAT0, MDF7, AGI14, SOR6, acerto90%, ação próxima padrão. Isso **não converte diretamente** os números originais nem configura o mago de campanha. Não há Fireball, dano em área/autodano, detecção, novo voo físico ou resistência. Colisões de piso/parede/região continuam vigentes apesar da flutuação visual.

EXP0 e loot vazio são exclusivos do laboratório; **`campaign:null`** exige configuração própria de MQ03, sem transferir zeros silenciosamente. Atributos, recursos, recompensa, conjuração e relevância de voo/detecção serão avaliados antes de distribuir os encontros. Não modifica fórmulas, inimigos anteriores, quests ou mapas.

## Acesso e verificações

No endereço local canônico `http://127.0.0.1:8774/`: **Testes / Debug → Combate → M03 · Wraith (RAM)**. Usa Map016 em memória, Enemy15/Troop16 e ID estável `technical.m03.wraith.01`. O plugin existente Arena_Ghost ganha o consumidor `ArenaWraith.start/active`, com dados `ArenaWraith.json`; não cria laboratório/mapa paralelo. Slots normais bloqueados, Guardar/Carregar teste em RAM; sair restaura a fixture anterior. Nenhum save pessoal ou namespace é alterado.

`node tools/test-wraith.cjs`: abertura limpa no Chrome; três padrões nas quatro direções; patrulha/colisões; checkpoint de posição; contato sem transição duplicada; quatro animações completas; ações/dano/custo únicos; vitória e retorno; recibo técnico único; derrota restaurada em RAM; game over em fixture separada. Confere roteamento dos quatro consumidores anteriores, perfil jogador sem hub, dados/mapas anteriores e reconstrução. [Resultados](evidencias/wraith-v01/resultado.json), [mapa](evidencias/wraith-v01/deslocamento.png), [combate](evidencias/wraith-v01/combate.png), [vídeo normal](evidencias/wraith-v01/deslocamento-combate-normal.webm). Captura nativa do canvas, RNG controlado para observação, sem acelerar animações nem reduzir a Vida do inimigo.

Roteiro futuro, sem exigir teste agora: observar as quatro direções no acesso RAM, aproximar-se e combater; após vitória, Guardar/Carregar teste conserva a derrota. Avaliação visual/manual e balanceamento não são inferidos das verificações técnicas.

## Inventário e publicação pendente

O [inventário vigente de M03](FANG_CELAS_M02_06A.md#preparação-de-assets-do-m03--01122026) agora distingue os registros das duas dungeons. Labyrinthian tem **12espécies confirmadas em MAP1**: após Wraith,9 possuem ambos os conjuntos e **3 permanecem ausentes: Zumbi (7registros), Troll (6) e Golem de Ferro (2)**. São registros originais, não encontros implementados ou comprovação de acesso; não incluem geração aleatória. Próximo conjunto à época desta entrega: Zumbi, preparado posteriormente em [ZUMBI_M03](ZUMBI_M03.md); próximas dependências no inventário vigente. Mantida uma espécie por entrega. O restante de M03, inclusive população e retaliação, não tem censo integral fechado.

Prévia agrupada ainda pendente: objetos de Fang Lair **50733da**, Lobo da Neve **33024af**, Golem de Gelo **2b67f74**, Warrior **972d463** e este Wraith. Última fonte de jogo registrada no Pages permanece **7798d590**. Esta entrega não publica Pages, tag ou release; M02 permanece aberto com suas correções e testes adiados.
