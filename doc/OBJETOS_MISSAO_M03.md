# M03 — pequenos assets da Guilda e objetos de missão

02/12/2026. Base main `b3ea524`; feature `feature/m03-guilda-objetos-missao`. **Preparação visual/RAM**, sem coleta, itens novos no banco, serviços ou efeitos de MQ03. Avaliação visual adiada; M02 aberto e release dependente de seu fechamento. Sem Pages nesta entrega.

## Fontes e diferenças preservadas

Consulta somente de leitura dos MIF/INF e imagens instalados, reutilizando os leitores/extrações; **sem nova observação no DOS**. [Vínculos, textos identificadores, posições e hashes](arte/m03-small-assets-v01/sources.json). Extrações em `tmp/m03-small-assets`, ignorado e fora do pacote. Wiki local `Arena_Labyrinthian…pdf`: p.2–3 para a tabuleta, p.4–5 para as chaves e seus papéis. Não se deduz aparência pela cor do automapa.

| ID estável | Recurso e posição original | Asset / evidência versus adaptação |
| --- | --- | --- |
| `mq03.tablet` | Fortress N2 /42110737.MIF, FORTI2 flat101, TABLET.IMG/ITEM13, **(43,3)** | Novo: tabuleta cinza alongada e baixa, proporção próxima3,2:1. Desgaste/incisões não legíveis reinterpretam os pixels; nenhum mapa/solução inventado |
| `mq03.key.mogrus` | Labyrinthian N2 /41418704.MIF, LABRNTH2 flat5, KEY.IMG/ITEM1, **(10,12)** | **Chave de Diamante (Mogrus)**. Nome sustentado por TEXT0 e wiki; sprite dourado existente de M02 reutilizado |
| `mq03.key.kanen` | Mesmo nível/flat/recurso, **(84,92)** | **Chave de Safira (Kanen)**. Nome sustentado por TEXT1 e wiki. Mesmo KEY.IMG no cenário, sem diferença de gema/cor demonstrada; mesmo asset, IDs/nomes separados |
| `mq03.staff.fragment02` | Labyrinthian N1, LABRNTH1 flat47, CHAOS2.DFA/ITEM13, **(50,9)** | Novo: núcleo escuro estreito com travessas e chama vermelha. Difere do CHAOS1 dourado/prongado: não reutilizado como se fosse o mesmo fragmento |

**ITEM13 depende do INF**: tabuleta em FORTI2, fragmento em LABRNTH1; não é um ID universal do banco MV. O catálogo preparado tem **4objetos lógicos /3representações básicas /4ícones**, com duas chaves visualmente iguais conforme o recurso genérico. Nomes legíveis distinguem as chaves sem inventar joias canônicas. Os ícones usam a mesma arte dos sprites, como adaptação para o consumidor do projeto, não como reprodução comprovada da interface de inventário de1994.

## Guilda — aplicação confirmada

`MAGE5/MAGE.INF` CANDLE.DFA16×22/4quadros: quatro posições **(10,10),(12,10),(10,13),(12,13)** → MV **(21,18),(15,18),(21,27),(15,27)**. Novo objeto claro de apoio cinza alargado; material do apoio não foi identificado como canônico. A animação nativa3padrões adapta4quadros originais; suporte/base ancorados, contornos de chama diferentes, sem novo sistema de luz. Colisão só no tile da base; imagem/transparência/chama não ampliam o obstáculo. Piso/carpete permanecem transitáveis ao redor.

MU.SET#2 / MAP1`0x1d1d`: janela azul, grade dourada e moldura castanha, sem parede/friso incorporados. Aplicada nas **4células conectadas (15,13),(15,14),(9,17),(13,17)**, **6faces expostas** após espelhamento de X. Respeita projeção da parede e proporção própria. A quinta ocorrência exposta **(2,11)** olha para o nicho isolado(2,10), fora do crop: asset disponível, colocação/acesso não declarados concluídos. Não foi inventada conexão nem aplicado um símbolo de janela em todos os volumes internos que usam a textura.

Guild D recebe a janela somente no retângulo `[288,0,384,96)`; o resto dos pixels, Guild C e sprite/retrato de Thelen ficam intactos. Eventos antigos mantêm IDs/posições; quatro velas são acrescentadas ao final. [Guilda e planta](WINTERHOLD_GUILD_M03.md).

## Mestres, exportações e reconstrução

ImageGen integrado: mestres selecionados `art/masters/m03-small-assets-v01/guild.png` e `quest.png`. Primeira versão da Guilda com névoa indevida preservada em `guild-rejected-haze.png`, **não exportada**; correção direcionada, sem lote de variantes. [Prompts integrais, referências e decisões](arte/m03-small-assets-v01/generation.json).

- `img/characters/!$Arena_Guild_Candle_V01.png`:144×192, direção2,3quadros animados, demais linhas transparentes.
- `img/pictures/Arena_Guild_Window_MU2_V01.png`:96×96, módulo com alfa real, incluído no D da Guilda pelo exportador existente.
- `img/characters/!$Arena_M03_QuestObjects_V01.png`:144×192; direções2/4/6/8 selecionam tabuleta/Mogrus/Kanen/fragmento. Objetos estáticos repetem a pose; só fragmento tem3quadros de chama. Direção fixa, não são animações de caminhada.
- `img/pictures/Arena_M03_QuestIcons_V01.png`:256×64,4células64px. `picture/rect` é o formato já consumido por `Arena_Inventory.itemIcons`; **nenhum itemId foi alocado ou ligado ao inventário real** nesta preparação.

[Retângulos de origem, âncoras, tamanhos e hashes](arte/m03-small-assets-v01/exports.json). Bases das velas e núcleo do fragmento usam escala/âncora comuns, sem ajustar cada quadro pela extensão da chama. Chaves copiadas pixel a pixel da linha existente em `!$Arena_QuestObjects_V01`, sem modificar seu mestre/exportação. Não se embute piso, moldura de UI ou pedestal nos objetos.

Reconstruir: `python tools/export-m03-small-assets.py` → `python tools/export-winterhold-guild.py` → `node tools/build-winterhold-guild.cjs`. Consulta original opcional: `python tools/check-m03-small-sources.py`, com leitores locais em tmp; ausência deve falhar, sem defaults. Snapshot/fontes e mestres versionados permitem exportar/gerar sem acessar a instalação. Os pais Winterhold/Labyrinthian/Fortress/Rihad também reconstroem as colocações. `build-m03-object-preview.cjs` reaplica idempotentemente as pranchas após a cadeia, sem duplicar eventos/pontos.

## Inspeção e verificações

Servidor canônico **http://127.0.0.1:8774/**, `tools\arena-local.cmd start`. Pelo hub **Testes / Debug → Campanha e mapas**:

1. **M03 · Winterhold · exterior (RAM)** → porta da Guilda → Esc → **Velas CANDLE** e **Janela MU#2**. Circular, observar as quatro chamas e conversar com Thelen para conferir sua preservação.
2. **M03 · Fortress of Ice · materiais (RAM)** → Esc → **Objetos MQ03 · cenário e ícones, sem coleta**: tabuleta na prancha.
3. **M03 · Labyrinthian · materiais (RAM)** → mesmo ponto de inspeção: chaves e fragmento. Aproximar/Enter mostra identificação; não remove o objeto nem concede nada.

As pranchas são mostruários separados, **não as salas originais dos objetos**. Posições originais ficam nos descritores; sua futura colocação/coleta depende da geometria/quest MQ03. Ícones só aparecem na área da prancha, com nomes e aviso sem coleta. Nenhum novo comando no título/hub. Guardar/Carregar continua apenas RAM; slots pessoais bloqueados, F5 descarta a sessão e namespace inalterado.

`node tools/test-m03-small-assets.cjs`: Chrome158/contexto novo, hub/entrada reais; quatro ciclos de vela, bases pelos quatro lados, circulação adjacente, janela/colisão de parede e retrato/paginação de Thelen. Inspeções das4peças não alteram personagem/quest/recursos nem apagam eventos. RAM restaura posições/recursos; slots normais bloqueados/localStorage isolado intacto. **Seis caminhos de reconstrução** estáveis; guardas históricos admitem somente os novos eventos/pontos de prancha explicitamente identificados, mantendo comparação exata do restante ([5casos estáticos](evidencias/m03-small-assets-v01/historical-guards.json)); mapas de campanha, geometria, eventos antigos, portas e dados de Items/Inventory/quests/combate/loot preservados. [Resultado](evidencias/m03-small-assets-v01/resultado.json).

`python tools/preview-m03-small-assets.py`: reprodução dos PNGs/checksums,3quadros distintos das duas animações, base da vela e núcleo do fragmento estáveis; chaves exatamente iguais ao export M02; Guild D alterado só na janela; Thelen/Guild C inalterados. [Verificação](evidencias/m03-small-assets-v01/export-check.json), [comparação integrada](arte/m03-small-assets-v01/comparacao-integrada.png), [velas](evidencias/m03-small-assets-v01/quatro-velas.png), [janela](evidencias/m03-small-assets-v01/janela-lateral.png), [tabuleta](evidencias/m03-small-assets-v01/tabuleta.png), [chaves/fragmento](evidencias/m03-small-assets-v01/chaves-fragmento.png). Avaliação visual do responsável continua pendente, não inferida desses testes.

## Lacunas e próxima prévia

As lacunas **CANDLE/MU#2 e representações dos4objetos** estão atendidas neste recorte; não significam interior/dungeons completos. Restam variantes secundárias de painéis/frascos, nicho isolado, aplicação/cobertura urbana e população; na Fortress/Labyrinthian, módulos específicos/ornamentos/folhas/grades/escadas/overlays/objetos e geometrias/regras conforme seus inventários. As criaturas confirmadas já têm assets. Receber/coletar/consumir chaves, tabuleta e fragmento, condições de portas e recompensas ficam para MQ03 funcional. Ilustrações seguem blocos apresentados, orientação visual do responsável e uma por entrega.

Prévia acumulada: objetos de Fang Lair;7conjuntos novos de criaturas M03; cenários Fortress/Labyrinthian; exterior de Winterhold; Guilda/Thelen; **este complemento CANDLE/MU#2/objetos de missão**. Pages permanece na fonte registrada7798d590, sem nova publicação. M02 aberto, avaliação visual adiada e release pendente de seu fechamento.
