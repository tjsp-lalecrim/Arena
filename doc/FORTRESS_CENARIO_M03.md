# M03 — Fortress of Ice: materiais básicos V01

01/12/2026. Base main `d6009b4`, feature `feature/m03-fortress-cenario`. Atlas e amostra técnica preparados; **avaliação visual adiada**, sem aprovação presumida. MQ03 não foi ativada. M02 continua aberto, com os testes e requisitos da revisão9678e18 preservados.

## Fontes conferidas e uso efetivo

Consulta somente de leitura de `42110737.MIF`: **dois níveis96×80**, INFO `FORTI1.INF`/`FORTI2.INF`, MAP1/FLOR e recursos de GLOBAL.BSA. Reutilizados os leitores locais MIF/INF e o catálogo de extrações. [Hashes,59 entradas, contagens e âncoras](arte/fortress-ice-v01/sources.json); [recorte anotado derivado dos dados](arte/fortress-ice-v01/source-crop.png). Extrações/imagens originais ficam em `tmp/fortress-materials`, ignorado e fora do pacote. Não houve observação nova no DOS; dados estáticos e capturas da wiki não comprovam todas as rotas ou mecânicas.

Wiki local: `Arena_Fortress of Ice - UESP Wiki - The Unofficial Elder Scrolls Pages.pdf`, p.1–2 para os níveis; p.3–4 para piso gelado, paredes brancas, alvenaria cinza, paredes verdes/vermelhas/azuladas e degraus; p.5 para plantas. A interpretação de campos usa os leitores de [INF](https://github.com/afritz1/OpenTESArena/blob/main/OpenTESArena/src/Assets/INFFile.cpp) e [geometria](https://github.com/afritz1/OpenTESArena/blob/main/OpenTESArena/src/World/MapGeneration.cpp) do OpenTESArena, referência técnica de reimplementação, **não código original nem prova de gameplay**. `*CEILING150384` são altura/escala; a textura associada seguinte é FLOORA1/índice0, não textura150.

| Elemento original | Evidência efetiva nos dois níveis | Produção/reuso desta entrega |
| --- | --- | --- |
| FLOORA1 | FLOR0:4679/4038 células; também teto declarado e BOXCAP0 | Piso branco/cinza fissurado; cobertura ortogonal derivada e escurecida para leitura |
| FLOORC1 | FLOR2:77/3443 | Piso azul-claro de gelo; aposento N1 e corredor do poço N2 |
| FLOORD1 / E1 / F1 | FLOR3:1101/0;4:237/0;5:1292/22 | Verde estriado, claro com veios diagonais e granular cinza, preservados como famílias distintas |
| FLOORB1 | Declarado, **nenhum FLOR1 ou BOXCAP1 elevado** observado | Não exportado/aplicado. Sua célula no mestre de geração fica apenas como registro, sem afirmar uso |
| ICEA / ICEM / ICEN / ICEI | Paredes regulares: A196/0; M4083/0; N22/0; I17/1758. I também em volumes elevados N2 | Quatro famílias: azul-petróleo com veios, branco irregular, branco mais fragmentado e blocos cinza. Sem painéis/heráldica incorporados |
| ICEB–H/J/K | Variantes regulares e/ou lados/capas de volumes elevados confirmados; detalhamento em sources.json | 22quadros com uso confirmado preparados no complemento de portas/painéis07/12; colocação integral dos volumes continua pendente |
| ICEL | Apenas declaração no conjunto; nenhum uso regular/elevado observado | Sem geração ou ocorrência presumida |
| IDOOR1–6 / MCELL | Portas:40 no N1,2 no N2; texturas e posições enumeradas, sem inferir condições por aparência | Uma folha azul IDOOR5 para a porta N1 MIF(59,3). Moldura/revelos/estado aberto reutilizam o componente existente. IDOOR1–4/6 e MCELL preparados no complemento07/12, com eixos/posições e LOCK registrados; condições funcionais aguardam MQ03 |
| ISD / ISU | Texturas de descida/subida nas células MAP1; âncoras em sources.json | Módulos ortogonais ISD/ISU preparados no complemento07/12; transferências/colocação MQ03 pendentes |
| IPIT / IWATER | FLOR12:150/130; FLOR13:144/47, incluindo sob volumes | Corte de poço e borda de gelo demonstrados. Água/animação existente reutilizável tecnicamente, sem gerar outra superfície ou presumir regras de travessia |

Contagens de FLOR incluem células sob volumes: não equivalem a área visível, acessibilidade ou cobertura de campanha. Treze das14famílias ICE têm referências efetivas regulares/elevadas; isso não autoriza produzir todos os ornamentos. “Neve/geada/gelo” é contexto confirmado pela wiki; a composição do revestimento verde, dos símbolos e da folha azul não foi atribuída como material ou significado canônico.

## Conjunto, exportação e reuso

**Um atlas C384×768**, células48px: cinco pisos efetivos (quatro quadrantes por família), corte de poço e quatro paredes com cobertura/face alta/face baixa e terminais. **60 células preenchidas**; tile383 transparente é apenas máscara sólida. **Uma folha de porta separada144×144**, com alfa na área vazia, ocupa três tiles úteis no componente de abertura; batente e apoio fixos, sem piso ou parede incorporados.

Mestre: `art/masters/fortress-ice-v01/materials-source.png`. [Prompt exato/ferramenta/referências](arte/fortress-ice-v01/generation.json), [exportações, IDs e hashes](arte/fortress-ice-v01/exports.json), [atlas1:1](arte/fortress-ice-v01/atlas-scale.png), [folha independente](arte/fortress-ice-v01/door-scale.png). Exportações runtime: `img/tilesets/Arena_Fortress_Ice_V01_C.png` e `img/characters/!$Arena_Fortress_Door_V01.png`; Tileset14 exclusivo. O master de12amostras conserva FLOORB1 como referência declarada não aplicada; exportador usa somente as11amostras necessárias aos módulos confirmados.

Foram inspecionados Castle/Stonekeep, mina e interiores existentes. Comparação binária delimitada entre ICEA/I/M/N e CASA/F/K/L/MINEA–F não encontrou quadros iguais; os materiais gerados de Stonekeep não foram declarados equivalentes só por serem cinza. Reutilizados **geometria MV_ArchitecturePlanes, estado/controles/frames do laboratório, exportador periódico, sprites já existentes do Lobo da Neve/Golem de Gelo**. Sem alterar seus PNGs, parâmetros ou encontros. Decorações, painéis, brasões e objetos continuam independentes das superfícies.

Reconstrução: `python tools/export-fortress-ice.py`, depois `node tools/build-fortress-ice-sample.cjs`. Tanto `node tools/build-architecture-lab.cjs` quanto `node tools/build-rihad-arrival.cjs` recompõem a amostra. A checagem opcional de fontes `python tools/check-fortress-material-sources.py` exige o cache de leitores existente em tmp e a instalação original; falha claramente se ausentes, sem gerar defaults. Recorte/âncoras ficam também em Map022.arenaArchitecture.source.

## Amostra identificada e adaptações

N1: aposento **MIF X60–62/Y2–7**, corredor **X58/Y2–10**; `viewX=95−originalX`, Y preservado. Porta lateral **MIF(59,3)→view(36,3)**, IDOOR5. Piso do aposento FLOORC1, corredor FLOORD1; paredes ICEA no aposento e ICEM no outro lado do corredor, conferidas nas células vizinhas. Map022: pisos livres `[9,9,18,27)` e `[23,9,26,36)`; abertura `[18,12,23,15)` com soleira horizontal única.

O piso mantém **3tiles/célula original**. Para mostrar duas faces de2tiles e cobertura de1 sem estreitar os pisos, a parede compartilhada tem **5tiles em vez dos3 da escala do MIF**; deslocamento localizado de2tiles no corredor, explicitamente técnico. Não fixa a escala nem altera o futuro mapa de campanha. Faces ficam sobre a massa sólida; cobertura1, vãos, física e interação separados. Cantos usam as mesmas quádricas aprovadas provisoriamente no protótipo; ajustes futuros de perspectiva não são reabertos aqui.

N2: detalhe separado do corredor **viewX82–88/Y34**, poço **MIF(10,34)→view(85,34)**, IPIT e alvenaria ICEI. Ambas margens inspecionáveis, corte visual dentro da própria área bloqueada. **Não há travessia, salto, queda ou regra de risco nova**: o detalhe mostra o desnível confirmado, sem resolver as mecânicas de exploração de MQ03. A prancha de cinco pisos com borda ICEN é um mostruário técnico, não uma sala adicionada à planta. Lobo/Golem estacionários são referências de escala/contraste, sem contato ou combate.

## Acesso e verificações

`http://127.0.0.1:8774/` → **Testes / Debug → Campanha e mapas → M03 · Fortress of Ice · materiais (RAM)**. Enter/clique abre a porta; atravesse e volte. Esc lista aposento, corredor, escala das criaturas, duas margens do poço e prancha. Guardar/Carregar teste usa só RAM; slots pessoais bloqueados, F5 descarta a sessão. O hub permanece dependente da configuração explícita de desenvolvimento/prévia técnica. Nenhum destino MQ03 entrou no mapa mundial/campanha.

`node tools/test-fortress-ice-sample.cjs`: Chrome desktop158, contexto novo, rota real pelo hub; abertura por teclado/clique, ida/volta, proibição de fechar sobre o personagem, colisões das quatro faces e largura livre dos pisos, bordas do poço, restauração da posição/porta, personagem/quest/inventário/ouro preservados e saves normais bloqueados. Reconstrução direta, pelo laboratório e pelo gerador pai estável. Map001–021, configurações de campanha e Tilesets0–13 preservados; rota anterior do laboratório usa seus materiais originais. Zero erros de página/recursos. [Resultado](evidencias/fortress-ice-v01/resultado.json), [vista geral48px](evidencias/fortress-ice-v01/visao-geral-48px.png), [porta](evidencias/fortress-ice-v01/porta-lateral-fechada.png), [vão contínuo](evidencias/fortress-ice-v01/vao-continuo.png), [contraste/escala](evidencias/fortress-ice-v01/escala-criaturas.png), [poço](evidencias/fortress-ice-v01/poco-margem-oeste.png), [vídeo normal](evidencias/fortress-ice-v01/amostra-normal.webm).

Comparação local original→atlas: `tmp/fortress-materials/comparacao-original-atlas.png`; mantém extrações fora do Git/pacote. Piso/cobertura/parede são reconhecíveis na escala48px; o Lobo da Neve tem contraste menor sobre gelo claro que o Golem, registrado para avaliação visual no contexto, **sem alterar criaturas ou pisos por suposição de aprovação**. As verificações técnicas não aprovam o conjunto visual nem a navegação de uma Fortress completa.

## Complemento de circulação — 07/12/2026

Base `81e4017`, feature `feature/m03-circulacao-pisos`. **Avaliação visual adiada; MQ03 inativa.** Pisos e faces ICEI existentes recompõem degraus, apoios e remate reto de ISD/ISU, sem regenerar mestres anteriores. A Fortress conserva a abertura reta, distinta do arco de ruína STR de Labyrinthian.

| Origem base0 | Aproximação / piso confirmado | Retângulo semiaberto Map022 / entrada |
| --- | --- | --- |
| N1 ISD MIF(7,24), view(88,24) | (7,23), norte / FLOORA1 | `[6,54,11,59)` / norte |
| N2 ISU MIF(7,24), view(88,24) | (7,23), norte / FLOORC1 | `[14,54,19,59)` / norte |
| N1 ISU MIF(3,1), view(92,1) | (3,2), sul / FLOORD1 | `[22,54,27,59)` / sul |

Três contextos de **dois módulos**, num mostruário separado, sem inventar conexão entre salas. Cada peça ocupa5×5tiles: passagem3, apoios sólidos1de cada lado e término fechado. Seis degraus condensam a leitura ortogonal; não são contagem canônica. O piso mantém escala/fase mundial inclusive na inversão norte/sul; somente a geometria muda de rumo. O atlas de primeira pessoa não é projetado no chão. Não há transferências entre níveis ou nova regra de queda/salto.

O poço existente N2 MIF(10,34), Map022 `[45,10,48,13)`, mantém IPIT e a máscara: quatro faces/cantos dentro da área bloqueada e lábio fino no piso. Map022 cresce64×44→64×68 somente para a prancha; células, eventos e portas anteriores preservados. [Fontes/hashes/aproximações](arte/m03-circulation-v01/sources.json), [prompts/reuso](arte/m03-circulation-v01/generation.json), [exportação](arte/m03-circulation-v01/exports.json), [capturas1:1](arte/m03-circulation-v01/capturas-integradas.png). Consulta estática; **sem observação nova no DOS** ou prova de acesso da dungeon inteira.

Mesmo hub → **Esc → Circulação · escadas / três contextos originais**. Entre pelo lado aberto e retorne; o término fechado é limite desta inspeção. O ponto anterior **N2 · borda do poço seco** mostra margens/cantos. Guardar/Carregar teste só usa RAM. Receita: `python tools/export-m03-circulation.py` → `node tools/build-fortress-ice-sample.cjs`; geradores pai também recompõem o complemento.

`node tools/test-m03-circulation.cjs`: Chrome158 isolado, hub real, seis contextos nas duas dungeons, entrada/centro/retorno, laterais/términos sólidos, quatro margens dos poços, estado RAM e seis reconstruções estáveis. [Resultado](evidencias/m03-circulation-v01/resultado.json). Provas anteriores de portas/combate reutilizadas; sem campanha completa repetida ou aprovação manual presumida. Novos módulos somam-se à fila de prévia abaixo; Pages não foi atualizado.

## Portas e painéis confirmados — 07/12/2026

Base `7adf217`, feature `feature/m03-fortress-portas-paineis`. **Assets preparados nas amostras; avaliação visual adiada, MQ03 inativa e M02 aberto.** Sem nova observação no DOS: consulta estática dos dois níveis96×80 e dos recursos instalados. Extrações e contatos originais ficam ignorados em `tmp/fortress-fittings`. [Todas as42portas, variantes/posições e hashes](arte/fortress-fittings-v01/sources.json).

**Portas:**40folhas IDOOR (7/6/16/1/5/5 de IDOOR1–6), uma MCELL e uma porta com textura ICEM. Cinco folhas novas: IDOOR1–4 e6. A folha azul IDOOR5 e a grade oscilante `!$Arena_Mine_Grate_V01` são reutilizadas **byte a byte**; MCELL==SCELL nos recursos originais, e o cadastro anterior já referencia MCELL. PORTCULS não foi declarado igual a MCELL: compartilham a interpretação artística anterior, com comportamentos próprios. A porta ICEM pode reaproveitar o atlas de parede existente, mas sua configuração funcional/descoberta não foi simulada neste conjunto.

| Exemplo / eixo de travessia | Origem, base0 | Vão Map022 semiaberto | Registro original |
| --- | --- | --- | --- |
| IDOOR1.IMG / L–O | N1 MIF(28,35) → view(67,35) | `[8, 75, 13, 78]` | sem LOCK nesta posição |
| IDOOR1.IMG / N–S | N1 MIF(14,59) → view(81,59) | `[25, 77, 28, 82]` | sem LOCK nesta posição |
| IDOOR2.IMG / L–O | N1 MIF(59,18) → view(36,18) | `[48, 75, 53, 78]` | sem LOCK nesta posição |
| IDOOR3.IMG / L–O | N1 MIF(57,23) → view(38,23) | `[8, 92, 13, 95]` | sem LOCK nesta posição |
| IDOOR3.IMG / N–S | N1 MIF(50,26) → view(45,26) | `[25, 94, 28, 99]` | sem LOCK nesta posição |
| IDOOR4.IMG / N–S | N2 MIF(44,4) → view(51,4) | `[45, 94, 48, 99]` | [[44, 4, 255]] |
| IDOOR6.IMG / L–O | N1 MIF(21,8) → view(74,8) | `[8, 109, 13, 112]` | sem LOCK nesta posição |
| IDOOR6.IMG / N–S | N1 MIF(15,16) → view(80,16) | `[25, 111, 28, 116]` | sem LOCK nesta posição |
| MCELL.IMG / L–O | N2 MIF(12,10) → view(83,10) | `[48, 109, 53, 112]` | [[12, 10, 3]] |

IDOOR5 continua no recorte N1 MIF(59,3), Map022 `[18,12,23,15)`. As nove peças adicionais cobrem **todos os eixos constatados** nas folhas/grade. Seus pequenos aposentos e patamares são recortes técnicos separados, não transposição da rede integral. Os registros **LOCK255 de IDOOR4 e LOCK3 de MCELL permanecem nos descritores**; não foram interpretados como chaves nem abertos na campanha. As opções Esc dizem **sem condição MQ03**. A inspeção RAM abre por interação para avaliar arte/componente, sem implementar os efeitos de quest.

**Ornamentos:**22quadros efetivos das nove famílias: B0–1, C/D/E/F/G0–2, H0, J0–2 e K0. Conservados azul do escudo listrado, branco/cinza, verde, azul-aço, azul-petróleo e vermelho, motivos geométricos e lanterna amarela J0. Nenhum significado heráldico, racial ou mágico inferido; o polimento da forma é interpretação artística. O primeiro mestre com pontos adicionais nos motivos foi preservado para rastreio, mas a exportação usa a edição corrigida. A folha IDOOR4 foi corrigida para material contínuo, sem as fraturas indevidas do primeiro resultado. **ICEH#1, ICEK#1–3 e ICEL não foram gerados**, pois não há uso regular/elevado confirmado.

Cada painel traz `resource/frame`, célula MIF/view, nível, raw e papel **wall/raisedSide/raisedCap**. Para a amostra escolhe-se parede regular quando existente; H0/K0 têm apenas uso elevado e não passam a ser paredes regulares do original. Prancha: onze colunas×duas linhas, face96×96 (2×2tiles), x=5+4×coluna; y=131/137, cobertura1tile acima, massa física separada no cadastro. Não é piso decorativo atravessável. A capa usa a cobertura existente de FLOORA1, sem espalhar os símbolos no teto. A aplicação integral e a representação dos volumes elevados permanecem funcionais futuras.

**Arquivos/método:** ImageGen integrado, mestres `art/masters/fortress-fittings-v01/{doors,panels}.png`, resultados iniciais preservados como não selecionados. [Prompts/referências/edições](arte/fortress-fittings-v01/generation.json). Exportações: cinco `img/characters/!$Arena_Fortress_IDOOR{1,2,3,4,6}_V01.png`144×144 (48px superiores transparentes; folha144×96) e `img/pictures/Arena_Fortress_Panels_V01.png`384×576. [Recortes, hashes e reusos](arte/fortress-fittings-v01/exports.json). A folha é amostrada uniformemente e recortada ao formato do componente; latch não é esticado. Moldura fina de IDOOR6 recomposta das próprias tiras. Os painéis usam contain uniforme96×96, com margens alfa quando necessário, sem distorcer os motivos. Nenhum pixel original distribuído.

**Componente:** `Arena_ArchitectureLab` aceita `door.leaf` e `transparent`, mantendo o fallback antigo. Batentes e pivô usam a mesma geometria nos estados; o estado aberto deriva da mesma faixa de dobradiça. Os vazios da grade deixam ver o piso, mas a porta fechada continua sólida. Revelos agora usam o material da parede local, corrigindo o remate azul indevido nos novos aposentos cinza. Colisões/efeitos não são inferidos da imagem. Map022 cresce64×68→64×148 apenas para as pranchas; células/eventos/portas antigos e demais mapas preservados, sem alterar o motor.

**Reconstrução:** `python tools/export-fortress-fittings.py` → `node tools/build-fortress-ice-sample.cjs`. `build-fortress-fittings.cjs` recompõe só o complemento; os geradores de circulação/objetos e os pais também o preservam. `fortress-fittings-map.cjs` remove somente o trecho técnico identificado antes de uma reconstrução, sem duplicar eventos/IDs ou excluir estados de campanha.

**Teste:** [resultado Chrome158 isolado](evidencias/fortress-fittings-v01/resultado.json), [alpha/reuso/exportação](evidencias/fortress-fittings-v01/export-check.json), [capturas1:1](arte/fortress-fittings-v01/capturas-integradas.png). Nove casos: fechado/aberto, dois lados válidos, teclado/clique, ida/volta, recusa de fechamento sobre ator, geometria do quadro idêntica e estados independentes retomados em RAM.22painéis em seis pontos de inspeção, bases sólidas/circulação livre, sete caminhos de reconstrução estáveis, saves normais bloqueados, personagem/quest/itens/ouro e localStorage isolado intactos. IDOOR5 anterior também revalidada; provas de combate/campanha reutilizadas, sem repetição integral.

**Acesso:** mesmo hub **M03 · Fortress of Ice · materiais (RAM)** → Esc → **Ferragens · IDOOR…/MCELL…** ou **Ferragens · painéis B–F/F–K** (oeste/centro/leste). Guardar/Carregar teste só usa RAM. Não há novo comando no título. Pages e release não publicados; avaliação agrupada continua pendente.

## Lacunas e próxima prévia

As seis famílias IDOOR, MCELL e22quadros B–H/J/K efetivos têm recursos preparados. Permanecem a colocação integral, condições LOCK/porta ICEM, transferências ISD/ISU, uso setorial de água/plataformas e mapa completo com regras/quest. Objetos confirmados a conferir para reuso/representação: SBAGAGE1(8), SBONES1(16), NCOLUMN1(6), SBARREL(45) e SPOST11(1); não declarar nova arte necessária pelo prefixo S. BRAZIER(68), TREASRE2/3(25/16), CHESTC(23) e TABLET(1) têm componentes/representações candidatos existentes, ainda sem distribuição MQ03. Resumo por nível e primeira posição em sources.json; necessidade de novos assets depende da comparação localizada, não de nova produção automática. Conferir reuso localizado antes de nova produção; não gerar ICEL/FLOORB só por constarem do INF. [Tabuleta e objetos de missão](OBJETOS_MISSAO_M03.md) têm sprites/ícones preparados em prancha RAM, sem coleta ou posição funcional. Winterhold/Mages Guild têm suas amostras próprias; [materiais básicos de Labyrinthian](LABYRINTHIAN_CENARIO_M03.md) foram preparados depois desta amostra. A cadeia de reconstrução Fortress agora também recompõe esse novo laboratório separado, preservando Map022. Criaturas: nenhuma família ausente nos registros inventariados; configuração e distribuição MQ03 ainda pendentes.

Aguardam prévia agrupada: objetos de Fang Lair50733da; Lobo da Neve33024af; Golem de Gelo2b67f74; Warrior972d463; Wraitha4fdb26; Zumbica19a31; Trollc038b60; Golem de Ferroa324144; este cenário básico da Fortress. **Avaliações visuais adiadas; última fonte Pages registrada7798d590, sem nova publicação, tag ou release nesta entrega.** M02 permanece aberto, incluindo os15acessos de Stonekeep, auditoria geométrica restante de Fang Lair, teste da ilha, fonte de Rihad e M02-BAL.
