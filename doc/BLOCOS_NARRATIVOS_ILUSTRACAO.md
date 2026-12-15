# Blocos narrativos que ainda precisam de ilustração própria (item 11 · REF07-A)

Estado: **organização para orientação do responsável**. Nenhuma imagem foi gerada e nenhum texto, dado ou interface foi alterado.

## Regras aplicadas

As regras vêm de [DIRECAO_DE_ARTE.md](DIRECAO_DE_ARTE.md#ilustrações-por-bloco--padrão-para-novas-gerações) e da [REF07-A](REFINAMENTOS_POS_INTEGRACAO_M01.md#ref07--refinamentos-futuros-da-narrativa):

- Cada bloco significativo tem imagem própria.
- Frases curtas, escolhas e respostas repetitivas reutilizam a composição do bloco correspondente.
- Antes de gerar, apresentar os blocos identificados e ordenados, com fontes e adaptações, e aguardar a orientação visual de cada um.
- Produzir uma ilustração por entrega, com avaliação antes da próxima.
- Nada de protagonista, mãos ou silhuetas do jogador, e nenhum spoiler de localização, solução ou ordem futura.
- Separar fato sustentado pela fonte de composição simbólica.

Fontes do levantamento:

- `data/ArenaNarrative.json`, `data/ArenaRiaVision.json`, `data/ArenaCourt.json` e `data/ArenaNPCDialogues.json`;
- o inventário textual de [CAMPANHA_PRINCIPAL.md](CAMPANHA_PRINCIPAL.md#inventário-textual), com sua coluna "Orientação visual";
- o planejamento da corte em [CORTE_RIHAD_M02_03D.md](CORTE_RIHAD_M02_03D.md#planejamento-visual-futuro--ref07).

## M01: sem pendência de bloco

| Blocos | Imagem atual | Situação |
| --- | --- | --- |
| I01–I05 (introdução) | `Arena_intro_I01…I05_r02`, uma por bloco | aprovadas; não reabrir |
| R01–R09 (primeiro sonho) | `Arena_intro_R01…R09_r02`, uma por bloco | aprovadas; não reabrir |
| F01 (encerramento da demo) | reutiliza `Arena_intro_R06_r02` | texto de versão, não narrativa original. **Decisão do responsável:** manter o reúso ou planejar imagem própria. Não proponho produção |

## MQ02: blocos significativos sem imagem própria

A ordem segue a campanha. As linhas operacionais (informante, estalajadeiro, placas, escolhas, rotas, "Comando" e "Opcional" do inventário) ficam sem ilustração própria.

| # | Bloco (IDs do inventário) | Apresentação atual | Fato sustentado | Cuidado e interpretação |
| --- | --- | --- | --- | --- |
| V1 | Visão de Ria, abertura (`MQ02.ria.01`) | piloto `Arena_MQ02_Ria_piloto_v01` | TEMPLATE #1500 | **piloto aprovado; mantém** |
| V2 | Cajado do Caos (`ria.02`) | piloto compartilhado | função do cajado em #1500 | conferir a aparência nas referências originais; não inventar forma canônica |
| V3 | Tharn divide o cajado em oito (`ria.03`) | piloto compartilhado | divisão narrada em #1500 | gesto e reconstituição são interpretação; identidade de Tharn a conferir (I05 evitou mostrá-lo) |
| V4 | Dispersão dos fragmentos (`ria.04`) | piloto compartilhado | fragmentos espalhados (#1500) | montagem sobre Tamriel é simbólica; não marcar destinos nem ordem |
| V5 | Fang Lair, lenda (`ria.05`) | piloto compartilhado | anões de Kragen e dragão (#1294) | Ria não sabe a localização; sem rota, coordenadas ou soluções reconhecíveis |
| V6 | Primeiro fragmento (`ria.06`) | piloto compartilhado | fragmento em Fang Lair (#1294) | objeto pode ser simbólico; sem sala, guardiões ou acesso |
| — | Despedida e advertência (`ria.07`, `ria.08`) | piloto compartilhado | #1294 | **proposta:** reutilizar o piloto de Ria, porque o foco é a própria Ria |
| C1 | Apresentação da rainha (`rihad.request.01`) | janela de mensagem, sem imagem | papel e pedido em #1315; nome na wiki local | raça, aparência e traje de Blubamka sem evidência específica; identidade regional é adaptação |
| C2 | Roubo do pergaminho e Stonekeep (`request.02`, `.03`) | sem imagem | acontecimento em #1315 | objeto e roubo só depois de conferir referências; não mostrar Fang Lair |
| C3 | Acordo e advertência (`request.04`, `request.accept`) | sem imagem | #1316 | rumor do Underking não deve aparecer como fato; não inventar a figura de Golthog |
| — | Recusa, nova oferta, pendência (`request.decline`, `.reoffer`, `.pending`) | sem imagem | #1317/#1318 | reutilizar C1 ou C3, como já planejado na corte |
| S1 | Pergaminho encontrado (`stonekeep.parchment.take`) | sem imagem | #1363 | objeto e fonte da ilha de Stonekeep; nenhuma pista legível de Fang Lair |
| C4 | Entrega e localização (`delivery.01`, `.02`) | sem imagem | #1319 | cortesão e pena; **não** desenhar mapa ou posição de Fang Lair |
| F1 | Chegada a Fang Lair (`fang.entry`) | sem imagem | PDF Fang Lair p.3 (registro primário da abertura ainda a localizar) | o portal do dragão exterior tem pendência própria de referência ([FANG_CELAS_M02_06A.md](FANG_CELAS_M02_06A.md)); depende dela |
| F2 | Sala das celas e portal que fala (`fang.cells.sight`, `.warning`, `.riddle`) | sem imagem | FANG1 TEXT5–10 | **não** indicar a cela correta, a chave dourada ou o conteúdo das celas |
| F3 | Enigma do nível inferior (`fang.lower.riddle`) | sem imagem | FANG2 TEXT0 | não mostrar a resposta (luva ou manopla). **Decisão do responsável:** imagem própria ou reúso de F2 (as duas são portas que falam) |
| F4 | Primeiro fragmento coletado (`fang.fragment.take`) | modo texto | #1371; CHAOS1.DFA / ITEM13 | forma do objeto conferível em CHAOS1.DFA; sem sugerir os outros sete |
| T1 | Retaliação de Tharn (`fang.retaliation.01`, `.02`) | sem imagem | #1392; PDF p.4 | identidade de Tharn exige referência; o gatilho fixo é adaptação; não mostrar o Servo como revelação além do texto |

Respostas curtas como `cells.wrong`, `cells.correct`, `cells.key` e `lower.answer` reutilizam a imagem do bloco a que pertencem.

**Saldo MQ02:** 5 imagens na visão (V2–V6), 4 na corte (C1–C4), 1 em Stonekeep (S1) e 4 ou 5 em Fang Lair (F1–F4, mais T1). São 14 ou 15, a decidir bloco a bloco.

## Dependências de apresentação

- A visão de Ria usa `Scene_ArenaNarrative`, que já aceita uma imagem por bloco. As imagens V2–V6 podem ser integradas só com dados, um bloco por entrega.
- A corte, Stonekeep e Fang Lair usam a janela de mensagem do mapa, sem área de ilustração. C1–T1 dependem também de uma entrega de interface própria, por exemplo a composição `backdrop` em avaliação no item 10 (`feature/qualidade-composicao-narrativa`). Essa entrega não está incluída aqui.
- Na corte, F1 e T1 também dependem de referências ainda não reunidas (Blubamka, portal do dragão, Tharn).

## M03–M10

Os momentos estão indexados em [CAMPANHA_PRINCIPAL.md](CAMPANHA_PRINCIPAL.md#m01-e-m03m10--índice-de-momentos), sem texto transcrito por bloco. Não é possível organizá-los por bloco antes da transcrição de cada marco. Ficam fora deste levantamento.

## Sugestão de início (não autorizada)

Pela regra de cadência, o primeiro passo seria o responsável orientar **um** bloco. O candidato de menor dependência é **V2 (Cajado do Caos)**:

- a cena já aceita imagem por bloco;
- o fato está em #1500;
- o piloto de Ria serve de referência de acabamento.

Antes, é preciso conferir a aparência do cajado nas referências originais. Nada será produzido sem essa orientação.
