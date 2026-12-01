# M03 — Troll de Labyrinthian: assets e exemplar RAM

01/12/2026. Base main `ca98fca`, feature `feature/m03-troll-assets`. Um exemplar com combate e caminhada; **avaliação visual adiada para prévia agrupada**, sem aprovação presumida. M02 permanece aberto. MQ03, distribuição e configuração definitiva dos encontros não foram iniciadas.

## Identidade e seis registros

Conferência somente leitura de `41418704.MIF`/`LABRNTH2.INF`: segundo nível100×100, **flat37 → TROLL.DFA → ITEM45 → índice13**. ACD.EXE confirma `Troll` e `troll@.cfa`; arquivos efetivos **TROLL1–6.CFA**, com12/8/8/8/8/3quadros. O nome DFA é o vínculo lógico do INF, não um arquivo novo a inventar. Leitores MIF/INF/CFA e PAL.COL já existentes reutilizados.

Seis posições **MIF brutas, base zero**: **(20,3), (61,11), (61,12), (40,60), (42,86), (42,93)**. X=índice%100 e Y=parte inteira(índice/100). Não são posições convertidas, encontros distribuídos ou comprovação de acesso. [Recursos, hashes, dimensões e registros](arte/troll-v01/sources.json).

**Monsters/PDF21–22**, imagem renderizada da página22 e ângulos CFA sustentam pele verde/oliva, corpo largo curvado, cabeça baixa, ventre saliente, braços longos/fortes e pernas dobradas, pelagem ruiva sobre cabeça/ombros/costas, detalhes claros de ombro/canela, faixas castanhas de punho/cintura e **maça com espinhos**. A interpretação preserva esses elementos em vez de importar o Troll de Skyrim ou uma criatura genérica. Nenhuma representação posterior da franquia foi necessária.

Modelagem de pele/pelagem, dedos/rosto, textura, materiais finos das faixas/proteções cinzentas, iluminação e projeção lateral/superior são **adaptações artísticas**. Não se afirma metal específico, tribo ou filiação da armadura por cor. O Minotauro foi referência apenas de acabamento/câmera/organização; seus assets e anatomia foram preservados. Sem chifres, arma nova ou habilidade inferida pela arte. Extrações/imagens originais permanecem em `tmp/troll` ignorado, fora do pacote. Não houve nova observação de gameplay DOS.

## Produção e reconstrução

| Uso | Arquivo / contrato |
| --- | --- |
| Mestre de combate | `art/masters/troll-v01/battle-source.png` |
| Mestre de caminhada | `art/masters/troll-v01/walk-source.png` |
| Combate lateral | `img/enemies/Arena_Combat_troll_v01.png`,1024×704; células256×176, apoio168; 4espera + 4ataque + 4dano + 4derrota; altura neutra100px |
| Mapa ortogonal | `img/characters/$Arena_troll_walk_v01.png`,288×384; células96×96, apoio94; sul/oeste/leste/norte com3passadas por direção, maior extensão76px |

Combate com transferência de peso, articulação de ombro/cotovelo/punho e arco real da maça, mão e cabo conectados; célula ampliada **apenas no perfil novo** para conter a extensão superior/frontal. Dano por recuo e derrota por colapso até corpo subjugado/caído, sem impor uma morte canônica por efeito visual. Marcha pesada com pernas/tornozelos articulados, pé plantado e contrapeso de braços/pelagem; não simula passo transladando uma pose estática. Escala comum por mestre, âncoras/apoio estáveis, alfa real, margens e quadros distintos.

`python tools/export-troll.py`, depois `node tools/build-troll.cjs`; gerador pai `node tools/build-rihad-arrival.cjs` recompõe o cadastro ao final. Exportação usa o isolamento por célula existente para retirar ruído alfa desconectado, sem repintar ou gerar fases; batalha desenhada à direita e espelhada uma vez pelo consumidor, direções de mapa independentes. [Prompts exatos/referências/ferramenta](arte/troll-v01/generation.json) · [exportações/âncoras/hashes](arte/troll-v01/exports.json) · [combate1:1](arte/troll-v01/battle-scale.png) · [12poses de mapa](arte/troll-v01/walk-scale.png) · [orientações/contraste](arte/troll-v01/orientations-contrast.png). Fundos de pedra/sombra são diagnóstico, não um atlas/mapa definitivo de Labyrinthian; reavaliar no contexto funcional de MQ03.

## Características originais e regeneração

Monsters/PDF21–22 e executável: Vida75–100, dano10–30; STR80/INT40/WIL60/AGI80/END90/PER30/SPD50/LUC50; EXP=Vida×35+2.500 (5.125–6.000), com a distinção de morte abaixo. Loot desconhecido na fonte; não inventar ouro/itens.

A wiki descreve **subjugação por armas seguida de regeneração**, enquanto ataques mágicos podem matar de fato. Sair deixando apenas o Troll subjugado não concede EXP; paralisia pode adiar sua volta. Também relata uma exploração com descanso de zero horas/remoção de cadáveres, **não adotada** pelo projeto. Não foi medido nem inventado um percentual, intervalo ou limiar de regeneração. Não presumir que toda arma encantada equivale à condição de ataque mágico sem conferir a mecânica.

**Para configurar MQ03:** avaliar separadamente recuperação em combate, subjugado versus morto, acesso viável a magia/contramedidas para os personagens, persistência e recibos/EXP. Os contratos atuais de derrota persistente não devem virar respawn temporizado nem morte final canônica por associação. Esta decisão fica vinculada à implementação funcional, sem impedir a preparação visual.

Exemplar **somente RAM**: Vida90 dentro da faixa original, ATQ12/DEF5/MDF5/AGI9/SOR5 reaproveitados do patamar físico do Minotauro, Mana0/MAT0 e acerto90%, ação física padrão. Não converte diretamente os atributos originais nem implementa regeneração, paralisia, exigência mágica ou nova resistência. Cadência visual14 e intervalo de patrulha120 são provisórios; fórmulas, outros inimigos e velocidade global preservados. Vitória técnica usa remoção/recibo único existentes; **não valida a regra final de morte do Troll na campanha**.

EXP0/loot vazio exclusivos do laboratório e **`campaign:null`**: configuração de campanha e recompensas terão cadastro próprio, sem transferir esses zeros silenciosamente.

## Acesso e verificação focal

`http://127.0.0.1:8774/` → **Testes / Debug → Combate → M03 · Troll (RAM)**. `ArenaTroll.start/active`, `ArenaTroll.json`, Enemy17/Troop18, ID estável `technical.m03.troll.01`, Map016 copiado em memória. Reutiliza Arena_Ghost e os núcleos de encontro/combate/persistência; nenhum mapa, quest, grupo ou comando de título novo. Slots normais bloqueados, Guardar/Carregar teste somente RAM; sair restaura a fixture anterior, sem alterar namespace/saves pessoais.

`node tools/test-troll.cjs`: abertura limpa no Chrome, três padrões nas quatro direções, patrulha/colisões, checkpoint de posição, contato sem transição duplicada, quatro animações completas, ações/dano/custo únicos, vitória/retorno visível ao mapa, recibo técnico único e restauração da derrota. Game over em fixture separada; roteamento dos seis consumidores anteriores, perfil jogador sem hub, dados/mapas anteriores preservados e reconstrução estável. [Resultados](evidencias/troll-v01/resultado.json), [mapa](evidencias/troll-v01/deslocamento.png), [combate](evidencias/troll-v01/combate.png), [vídeo normal](evidencias/troll-v01/deslocamento-combate-normal.webm). Captura nativa do canvas, RNG controlado para observação, sem acelerar animações ou reduzir Vida do inimigo.

Avaliação futura, sem exigir teste agora: observar as quatro direções, aproximar-se e combater; Guardar/Carregar teste após vitória conserva a derrota técnica. Verificações não equivalem a aprovação artística, de balanceamento ou de regeneração.

## Inventário e publicação pendente

[Inventário M03](FANG_CELAS_M02_06A.md#preparação-de-assets-do-m03--01122026): **11/12espécies confirmadas em MAP1 de Labyrinthian com combate/deslocamento disponíveis**. **Golem de Ferro permanece a única sem ambos os conjuntos**, dois registros, flat42/ITEM50; conferidos os cadastros e os diretórios de assets, sem conjunto existente de Iron Golem. Não equivale a censo completo de toda MQ03, população ou retaliações; distribuição dos grupos ainda pendente. Próxima preparação à época: Golem de Ferro, preparado posteriormente em [GOLEM_DE_FERRO_M03](GOLEM_DE_FERRO_M03.md). Cobertura consolidada e pendências no inventário vigente; não foi recoloração do Golem de Gelo.

Aguardam prévia agrupada no Pages: objetos de Fang Lair **50733da**, Lobo da Neve **33024af**, Golem de Gelo **2b67f74**, Warrior **972d463**, Wraith **a4fdb26**, Zumbi **ca19a31** e este Troll. Última fonte pública registrada permanece7798d590. Esta tarefa não publica Pages/tag/release. **Avaliação visual adiada; M02 aberto e release dependente do fechamento.**
