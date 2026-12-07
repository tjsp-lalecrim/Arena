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
| ICEB–H/J/K | Variantes regulares e/ou lados/capas de volumes elevados confirmados; detalhamento em sources.json | Coloridos, painéis, símbolos e acabamentos específicos **não produzidos** nesta amostra básica |
| ICEL | Apenas declaração no conjunto; nenhum uso regular/elevado observado | Sem geração ou ocorrência presumida |
| IDOOR1–6 / MCELL | Portas:40 no N1,2 no N2; texturas e posições enumeradas, sem inferir condições por aparência | Uma folha azul IDOOR5 para a porta N1 MIF(59,3). Moldura/revelos/estado aberto reutilizam o componente existente. Outras folhas e grade aguardam reuso/conferência localizada na implementação |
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

## Lacunas e próxima prévia

Faltam os painéis/ornamentos e variantes específicas B–H/J/K onde necessários, folhas IDOOR restantes e colocação/adaptação de MCELL; ISD/ISU têm agora os módulos acima, com transferências/colocação funcional pendentes; demais objetos da fortaleza, uso setorial de água/plataformas e mapa completo com regras/quest. Conferir reuso localizado antes de nova produção; não gerar ICEL/FLOORB só por constarem do INF. [Tabuleta e objetos de missão](OBJETOS_MISSAO_M03.md) têm sprites/ícones preparados em prancha RAM, sem coleta ou posição funcional. Winterhold/Mages Guild têm suas amostras próprias; [materiais básicos de Labyrinthian](LABYRINTHIAN_CENARIO_M03.md) foram preparados depois desta amostra. A cadeia de reconstrução Fortress agora também recompõe esse novo laboratório separado, preservando Map022. Criaturas: nenhuma família ausente nos registros inventariados; configuração e distribuição MQ03 ainda pendentes.

Aguardam prévia agrupada: objetos de Fang Lair50733da; Lobo da Neve33024af; Golem de Gelo2b67f74; Warrior972d463; Wraitha4fdb26; Zumbica19a31; Trollc038b60; Golem de Ferroa324144; este cenário básico da Fortress. **Avaliações visuais adiadas; última fonte Pages registrada7798d590, sem nova publicação, tag ou release nesta entrega.** M02 permanece aberto, incluindo os15acessos de Stonekeep, auditoria geométrica restante de Fang Lair, teste da ilha, fonte de Rihad e M02-BAL.
