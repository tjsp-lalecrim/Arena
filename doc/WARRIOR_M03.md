# M03 — Warrior da Fortress of Ice: combate e caminhada

01/12/2026. Base `main`4cb8b62 / develop944209e, feature **feature/m03-warrior-assets**. A conferência de branches locais/remotas, histórico e arquivos não encontrou uma entrega anterior de Warrior nem mestres parciais dessa criatura. O conjunto foi produzido nesta entrega, aproveitando os leitores, exportadores e a sala RAM existentes. **Avaliação visual adiada**, sem aprovação presumida. M02 continua aberto; MQ03 e a distribuição dos encontros não foram iniciadas.

## Identidade e fontes

`42110737.MIF`,96×80, contém dois níveis com `FORTI1.INF` e `FORTI2.INF`. Conferência somente leitura da instalação, com os decodificadores já utilizados. No MAP1, flat85 → `WARRIOR`, `*ITEM71` → classe16; flat86 → `KNIGHT`, `*ITEM72` → classe17. A tabela de nomes de ACD.EXE confirma as duas classes. Coordenadas abaixo são **MIF brutas, base zero**, X=índice%96 e Y=parte inteira(índice/96), não coordenadas adaptadas nem prova de acesso.

| Registro | Nível1 | Nível2 | Situação |
| --- | --- | --- | --- |
| Warrior / flat85 / ITEM71 |17 |8 |25registros; um exemplar visual preparado, nenhum encontro distribuído |
| Knight / flat86 / ITEM72 |17 |0 |Classe distinta. Família PLT compartilhada permite reuso visual após conferir a configuração de MQ03; não contar17novos sprites ou declarar a classe configurada |

Lista de posições, dimensões, hashes e associações: [fontes](arte/warrior-v01/sources.json). A wiki **Fortress of Ice/PDF1–2** descreve cavaleiros que roubaram a caravana, representados por “Warriors”; o arquivo distingue Warrior de Knight, portanto a descrição geral não substitui esse vínculo. **Monsters/PDF26** registra níveis/classes/raças e equipamento variável dos humanos. Não há um equipamento único garantido para todos os registros.

ACD.EXE conserva os modelos `0@XXXwlk.cfa`/`0@XXXatt.cfa` e a família `plt`. Foram inspecionados `01–05PLTWLK.CFA`, `01PLTATT.CFA`, `01PSWORD.CFA` e `01PSHLD.CFA`, com PAL.COL. Corpo prateado, elmo fechado, visor, articulações escuras e proporções vêm dessas imagens. Espada/escudo são uma seleção compatível do catálogo; acabamento gasto, detalhes de latão, escudo bordô contido, câmera lateral/superior e encenação de dano/derrota são **interpretações artísticas**. Não foi atribuída raça, rosto, uniforme regional ou heráldica. O exemplar não reutiliza a anatomia/identidade do orc.

Extrações originais e folhas de consulta permanecem em `tmp/warrior` ignorado, fora do pacote. Não houve observação nova no gameplay DOS nem levantamento integral de acessibilidade da Fortress.

## Arquivos e reconstrução

| Uso | Arquivo / contrato |
| --- | --- |
| Mestre de combate | `art/masters/warrior-v01/battle-source.png` |
| Mestre de caminhada | `art/masters/warrior-v01/walk-source.png` |
| Combate lateral | `img/enemies/Arena_Combat_warrior_v01.png`,768×640, células192×160, apoio152;4espera+4ataque+4dano+4derrota; altura neutra88px |
| Mapa ortogonal | `img/characters/$Arena_warrior_walk_v01.png`,192×320, células64×80, apoio78; sul/oeste/leste/norte com3passadas por direção, extensão máxima62px |

São poses desenhadas separadamente: pernas/joelhos/torso mudam durante o passo; não se simula movimento apenas deslocando uma pose. A espada acompanha a mão e o escudo mantém a identidade nos dois conjuntos. Alfa real, margem, densidade comum por mestre e quadros distintos são verificados na exportação. Sem regenerar recursos aprovados.

`python tools/export-warrior.py` empacota com `battle_components`; `node tools/build-warrior.cjs` reconstrói apenas o cadastro novo. O gerador pai `node tools/build-rihad-arrival.cjs` repõe o conjunto ao final. [Prompts exatos/referências](arte/warrior-v01/generation.json) · [âncoras/exportações/hashes](arte/warrior-v01/exports.json) · [batalha1:1](arte/warrior-v01/battle-scale.png) · [12poses](arte/warrior-v01/walk-scale.png) · [orientações/contraste](arte/warrior-v01/orientations-contrast.png). Os fundos claros da folha são valores de diagnóstico, não um mapa/atlas definitivo de M03.

## Exemplar técnico e limites

**Testes / Debug → Combate → M03 · Warrior (RAM)**, no jogo local canônico `http://127.0.0.1:8774/`. Reutiliza Map016 em memória e `Arena_Ghost`; nenhuma sala nova, evento de campanha, comando de título ou classe geral foi criado. API `ArenaWarrior.start/active`, dados `ArenaWarrior.json`, Enemy14/Troop15, encontro estável `technical.m03.warrior.01`. A descrição informa isolamento; slots normais bloqueados, Guardar/Carregar teste somente em RAM. Reiniciar pelo hub repete o exemplar, sem saves pessoais.

Parâmetros **provisórios somente RAM**, reaproveitados do patamar físico do orc existente para inspecionar ações: Vida40, Mana0, ATQ10, DEF5, MAT0, MDF3, AGI8, SOR5, acerto90%; ataque físico padrão. Não convertem diretamente o humano original que acompanha o nível do jogador. EXP0 e tabelas vazias pertencem ao laboratório; **`campaign:null`** exige configuração própria de MQ03, sem transferir esses zeros silenciosamente. Não há nova habilidade, escalonamento, raça, bônus de escudo, mecânica de grupo ou fórmula alterada.

## Verificações e avaliação

`node tools/test-warrior.cjs` usa Chrome em perfil novo: abertura real, seleção no hub,12quadros de caminhada nas4direções, patrulha/colisões, checkpoint RAM, contato único,16fases de combate, ações e Vigor com aplicação única, vitória/retorno, recibo técnico único e restauração da derrota. Derrota do jogador é conferida em fixture separada com1Vida. Confere ainda roteamento dos três exemplares anteriores, ocultação do hub no perfil jogador, preservação dos cadastros/mapas anteriores e reconstrução pelo gerador pai. Não repete campanha ou a matriz artística anterior.

[Resultados](evidencias/warrior-v01/resultado.json) · [deslocamento](evidencias/warrior-v01/deslocamento.png) · [combate](evidencias/warrior-v01/combate.png) · [vídeo normal](evidencias/warrior-v01/deslocamento-combate-normal.webm). O vídeo usa captura do canvas em velocidade normal; demonstração das direções, patrulha, aproximação por teclado e ações nativas. RNG fixado para observação, sem reduzir a Vida do inimigo ou acelerar a animação. Resultados técnicos não são aprovação visual/manual nem de balanceamento.

Para avaliação futura: abrir o acesso, observar as quatro direções, aproximar-se do exemplar e combater; depois Guardar/Carregar teste confirma sua ausência após vitória. Não é necessário testar novamente a campanha agora. **Próximo conjunto à época desta entrega: Wraith de Labyrinthian** (preparado posteriormente em [WRAITH_M03](WRAITH_M03.md); próximos conjuntos no inventário vigente), associado aos espíritos Mogrus/Kanen e respostas erradas no guia/PDF4–5; antes de produzir, confirmar o vínculo visual/flat e o recurso `wraith@.cfa`. Não substituir pelo Fantasma/Ghost. Arquitetura de Winterhold/Mages Guild e materiais da Fortress dependem do levantamento próprio, sem contagem inventada de atlas.

Objetos de Fang Lair50733da, Lobo da Neve33024af, Golem de Gelo2b67f74 e este Warrior aguardam prévia agrupada. **Pages não atualizado nesta entrega**, origem/namespace/saves e tagm01 preservados; releaseM02 continua pendente.
