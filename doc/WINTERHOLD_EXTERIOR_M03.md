# Winterhold — exterior básico M03 V01

01/12/2026. Base main `73e5973d0ad7c630d5133ddaaef62d03bbdd76ac`; feature `feature/m03-winterhold-exterior`. Materiais e amostra RAM verificados, **avaliação visual adiada**. MQ03 não ativada, M02 aberto e pendências9678e18 preservadas. Sem Pages, tag ou release nesta entrega.

## Evidência e adaptação

Reutilizados os leitores MIF/INF/BSA, desempacotamento estático de ACD.EXE e reconstrução urbana de Rihad. A reprodução de Rihad mantém o SHA anterior de MAP1 (`5d224c5e…b1bac`) antes de aplicar o algoritmo a Winterhold. Consulta somente de leitura, **sem nova observação no DOS**. [Fontes, hashes, blocos e contagens](arte/winterhold-exterior-v01/sources.json), [recorte anotado](arte/winterhold-exterior-v01/source-clip.png), [snapshot de geração](mapas/WINTERHOLD_AMOSTRA_M03.json). Extrações de imagens originais ficam em `tmp/winterhold-exterior`, ignorado e fora do pacote.

CITYDATA.65 identifica Skyrim/província2, cidade2, ID66, coordenadas provinciais `(244,17)`, seed15990801. Lista costeira/tabelas de ACD.EXE resolvem **CITYW1.MIF128×128**, início `(3,3)`,32quarteirões20×20. O ponto global `(182,26)` cai no mar; busca de terreno seguro chega a `(182,36)`, valor250/montanha: **MCN.INF normal / MCS.INF com neve**. Conferidos também os algoritmos primários [ArenaCityUtils](https://github.com/afritz1/OpenTESArena/blob/main/OpenTESArena/src/World/ArenaCityUtils.cpp) e [WorldMapTerrain](https://github.com/afritz1/OpenTESArena/blob/main/OpenTESArena/src/Assets/BinaryAssetLibrary.cpp). Não é Rihad renomeada nem a cidade arruinada posterior de Skyrim.

**Mages Guild:** bloco MGBD2A.MIF, offset `(43,3)`, entrada **MIF(53,11)→view(74,11)**, MENU2/DMU.IMG. TMU.IMG em MIF(53,10) é TRANSWALKTHRU com olho/ornamento: emblema suspenso, sem collider. **MGATE.IMG é MENU13/palácio**, não a Guilda. A wiki local `Arena_Labyrinthian…pdf`, p.2–3, confirma Thelen Kaarn e o pedido da tabuleta; não estabelece sua aparência nem a variante do interior urbano. `Arena_Weather…pdf` complementa o clima, sem comprovar neve permanente. Arena basta como evidência destes materiais; não se importaram arquitetura arruinada, costumes ou objetos de Skyrim por associação.

| Recurso original confirmado | Produção/reuso e limite |
| --- | --- |
| NROAD / NSIDWALK / NGRASS | Rua de pedra cinza, passeio de lajes e terreno verde novos. FLOR0/1/2:8625/3186/2467 células, incluindo sob volumes |
| SROAD / SSIDWALK / SGRASS | Variante nevada confirmada pelo MCS. Passeio novo, neve fina reutilizada do mestre Fortress e composição para rua. **Reuso artístico**, sem igualdade binária dos recursos, neve permanente ou mecânica de gelo |
| MBS1 / MBS2 | Reboco claro, madeira castanha e embasamento escuro: duas composições de fachada, sem janelas/piso incorporados |
| MBS3 | Alvenaria escura de fiadas longas própria, distinta da Guilda |
| MMUGUILD / DMU / TMU | Tijolos azul-esverdeados, folha ocre, janela dourada, postigos e emblema independentes. Azul não foi inferido como gelo |
| CITYWALL / DLGT / DRGT | Portão pareado novo em prancha; parede por reuso artístico de CASK, **provisória**, não equivalência exata a CITYWALL |
| MAP2 | Textura=`(valor&127)−1`, não byte alto. Famílias superiores condensadas em cobertura ortogonal escurecida; **telhado inclinado de telhas/palha não confirmado** |
| FLOR13 / SEAWALL |2106células de água/cais incluindo sob volumes; código especial WETCHASM, não índice13/MTAVERN. Ausente do recorte; costa/cais ainda sem amostra |

Comparação delimitada com DCN/FORTI: três LAUNDRY, SEAWALL e TEQ/TMU/TTAV/TTEP possuem equivalentes binários em DCN. Referência igual não implica PNG pronto. Os pisos urbanos de neve não são iguais aos quadros de Fortress; a compatibilidade reutilizada é artística.

## Arquivos e reconstrução

ImageGen integrado: **dois mestres**,8amostras de material e8peças independentes; [prompts integrais/referências/adaptações](arte/winterhold-exterior-v01/generation.json). `art/masters/winterhold-exterior-v01/materials.png` e `fittings.png` preservados. Exportações **C384×768 / D768×768**, `img/tilesets/Arena_Winterhold_V01_C.png` / `Arena_Winterhold_V01_D.png`, Tileset16 exclusivo.

C:6campos de piso2×2,5famílias de parede/cobertura/terminais,69células úteis;383é máscara transparente física. D: porta civil, porta Guilda, três janelas/postigos, duas metades de portão e emblema. Máscaras de meio-fio independentes combinam cantos sem modificar fase do piso ou largura física. Transparência real, proporção/margens preservadas. [IDs, transformações, reuso e checksums](arte/winterhold-exterior-v01/exports.json), [atlas1:1](arte/winterhold-exterior-v01/atlas-scale.png), [peças1:1](arte/winterhold-exterior-v01/fittings-scale.png).

Piso periódico96×96, face48×96 sem esticar textura quadrada; madeira de estrutura composta separadamente. Portas/janelas frontais projetadas pelo núcleo4orientações existente, sem girar adesivo para simular perspectiva. Batentes, soleira horizontal e folha continuam separados. Cobertura não recebe neve indiscriminada. CASK reutilizada para a família urbana é provisória; não se afirma parede original compartilhada.

Reconstrução **sem IA/extrações**: `python tools/export-winterhold.py` → `node tools/build-winterhold-sample.cjs`, pelo snapshot versionado. Geradores Labyrinthian, Fortress, arquitetura e Rihad também recompõem Map024 ao final. `python tools/check-winterhold-sources.py` reconfere a instalação via leitores existentes em tmp; cache ausente falha claramente. Não requer compatibilidade com editor MV, nem altera a base do motor.

## Amostra e acesso

**Map02476×62**, crop **viewX60–83/Y3–16**, escala3tiles/célula e margem2. `viewX=127−MIFX`, Y preservado; MV=`2+3×(view−origemDoCrop)`. Guilda: evento `(45,26)`, aproximação `(45,25)`; frontal MIF(47,8)→aproximação `(63,20)`; lateral oeste MIF(65,6)→`(7,12)`. O crop possui8entradas; suas bordas são limites técnicos, não novas paredes confirmadas. A prancha de neve/portão é separada, **não planta urbana**. Warrior existente é manequim técnico de escala, não NPC Nord canônico/encontro.

Faces2/cobertura1 ficam dentro dos sólidos, com cantos contínuos e sem estreitar ruas. Exceção **view(63,15) / MIF(64,15)**: duas faces opostas não cabem em3tiles; representação mantida provisória, sem ampliar a planta. Perspectiva continua aceita com ressalvas no item de qualidade existente; não reaberto seu refinamento. Casas emitem aviso técnico de interior ausente; a Guilda agora leva à amostra MAGE5, sem efeitos MQ03. Emblema permite passagem; portão da prancha tem base física própria.

`tools\arena-local.cmd start` → **http://127.0.0.1:8774/** → **Testes / Debug → Campanha e mapas → M03 · Winterhold · exterior (RAM)**. Esc: Guilda, frontal, lateral, rua, neve e portão. Guardar/Carregar usa só RAM; slots pessoais bloqueados e F5 descarta a sessão. Hub segue a configuração explícita de desenvolvimento/prévia.

## Verificações e evidências

`node tools/test-winterhold-sample.cjs`: Chrome158/contexto novo, hub real, teclado/clique nos três exemplos, colisão de fachadas/portão, caminhada nativa Guilda↔frontal23passos em cada sentido, emblema livre, retomada RAM de personagem/posição/quest/inventário, slots bloqueados/localStorage isolado intacto. Cinco caminhos de reconstrução idempotentes; Map001–023/Tilesets0–15 e dados de campanha/itens/combate intactos. Roteamento anterior Fortress/Labyrinthian/arquitetura preservado; zero erros JS/recursos. Janelas quadrada/ampla e visão geral48px capturadas. [Resultado e limites](evidencias/winterhold-v01/resultado.json).

[Guilda](evidencias/winterhold-v01/guilda.png) · [frontal](evidencias/winterhold-v01/frontal.png) · [lateral](evidencias/winterhold-v01/lateral.png) · [neve](evidencias/winterhold-v01/neve.png) · [portão](evidencias/winterhold-v01/portao.png) · [visão geral48px](evidencias/winterhold-v01/visao-geral-48px.png) · [vídeo normal](evidencias/winterhold-v01/rua-entradas-normal.webm) · [comparação planta/jogo](arte/winterhold-exterior-v01/comparacao-planta-jogo.png). Comparação com pixels originais: `tmp/winterhold-exterior/comparacao-original-export.png`, consulta local apenas.

## Primeiro trio regional — 08/12/2026

Base `3b89f5e`, feature `feature/m03-winterhold-npcs`. **Três conjuntos preparados e integrados somente à amostra RAM; avaliação visual adiada.** MQ03, serviços, orientações/efeitos de quest e distribuição urbana integral continuam futuros; M02 permanece aberto. Não há aprovação presumida por integração técnica.

### Referências e interpretação

Conferidos na instalação somente em leitura: GUARD01/03/05.CFA (12quadros por ângulo), MLGEN01W/03W/05W.CFA e FMGENW01/03/05.CFA, com três quadros consultados de cada arquivo. O guarda mostra armadura azul-cinza, elmo simples, botas castanhas, escudo e machado. As famílias civis fornecem verde/vermelho/guarnições claras e vestido azul/manto escuro. [Hashes, dimensões e limites](arte/winterhold-npcs-v01/sources.json). Os originais decodificados ficam em `tmp/winterhold-npcs`, ignorado e fora do pacote. **Sem nova observação no DOS.** O sufixo W não foi usado sozinho para atribuir raça/cidade/clima.

Wiki local `Arena_Races…pdf` p.2/8 confirma Skyrim/Nord como referência regional e descreve o contexto frio; `Arena_People…pdf` p.1 delimita pessoas únicas da quest, sem identificar estes moradores. A caracterização segue Arena como base e a [direção regional da franquia](DIRECAO_DE_ARTE.md), com lã/peles e acabamento dark fantasy como interpretação. Não foram importados uniforme de um hold de Skyrim, ruínas posteriores, elmos com chifres, bônus raciais ou história pessoal canônica. Não afirmar que todo habitante de Winterhold é Nord. A referência de acabamento/layout reaproveita o conjunto Redguard existente, sem transferir suas feições ou roupas desérticas.

### Conjuntos e colocação

| Papel | ID estável | Posição inicial Map024 | Caracterização interpretada |
| --- | --- | --- | --- |
| Guarda de Winterhold | `winterhold.npc.guard.v01` | `[14, 14]` | Adulto35, pele clara avermelhada, cabelo/barba louro-escuros; elmo simples, cota azul-cinza, calça clara, botas castanhas, capa/escudo vermelhos; machado direito e escudo esquerdo. |
| Morador de Winterhold | `winterhold.npc.resident.v01` | `[14, 28]` | Homem58, rosto curtido e barba grisalha, capuz vermelho, mangas verdes, colete claro com guarnição de pelo, correias e calça azul-petróleo; sem arma. |
| Moradora de Winterhold | `winterhold.npc.woman.v01` | `[13, 21]` | Mulher43, pele clara a média de tom quente, sardas e trança acobreada; vestido azul-marinho, manto/capuz cinza-azulado, cinto e botas; sem arma. |

Todos têm **12poses articuladas**, quatro direções S/O/L/N × três fases, e retrato próprio porque os três recebem interação demonstrativa. Os primeiros resultados de guarda/morador foram preservados; edições corrigem a alternância da perna nas poses externas. A moradora alterna apoio, botas e dobras do vestido. Não há caminhada produzida por reflexão ou translação de uma pose estática. Materiais, equipamento e rosto são mantidos entre retrato e exploração. A avaliação artística detalhada permanece pendente.

Exportações: `img/characters/$Arena_Winterhold_{Guard,Resident,Woman}_V01.png`144×256, célula48×64; `img/faces/Arena_Winterhold_{Guard,Resident,Woman}_V01.png`144×144. Uma escala uniforme por conjunto, apoio nominal62, variação medida do limite dos pés≤1px, margens nativas sem cortes. Recortes conectados removem matte quase transparente da geração (alfa>16), preservando os pixels remanescentes. [Mestres/prompts/edições e escolhas](arte/winterhold-npcs-v01/generation.json), [recortes/hashes/escala](arte/winterhold-npcs-v01/exports.json), [folha comparativa1:1](arte/winterhold-npcs-v01/comparativo-1x.png). Mestres selecionados e iniciais em `art/masters/winterhold-npcs-v01`, separados dos exports.

Os exemplares ocupam três trechos de rua/passeio do recorte existente. **São posições novas do projeto, não NPCs fixos confirmados na planta original.** Circuito nativo de dois tiles por um, rota L,L,S,O,O,N, pausa20quadros, velocidade2/frequência5. Essa cadência deixa as três fases visíveis mesmo nas pernas de um tile; a velocidade inicial3 não mostrava uma fase em todas as direções. Sem perseguição, batalha, teleporte ou atravessamento de obstáculos. Base física de um tile, extensão visual/capa/arma independentes; eventos aguardam passagem livre, param na conversa e retomam o percurso. As ruas, fachadas, entradas e os manequins técnicos anteriores não foram alterados.

### Falas demonstrativas

Blocos de texto em dados separados do componente; **A=adaptação/fala criada para esta versão**, não tradução literal de TEMPLATE.DAT nem fala de um NPC único original. Retratos são independentes das futuras ilustrações narrativas, que continuam dependendo de orientação por bloco.

| Bloco, ordem1 por personagem | Texto PT-BR | Fonte/classificação | Ilustração |
| --- | --- | --- | --- |
| `M03.WINTERHOLD.GUARD.INTRO.01` | Bom dia. Estou de ronda por esta rua de Winterhold. | A — Apresentação criada para a amostra; papel e visual inspirados em GUARD01/03/05.CFA, não transcrição de um guarda identificado. | `null` |
| `M03.WINTERHOLD.RESIDENT.INTRO.01` | Um bom capuz faz falta por aqui. O vento não dá descanso. | A — Fala demonstrativa criada; vestuário baseado na família MLGENW. Não estabelece clima dinâmico, serviço ou história canônica. | `null` |
| `M03.WINTERHOLD.WOMAN.INTRO.01` | Bom dia, viajante. Estou apenas dando uma volta pelo quarteirão. | A — Apresentação criada para a amostra; roupa baseada na família FMGENW, sem novo serviço ou instrução de quest. | `null` |

`doc/mapas/WINTERHOLD_NPCS_M03.json` registra identidades, rotas e blocos; `tools/winterhold-npcs.cjs` compõe três eventos no fim de Map024 e seus pontos Esc. O componente `ArenaArchitectureLab.npcTalk` valida sessão RAM, mapa/evento e proximidade antes de usar **ArenaCourt.show**, os retratos, margens e paginação existentes. A conversa breve é direta. Não há serviço, descoberta, aceite, recompensa ou novo motor de diálogo. As regras de conhecimento/tópicos e efeitos completos serão configuradas com MQ03.

### Reconstrução, acesso e evidências

`python tools/export-winterhold-npcs.py` → `node tools/build-winterhold-sample.cjs`. Os geradores pai também recompõem os NPCs, com IDs/rotas estáveis e sem duplicação. Dados/configurações anteriores permanecem idênticos fora do apêndice de três eventos e três pontos de inspeção; guardas históricos admitem somente esse apêndice identificado.

**Acesso:** `http://127.0.0.1:8774/` → Testes / Debug → Campanha e mapas → **M03 · Winterhold · exterior (RAM)** → Esc → **Moradores · Guarda/Morador/Moradora de Winterhold**. Aguarde o circuito, aproxime-se e use Enter ou clique. Guardar/Carregar teste usa só RAM e preserva posição/índice da rota; F5 descarta a sessão. A entrada da Guilda e a apresentação de Thelen continuam acessíveis. Nenhum acesso foi acrescentado ao título.

[Verificação focal Chrome158](evidencias/winterhold-npcs-v01/resultado.json): três padrões nas quatro direções em movimento nativo; rotas limitadas, colisão pelos quatro lados, aproximação por passos nativos, três retratos/textos sem códigos expostos, clique/cancelamento em viewport700×700, acesso/retorno Guilda e restauração RAM das rotas. Reservar **simultaneamente os18tiles de patrulha** não isola nenhum dos outros1.737pisos da rede urbana anteriormente alcançável e preserva o acesso às entradas. Seis caminhos de reconstrução idempotentes; personagem/recursos/quest/itens/loot intactos, slots normais bloqueados e localStorage do perfil isolado preservado. [Empacotamento/apoio](evidencias/winterhold-npcs-v01/export-check.json), [capturas reais816×624](arte/winterhold-npcs-v01/capturas-integradas.png), [janela menor](evidencias/winterhold-npcs-v01/clique-janela-menor.png). Não repetidos campanha, combates ou avaliação artística dos conjuntos anteriores.

## Lacunas e próxima prévia

**Dois atlas básicos disponíveis, não cidade completa.** Restam aplicação integral da planta, costa/cais, outras famílias de templo/palácio/pousada/nobres e objetos locais; resolver por ocorrência antes de gerar. Coberturas/alturas específicas, caso estreito e distribuição urbana integral ainda pendentes. O primeiro trio regional de guarda/morador/moradora está preparado acima; isso não completa a população da cidade. Não converter Redguards em moradores de Skyrim. **Mages Guild — atualização posterior:** [MAGE5 e Thelen preparados](WINTERHOLD_GUILD_M03.md), interior RAM ligado à entrada, sem MQ03. CANDLE/MU#2 e representações de missão foram preparados no [complemento02/12](OBJETOS_MISSAO_M03.md); detalhes secundários, serviços e efeitos de quest continuam pendentes. A antiga lacuna de identificação da variante está resolvida.

**Publicação acumulada08/12/2026:** os arquivos de objetos de Fang Lair, sete criaturas novas M03, cenários Fortress/Labyrinthian, Winterhold, Guilda/Thelen, complementos e trio de NPCs estão incluídos no pacote público `c13ff2db1619829c781a9da2f5ece35cb046250f`, junto da perseguição. [Manifesto, execução e conferência](PAGES_INFRA.md#perseguição-individual-e-recursos-acumulados-08122026). O perfil público de jogador mantém debug desabilitado; as amostras de MQ03 continuam acessíveis localmente pelo hub, sem ativar a campanha de MQ03. Publicação dos arquivos não significa avaliação visual nem cobertura funcional das cidades/dungeons: avaliação adiada, M02 aberto, MQ03 inativa. Blocos narrativos continuam exigindo orientação por bloco e uma ilustração por vez.
