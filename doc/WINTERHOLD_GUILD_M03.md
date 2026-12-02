# Winterhold — Mages Guild e Thelen Kaarn, preparação M03

01/12/2026. Base main `16c0f45`, feature `feature/m03-winterhold-guilda`. Cenário e personagem preparados para inspeção RAM, **avaliação visual adiada**. MQ03 permanece sem implementação funcional; M02 aberto, sem alteração de suas pendências ou publicação Pages/release.

## Variante e evidência

Entrada urbana original **MIF(53,11)**, MENU2/DMU. O seletor de interiores usa `offset=(Y<<8)+(X<<1)=0x0B6A`, rotação16bits à direita4=`0xA0B6`; `((ror xor offset)%8)+1=5`, prefixo MAGE: **MAGE5.MIF**. Mesmo procedimento já usado para TAVERN4 de Rihad, conferido no [código primário ArenaLevelUtils](https://github.com/afritz1/OpenTESArena/blob/main/OpenTESArena/src/World/ArenaLevelUtils.cpp). Usar X original53, não view74: espelhamento é só da adaptação gráfica. GLOBAL.BSA contém MAGE1–8 e MAGE.INF; leitura MIF/INF reutilizada. Não houve nova observação no DOS. [Hashes, registros e seleção](arte/winterhold-guild-v01/sources.json).

MAGE5 possui dois blocos25×25, mas MAP1/FLOR do segundo estão vazios: **não é um segundo andar jogável**. O salão ligado à saída ocupa originalX8–14, Y6–18, com corredor X11/Y19–23 e saída MU_DOOR em `(11,24)`. Há nicho isolado em `(2,10)`, fora do recorte e sem conexão inferida. Piso IFLOOR2, seis células de REDRUG, paredes MU.SET#0–5, sete estantes SHELF1/2 no lado originalX7/Y10–16 e sete volumes baixos `0x2836` no balcão norte. Estes usam BOXSIDE6/NOBA, não são paredes normais. Flats confirmam6BRAZIER,4CANDLE,1BEAKERS3 e1WIZZ1/ITEM15 em `(12,8)`. [Snapshot da amostra](mapas/WINTERHOLD_GUILD_M03.json).

Thelen Kaarn é o líder da Guilda de Winterhold, pede a tabuleta roubada por cavaleiros e informa a localização de Labyrinthian após recebê-la: wiki local `Arena_Labyrinthian…pdf`, p.2–3; momentos `MQ03.offer`/`MQ03.delivery` no inventário de CAMPANHA_PRINCIPAL. O WIZZ1 é a representação **genérica do serviço**, não um retrato individual comprovado. Raça, idade, feições, cabelo, roupa e adornos pessoais não foram estabelecidos nas fontes consultadas.

## Produção e reuso

| Componente | Produzido/reutilizado | Limite |
| --- | --- | --- |
| IFLOOR2 e MU#1 | Mestre novo: piso xadrez azul/cinza e parede cinza com madeira/friso. Cobertura escurecida e faces em48px | Adaptação da primeira pessoa a planos ortogonais; não gelo ou ruína de Skyrim |
| SHELF1/2 / MU#3–5 | Estante frontal e lateral, livros/recipientes/pequeno crânio conforme referências; peças transparentes independentes | Variante lateral refletida sob luz neutra para a face oeste. Não nova vista original comprovada |
| BEAKERS3 / MU#0 | Frascos verdes e painel diagramático azul/dourado novos, sem texto legível | Agrupamento dos frascos e diagrama são interpretações; não solução de enigma ou mapa de quest |
| REDRUG / balcão / mesa / braseiro / porta | Pixels dos módulos compatíveis Rihad reutilizados sem regenerar. Tampo derivado da madeira existente | Mesa sob os frascos e forma do balcão são adaptações; não novos serviços ou loot. Porta só na saída; não inventadas portas internas |
| Thelen Kaarn | Um mestre coerente: retrato e sprite48×64, fixo ao sul, no ponto do mago original | Homem maduro de roupa teal/azul, cabelo/barba grisalhos, chapéu e fecho são **interpretação artística**, sem raça canônica inferida. Não há caminhada nem necessidade atual de outras direções |

Três mestres ImageGen integrado em `art/masters/winterhold-guild-v01`: `materials.png`, `props.png`, `thelen.png`. [Prompts integrais, referência efetivamente usada e adaptações](arte/winterhold-guild-v01/generation.json). Originais decodificados/comparação ficam em `tmp/winterhold-guild`, ignorado e fora do pacote.

Exportações: `Arena_Winterhold_Guild_V01_C`384×768 e `_D`768×768 em img/tilesets; `$Arena_Thelen_V01`144×256 em img/characters; retrato `Arena_Thelen_V01`144×144 em img/faces. Alfa real e escala uniforme. Recortes explícitos corrigem a grade irregular do mestre de objetos; limite de alfa12 serve apenas para calcular bordas, preservando a transparência. Thelen ocupa60px de altura útil, sem ruído periférico reduzir sua escala. Três células de padrão frontal repetem a pose **imóvel**; outras direções transparentes, sem simulação de passos. [IDs, arquivos, dimensões, reuso e hashes](arte/winterhold-guild-v01/exports.json).

Reconstrução: `python tools/export-winterhold-guild.py` → `node tools/build-winterhold-guild.cjs`. O gerador exterior Winterhold encadeia a Guilda, preservando sua geometria, e os pais Labyrinthian/Fortress/arquitetura/Rihad recompõem a cadeia. `python tools/check-winterhold-guild-sources.py` reconfere a instalação com os leitores locais já existentes em tmp. Gerar a amostra usa apenas snapshot/PNGs versionados, sem IA ou extração. Sem patch do motor, namespace ou slots pessoais.

## Amostra conectada e apresentação

**Map02537×64 / Tileset17**, crop viewX8–18/Y5–24, escala3/margem2. `viewX=24−MIFX`, Y preservado; MV=`2+3×(view−origemDoCrop)`. Corredores e pisos não estreitados; faces2/cobertura1 ficam dentro dos volumes sólidos. Balcão tem tampo visível e base própria; estantes não tornam sua altura inteira um novo obstáculo no piso livre. O salão conectado é reproduzido; o crop não reivindica reconstrução de espaços isolados/andar vazio.

Evento exterior Map024 `(45,26)` mantém colisão/ponto de interação, transferindo para a chegada interna `(18,57)`. Saída `(18,59)`, acessível de `(18,58)`, retorna a `(45,25)` olhando para longe da porta. Não há retorno automático nem tecla reaproveitada na chegada. Thelen original `(12,8)`→MV `(15,12)`, aproximação `(15,13)`; retrato e paginação por ArenaCourt/MV existentes, sem novo sistema de diálogos.

| Bloco técnico | Texto | Natureza |
| --- | --- | --- |
| M03.GUILD.TECH.01 / Thelen / ordem1 | Sou Thelen Kaarn, responsável pela Guilda de Winterhold. Seja bem-vindo. | Apresentação adaptada de papel confirmado; não fala transcrita do original |
| M03.GUILD.TECH.02 / Sistema / ordem2 | Esta amostra apresenta o salão e o atendimento da Guilda. Os serviços e a missão de MQ03 serão integrados depois. | Aviso técnico criado para a versão; sem quest/recompensa |

Blocos em `ArenaArchitectureLab.json/guild.blocks`; não substituem o inventário narrativo MQ03, não revelam destinos e não têm imagem narrativa. Falas completas/aceite/entrega e orientação visual permanecem nas respectivas entregas. Nenhum avanço, descoberta ou recompensa de MQ02/MQ03 é disparado.

## Acesso e evidências

`tools\arena-local.cmd start` → **http://127.0.0.1:8774/** → **Testes / Debug → Campanha e mapas → M03 · Winterhold · exterior (RAM)**. Interagir com a porta ocre da Guilda → salão; percorrer corredor → Thelen. Enter ou clique mostra apresentação/retrato; concluir páginas, voltar pelo corredor e interagir com a saída. Esc oferece entrada, atendimento, estantes, retorno externo e guardar/carregar **RAM**. F5 descarta a sessão; slots pessoais bloqueados. Nenhum comando adicional no título/hub.

Verificação focal `node tools/test-winterhold-guild.cjs`: Chrome/contexto isolado, entrada e saída por teclado/clique, rota nativa até o atendimento, retrato/paginação, colisão de ator/estantes, restauração RAM de personagem/quest/posição/inventário e isolamento dos saves. Seis caminhos de reconstrução; mapas de campanha e dados de quests/itens/combate intactos, geometria exterior preservada. [Resultado](evidencias/winterhold-guild-v01/resultado.json) e [reconferência focal dos recortes](evidencias/winterhold-guild-v01/recorte-assets.json), [entrada](evidencias/winterhold-guild-v01/entrada-interior.png), [sala](evidencias/winterhold-guild-v01/sala.png), [Thelen/retrato](evidencias/winterhold-guild-v01/retrato-pagina1.png), [estantes](evidencias/winterhold-guild-v01/estantes.png), [comparação](arte/winterhold-guild-v01/comparacao.png). Verificações técnicas não equivalem a avaliação visual do responsável.

## Inventário restante

**Complemento02/12:** [CANDLE/MU#2 e objetos M03](OBJETOS_MISSAO_M03.md): quatro velas aplicadas, janela nas quatro células conectadas/seis faces; asset pronto para o nicho isolado fora do crop, sem acesso inventado. Restam detalhes secundários de painéis/frascos, acabamento setorial, serviços e missão completa. **Winterhold exterior:** cobertura/aplicação integral, costa/cais, demais famílias institucionais/adereços e população. **Fortress/Labyrinthian:** peças específicas/overlays/escadas/portais e objetos já discriminados nos respectivos inventários; geometrias, regras especiais e distribuição continuam MQ03. Tabuleta, duas chaves e segundo fragmento agora têm sprites/ícones preparados, sem coleta/efeitos MQ03; ilustrações dependem dos blocos apresentados e orientação do responsável. As criaturas confirmadas das duas dungeons já têm assets, sem aprovação automática de configuração de campanha.

Próxima prévia agrupada: objetos de Fang Lair; sete conjuntos novos de criaturas M03; cenários de Fortress/Labyrinthian; exterior de Winterhold; **Guilda e Thelen, pequenos assets/objetos de missão**. Nenhuma nova publicação efetuada; fonte pública registrada7798d590. Avaliação visual adiada, M02 aberto e release pendente de fechamento.
