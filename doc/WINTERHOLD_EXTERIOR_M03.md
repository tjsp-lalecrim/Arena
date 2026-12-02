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

## Lacunas e próxima prévia

**Dois atlas básicos disponíveis, não cidade completa.** Restam aplicação integral da planta, costa/cais, outras famílias de templo/palácio/pousada/nobres e objetos locais; resolver por ocorrência antes de gerar. Coberturas/alturas específicas, caso estreito e população regional também pendentes. Não converter Redguards em moradores de Skyrim. **Mages Guild — atualização posterior:** [MAGE5 e Thelen preparados](WINTERHOLD_GUILD_M03.md), interior RAM ligado à entrada, sem MQ03. CANDLE/MU#2 e representações de missão foram preparados no [complemento02/12](OBJETOS_MISSAO_M03.md); detalhes secundários, serviços e efeitos de quest continuam pendentes. A antiga lacuna de identificação da variante está resolvida.

Prévia acumulada pendente: objetos de Fang Lair; sete conjuntos de criaturas M03 (Lobo da Neve, Golem de Gelo, Warrior, Wraith, Zumbi, Troll, Golem de Ferro); cenários Fortress/Labyrinthian, **Winterhold e Guilda/Thelen**. Pages registrado continua7798d590. Avaliação visual adiada, M02 aberto, MQ03 inativa. Blocos narrativos primeiro no inventário textual, orientação visual do responsável e uma ilustração por vez.
