# M03 — Golem de Ferro: assets e consolidação de criaturas

01/12/2026. Base main `a537884`, feature `feature/m03-golem-ferro-assets`. Um exemplar de combate/deslocamento; **avaliação visual adiada para prévia agrupada**, sem aprovação presumida. M02 continua aberto; MQ03, mapas, distribuição e configuração definitiva permanecem pendentes.

## Identidade e dois registros

Leitura somente da instalação original, com leitores MIF/INF/CFA existentes: `41418704.MIF`, segundo nível100×100, `LABRNTH2.INF`, **flat42 → IRONGOLE.DFA → ITEM50 → índice18**. ACD.EXE confirma `Iron Golem` e `iron@.cfa`; arquivos efetivos **IRON1–6.CFA**, com12/8/8/8/8/3quadros. DFA é o vínculo lógico, não um arquivo a gerar.

Duas posições **MIF brutas, base zero: (92,10) e (33,33)**. X=índice%100; Y=parte inteira(índice/100). Não são posições adaptadas ou prova de acesso. [Recursos, hashes, dimensões e registros](arte/iron-golem-v01/sources.json). Foram reconferidos também os registros de Fortress of Ice, `42110737.MIF`/FORTI1–2, para a consolidação abaixo.

**Monsters/PDF9–10**, imagem renderizada da página10 e vistas CFA sustentam ferro cinza opaco em placas, torso arredondado, ombreiras curvas amplas, elmo pequeno com detalhe vermelho, juntas/encaixes escuros, caneleiras abertas em sino, pés escuros e **uma arma de corrente com esfera de espinhos**. IRON1/fases8–11 confirma a ação; IRON6 mostra ruptura luminosa do alto do corpo, terminando danificado/inativo. Não é humano em armadura nem recoloração do Golem de Gelo.

Comparação: Ice/ITEM48/índice16 tem corpo glacial contínuo, faixa facial azul, dedos de gelo e dissolução/derretimento; Iron/ITEM50/índice18 tem placas separadas, juntas e arma de corrente. Reaproveitados os contratos de animação/patrulha/combate, sala RAM, ferramentas e um patamar físico técnico, **preservando os PNGs e a identidade do Golem de Gelo**. Desgaste, modelagem dos materiais, detalhes finos de encaixes/dedos, câmera lateral/superior e intensidade contida da ruptura são interpretações dark fantasy. Os campos de escala originais320/340 não foram tratados como conversão direta para pixels MV. Extrações/imagens originais em `tmp/iron-golem` ignorado, fora do pacote; sem nova observação de gameplay DOS.

## Produção e reconstrução

| Uso | Arquivo / contrato |
| --- | --- |
| Mestre de combate | `art/masters/iron-golem-v01/battle-source.png` |
| Mestre de deslocamento | `art/masters/iron-golem-v01/walk-source.png` |
| Combate lateral | `img/enemies/Arena_Combat_iron_golem_v01.png`,1024×768; células256×192, apoio184; 4espera + 4ataque + 4dano + 4derrota; altura neutra108px |
| Mapa ortogonal | `img/characters/$Arena_iron_golem_walk_v01.png`,288×384; células96×96, apoio94; sul/oeste/leste/norte,3passadas reais por direção; maior extensão76px |

Movimento pesado com articulação de quadril/joelho/tornozelo, peso sobre pé plantado e contrapeso dos braços. Corrente/esfera acompanham a mesma mão nas fases e direções; espaço dedicado para extensão do ataque. Derrota adapta a ruptura de IRON6, **efeito visual sem ataque de fogo, dano em área ou nova mecânica**. Escala comum por mestre, apoio/âncoras, alfa real e margens verificados; sem deslocar pose estática para fingir passo.

`python tools/export-iron-golem.py`, depois `node tools/build-iron-golem.cjs`; gerador pai `node tools/build-rihad-arrival.cjs` recompõe o cadastro. A exportação reaproveita o isolamento por célula, mas conserva componentes significativos separados de corrente/esfera em todas as fases. O ataque do mestre excede a divisão uniforme: separação específica em79,5% da largura entre ataque estendido e recuperação mantém a esfera na pose correta, sem invadir o quadro seguinte. Coordenadas/partição registradas por exportação, sem repintar ou alterar o motor. Batalha voltada à direita, espelhada uma vez pelo consumidor; direções de mapa independentes.

[Prompts exatos, referências e ferramenta](arte/iron-golem-v01/generation.json) · [exportações/âncoras/hashes](arte/iron-golem-v01/exports.json) · [combate1:1](arte/iron-golem-v01/battle-scale.png) · [12poses](arte/iron-golem-v01/walk-scale.png) · [orientações/contraste](arte/iron-golem-v01/orientations-contrast.png). Fundos de pedra/sombra são diagnóstico, não um mapa/atlas definitivo de Labyrinthian; reavaliar o contexto final com MQ03.

## Características originais e parâmetros provisórios

Monsters/PDF9–10 e executável: Vida200–300, dano10–40, STR100/INT70/WIL70/AGI90/END90/PER50/SPD70/LUC50; EXP=Vida×65+15.000 (28.000–34.500);9% de16–160ouro. A wiki informa ausência de ataque à distância, imunidade a armas inferiores a **Mithril**, resistência a magias e recuperação de dano por magia de choque. Coeficientes não determinados nesta consulta; não importar a exceção dos punhos descrita para Ice sem evidência específica de Iron.

Piloto **somente RAM**, para comparação sob o patamar físico já usado no Golem de Gelo: Vida60, Mana0, ATQ12, DEF5, MAT0, MDF5, AGI9, SOR5 e acerto90%; ação física padrão. Isso não representa força original nem conversão de Vida200–300. **Nenhuma imunidade de armas, resistência mágica ou recuperação por choque aplicada**. Configuração MQ03 precisará avaliar materiais/contramedidas acessíveis, magias, evasão/atributos, recursos e recompensas antes da distribuição.

EXP0 e loot vazio são técnicos; **`campaign:null`** exige cadastro próprio, sem transferir os zeros do laboratório. Nenhum item, arma de inventário, status, fórmula ou inimigo anterior alterado.

## Acesso e verificação focal

`http://127.0.0.1:8774/` → **Testes / Debug → Combate → M03 · Golem de Ferro (RAM)**. `ArenaIronGolem.start/active`, `ArenaIronGolem.json`, Enemy18/Troop19, ID `technical.m03.iron-golem.01`, Map016 copiado em memória. Reutiliza Arena_Ghost/Continuação/Encontros/Combate/Persistência. Slots normais bloqueados; Guardar/Carregar teste somente RAM; sair restaura a fixture anterior. Saves pessoais, namespace, mapas e quests preservados.

`node tools/test-iron-golem.cjs`: abertura limpa no Chrome, três padrões nas quatro direções, patrulha/colisões, checkpoint de posição, contato único, quatro animações completas, ações/dano/custo únicos, vitória/retorno visível ao mapa, recibo técnico único e restauração da derrota. Game over em fixture separada; roteamento dos sete consumidores anteriores, perfil jogador sem hub, dados/mapas anteriores e reconstrução. [Resultados](evidencias/iron-golem-v01/resultado.json), [mapa](evidencias/iron-golem-v01/deslocamento.png), [combate](evidencias/iron-golem-v01/combate.png), [vídeo normal](evidencias/iron-golem-v01/deslocamento-combate-normal.webm). Captura nativa, RNG controlado para observação, sem acelerar animações ou reduzir Vida do inimigo.

Avaliação futura, sem exigir teste agora: observar as quatro direções, aproximar-se e combater; Guardar/Carregar teste após vitória conserva a derrota. Verificações técnicas não aprovam visual, balanceamento ou regras originais de campanha.

## Relação consolidada de criaturas preparadas para M03

Fonte operacional única: [inventário consolidado](FANG_CELAS_M02_06A.md#preparação-de-assets-do-m03--01122026). [Conferência de recursos/contagens, caminhos, dimensões e hashes dos PNGs](arte/iron-golem-v01/coverage.json).

- **Novos conjuntos M03, ambos os usos:** Lobo da Neve, Golem de Gelo, Warrior, Wraith, Zumbi, Troll e Golem de Ferro. Todos com avaliação visual adiada e configuração/distribuição de campanha pendentes.
- **Reuso de conjuntos M02, ambos os usos:** Goblin, Esqueleto, Ghoul, Lobo, Aranha, Hell Hound e Fantasma. Preservadas aprovações/ressalvas individuais; a disponibilidade não aprova nova configuração MQ03.
- **Warrior/Knight:** classes16/17, ITEM71/72 distintos,25/17registros em Fortress. Família humana PLT compartilhada, com reuso visual do exemplar espada/escudo de Warrior; não são uma classe única nem42assets novos. Cadastro, equipamento, atributos e recibos individuais continuam vinculados à configuração de MQ03, sem clonar PNGs por nome.

Cobertura delimitada: **Fortress of Ice:6tipos/5conjuntos visuais,174registros; Labyrinthian:12espécies/12conjuntos,134registros. União:15tipos/14conjuntos visuais**, todos com combate e deslocamento existentes, alfa transparente e arquivos conferidos. Não restam famílias ausentes nesses registros MAP1. São posições de fonte, não encontros implementados, prova de acesso, população aleatória ou censo de toda MQ03/retaliações. Novos mapas, personagens, materiais, regras e textos/ilustrações continuam dependentes próprios, sem iniciar outra produção por associação.

## Prévia agrupada pendente

Objetos de Fang Lair **50733da**, Lobo da Neve **33024af**, Golem de Gelo **2b67f74**, Warrior **972d463**, Wraith **a4fdb26**, Zumbi **ca19a31**, Troll **c038b60** e este Golem de Ferro. Última fonte pública registrada permanece7798d590. Para avaliar assets M03 na futura prévia técnica, habilitar intencionalmente o hub pela configuração existente; pacote de jogador continua com hub oculto. Nenhuma publicação Pages, tag ou release nesta entrega. **Avaliação visual adiada; M02 aberto e release dependente do fechamento.**
