# M03 — Lobo da Neve: assets e exemplar RAM

01/12/2026. Preparação autorizada enquanto a avaliação manual do M02 está adiada. **Não inicia MQ03**, mapas ou distribuição de encontros. Avaliação visual adiada para prévia agrupada, sem aprovação presumida. Objetos M02 estão integrados em main `a3d6afa`; continuam os15acessos de Stonekeep, geometria/funções de Fang Lair, fonte e M02-BAL da [revisão](BACKLOG_M02.md).

## Identidade e fontes

**Snow Wolf → Lobo da Neve**, nomenclatura solicitada pelo responsável. Leitura somente do original instalado: `ACD.EXE`, tabela de nomes em0x36DBE e animações em0x3E7FF, índice4 = `Snow Wolf` / `swolf0@.cfa`. Decodificados os seis `SWOLF01–06.CFA` de GLOBAL.BSA com PAL.COL e o leitor RLE/lookup existente. [Recursos, dimensões, hashes e limitações](arte/snow-wolf-v01/sources.json). Extrações/contatos originais ficam em tmp ignorado, nunca no pacote distribuído. Não houve nova observação DOS ou levantamento de posições de Fortress of Ice.

Wiki local **Fortress of Ice**, PDF1–3: Snow Wolves e Ice Golems nos dois níveis, Warriors/cavaleiros da caravana no primeiro, lobos comuns e Hell Hounds no segundo. **Monsters**, PDF18–19: Vida15–30, dano1–12, EXP=Vida×10+150 e **Ice Bolt como conjurador de nível6**; loot incerto. Guia de Labyrinthian/PDF2 confirma o perigo da magia de gelo e a necessidade de avaliar recursos/proteção. Não importar a cadência em tempo real como número de ataques por turno.

O original mostra pelagem branca/cinza-azulada, olhos azuis, corpo longo, rufo/ombros fortes, focinho escuro, cauda baixa e quadros de magia na boca. A nova pintura dá volume ao pelo de inverno, patas mais robustas e uma silhueta clara própria; **não recolore o lobo comum aprovado**. Projeção superior, simplificação para mapa e interpolação dos movimentos são adaptações artísticas. Sem armadura, variante ou característica de outros jogos.

## Arte e contratos

Dois mestres do mesmo exemplar: `art/masters/snow-wolf-v01/battle-source.png` e `walk-source.png`. O mestre de batalha e as vistas originais foram fornecidos à geração da caminhada. [Prompts/referências realmente fornecidas](arte/snow-wolf-v01/generation.json).

- Batalha lateral:16desenhos em4×4, espera/ataque/dano/derrota, quatro fases reais por ação. Atlas `Arena_Combat_snow_wolf_v01`,768×512, células192×128, apoio120. Fonte voltada à direita; espelhamento único do consumidor a faz olhar para o jogador.
- Mapa:12desenhos em3×4, sul/oeste/leste/norte, três passadas distintas por direção. `$Arena_snow_wolf_walk_v01`,192×256, células64×64, apoio62. Mesma densidade em todos os quadros; não estica vistas longitudinais, não simula passo movendo uma pose estática.
- Alfa real preservado; o exportador descarta apenas franjas desconectadas muito fracas, recorta e empacota sem repintar, substituir fases ou deformar anatomia. Limites e hashes em [exports.json](arte/snow-wolf-v01/exports.json). [Batalha1:1](arte/snow-wolf-v01/battle-scale.png) · [caminhada1:1](arte/snow-wolf-v01/walk-scale.png).

Reconstrução: `python tools/export-snow-wolf.py`; `node tools/build-snow-wolf.cjs`; gerador pai `node tools/build-rihad-arrival.cjs` recompõe o catálogo ao final. Inimigos/tropas anteriores, fórmulas, mapas e fontes de campanha preservados. Sem alteração no motor MV.

## Configuração exclusivamente técnica

Enemy12/Troop13, Vida30/Mana0, ATQ9/DEF3/MAT0/MDF4/AGI13/SOR5, HIT90%, **Atacar nativo**. Vida usa o limite superior informado; ataque/mobilidade ficam ligeiramente acima do lobo comum na escala já existente. São parâmetros de inspeção, não balanceamento aprovado de M03. EXP/ouro/drops0 **só no piloto**, `campaign:null`; nenhuma posição de campanha usa Enemy12. Loot desconhecido não é ausência canônica de loot.

**Ainda a avaliar na configuração de MQ03:** Ice Bolt, ação/animação mágica, Mana/ritmo de uso, proteção contra frio, EXP/loot e progressão. O ataque físico do piloto não declara fidelidade funcional completa ao conjurador original. Não acrescenta resistência, doença ou nova fórmula por associação.

## Acesso e evidência

**http://127.0.0.1:8774/ → Testes / Debug → Combate → M03 · Lobo da Neve (RAM).** Um exemplar na sala de inspeção Map016 existente, região4/raio3/intervalo90, com parede e água para testar limites. Observar, aproximar para contato, vencer ou voltar pelo menu RAM ao título; nova entrada reinicia. **Guardar/Carregar teste** só em RAM; slots e backups pessoais bloqueados. Fechar/recarregar a página perde a sessão. O hub continua explícito e desabilitado no perfil de jogador.

`Arena_Ghost` compartilhou seu preparador RAM entre Fantasma e Lobo da Neve; a entrega posterior do Golem de Gelo acrescenta um terceiro consumidor concreto, selecionando configurações separadas. Mantém `ArenaGhost.start/active`, acrescenta `ArenaSnowWolf.start/active`, sem clonar o laboratório ou registrar área de MQ03 no catálogo da campanha. A fixture reutiliza o contexto técnico existente de MQ02; isso não avança qualquer quest real. [Módulo](plugins/Arena_Ghost.md).

[Verificação focal](evidencias/snow-wolf-v01/resultado.json), `node tools/test-snow-wolf.cjs`: boot/hub e isolamento; três padrões nas quatro direções com movimento nativo, patrulha/colisão; contato único, quatro animações completas, impacto/custo único; vitória/retorno, recibo vazio único e retomada RAM; derrota/game over em fixture separada, roteamento anterior do Fantasma preservado, perfil jogador sem entrada técnica. Reconstrução pelo pai e preservação dos dados de MQ01/MQ02 verificadas. Nenhum teste manual, de balanceamento, editor ou smartphone inferido.

[Vídeo em velocidade normal](evidencias/snow-wolf-v01/patrulha-combate-normal.webm) · [patrulha](evidencias/snow-wolf-v01/patrulha.png) · [combate](evidencias/snow-wolf-v01/combate.png). Direções demonstradas com passos nativos, seguidas de patrulha natural e contato por teclado; RNG0,5 na luta para conferir ações, sem acelerar animações ou reduzir Vida no vídeo. O caso de derrota usa separadamente um personagem sintético com1Vida. Avaliação artística e funcional do responsável permanece adiada.

**Atualização posterior:** o [Golem de Gelo](GOLEM_DE_GELO_M03.md) recebeu preparação autorizada enquanto a avaliação visual segue adiada. Antes da próxima espécie, conferir Warriors/cavaleiros contra os registros originais do mapa e suas próprias referências. Não distribuir encontros pelo texto geral da wiki nem trocar Wraith por Fantasma apenas por ambos serem espectrais. [Próximos conjuntos no inventário existente](FANG_CELAS_M02_06A.md#preparação-de-assets-do-m03--01122026). Pages e release não foram publicados por esta entrega.
