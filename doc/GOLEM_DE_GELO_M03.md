# M03 — Golem de Gelo: assets e exemplar RAM

01/12/2026. Base main `98f0271`, feature `feature/m03-golem-gelo-assets`. Produção de um exemplar autorizada, **avaliação visual adiada**, sem aprovação presumida do Lobo da Neve ou deste conjunto. M02 permanece aberto; esta entrega não implementa MQ03, mapas ou distribuição de encontros.

## Referências e identidade

Leitura somente da instalação original: `ACD.EXE`, índice16 da tabela em0x36DBE = **Ice Golem**, padrão de animação em0x3E7FF = **ice@.cfa**. Conferidos **ICE1–6.CFA**, seus12/8/8/8/8/3quadros e PAL.COL usando os leitores RLE/lookup existentes. [Recursos, dimensões e hashes](arte/ice-golem-v01/sources.json). `ICE.CFA`, sem dígito, também foi consultado: contém uma sequência separada de solo/efeito; sua função não foi assumida como um ataque da criatura. Nenhuma chama ou projétil foi importado. Extrações e imagens originais permanecem em tmp ignorado, fora do pacote. Não houve nova observação de gameplay DOS nem levantamento de posições do M03.

O original sustenta o humanoide cinza/prateado, ombros largos com cobertura baixa e saliente, cabeça arredondada encaixada no tronco, faixa azul dos olhos/ridge facial, braços longos com dedos afilados de gelo, cintura menor e pés largos. A arte nova preserva esses identificadores; não substitui a criatura por um colosso genérico de cristais cianos, robô ou homem de neve. Facetas, gelo opaco/nublado com bordas frias, textura de geada, separação dos planos e projeção superior são **interpretações artísticas**. Os reflexos cinzentos do original não são tratados como prova de vestuário metálico.

Referências locais: **Monsters PDF8–9**, **Fortress of Ice PDF1–3** e **Labyrinthian PDF2**. A wiki confirma a espécie na Fortress of Ice; isso não distribui encontros por inferência. [Prompts e papéis das referências](arte/ice-golem-v01/generation.json): vistas originais para identidade, Minotauro apenas para acabamento lateral/escala, Lobo da Neve apenas para formato/câmera de mapa. O novo mestre de batalha foi fornecido à geração de deslocamento.

## Produção e exportação

Um conjunto, dois mestres: `art/masters/ice-golem-v01/battle-source.png` e `walk-source.png`.

| Uso | Exportação / contrato |
| --- | --- |
| Combate lateral | `img/enemies/Arena_Combat_ice_golem_v01.png`,896×640; células224×160, apoio152.16poses reais:4espera,4ataque,4dano,4derrota. Altura neutra100px; uma densidade por mestre. Fonte à direita, espelhada uma vez pelo consumidor |
| Deslocamento ortogonal | `img/characters/$Arena_ice_golem_walk_v01.png`,240×384; células80×96, apoio94.12poses: sul/oeste/leste/norte, três passadas distintas por direção. Maior extensão76px, sem deformar vistas ou simular movimento por translação |

Passos plantados, transferência de peso e articulação de pernas/braços dão leitura de massa; ataque é uma pancada física com preparação e recuperação. A derrota cede e termina em gelo baixo/derretimento, adaptando a sequência original ICE6. Não há arma, roupa, variante, magia nova ou habilidade implícita por efeito visual. Alfa real, margens e escala comum verificados; o exportador apenas descarta franjas muito fracas, recorta e empacota com o componente existente, sem pintar correções ou substituir fases.

[Exportações/âncoras/hashes](arte/ice-golem-v01/exports.json) · [batalha1:1](arte/ice-golem-v01/battle-scale.png) · [12poses de mapa](arte/ice-golem-v01/walk-scale.png) · [folha comparativa das orientações](arte/ice-golem-v01/orientations-contrast.png). Os fundos claros da folha são **valores de diagnóstico para neve/gelo**, não uma alegação de teste em atlas ou mapa definitivo de M03 ainda inexistente. Corpo opaco e planos/contornos cinza-azulados mantêm a silhueta distinta desses fundos; reavaliar no contexto real ao integrar o mapa.

Reconstrução: `python tools/export-ice-golem.py`, `node tools/build-ice-golem.cjs`; gerador pai `node tools/build-rihad-arrival.cjs` repõe o catálogo ao final. Não altera os PNGs aprovados, os outros inimigos, fórmulas, mapas ou a base do motor.

## Características originais — separadas do piloto

| Fonte / característica | Tratamento nesta entrega / decisão futura |
| --- | --- |
| Monsters/PDF8: sem ataque à distância; armas inferiores a **Elven** não causam dano, mas punhos podem causar. PDF9 resume imunidade a armas mundanas; guia da Fortress recomenda ao menos **Elvish** | **Não implementado no piloto.** Conferir os materiais e a disponibilidade da arma, a exceção desarmada e o menor contrato de imunidade antes da distribuição MQ03; não converter em imunidade geral a todo dano físico nem exigir arma ausente |
| Resistência ao frio e vulnerabilidade ao fogo, PDF9 | Registradas, **nenhum multiplicador aplicado ou inventado**. Números e ações relevantes serão avaliados com MQ03 |
| Vida150–200; dano10–35; AGI85/SPD50 e alta evasão mencionada | Não são conversão direta dos parâmetros MV. Animação pesada não comprova AGI baixa; a evasão original não foi reproduzida por associação |
| EXP=Vida×55+10.000 (18.250–21.000);9% de14–140ouro | Informação de fonte, não recompensa de campanha cadastrada. EXP/ouro/itens0 no RAM, `campaign:null`; não transferir esses zeros como configuração definitiva |

**Parâmetros de inspeção:** Enemy13/Troop14, Vida60/Mana0, ATQ12/DEF5/MAT0/MDF5/AGI9/SOR5 e HIT90%. Reutilizam o exemplar de Minotauro já existente como referência numérica para observar um corpo grande; **a arte e a identidade não são reutilizadas do Minotauro**. Uma ação física nativa, sem imunidade, resistência, vulnerabilidade ou alteração da fórmula. Não representam aprovação de balanceamento ou combate fiel de MQ03.

## Acesso técnico e validação

**http://127.0.0.1:8774/ → Testes / Debug → Combate → M03 · Golem de Gelo (RAM).** Um exemplar na sala Map016 existente; região4/raio3/intervalo120 e `animationWait16`, sem nova área de campanha. Base física nativa de um tile, separada da extensão visual; a distribuição futura deverá respeitar a folga dos corredores. Observar, aproximar-se para contato e usar o menu existente para Guardar/Carregar teste ou voltar ao título. Nova entrada reinicia; fechar/recarregar perde a sessão RAM. Slots, backups pessoais e namespace preservados. Perfil de jogador continua sem hub.

O preparador compartilhado em `Arena_Ghost` ganhou somente o terceiro consumidor concreto `ArenaIceGolem.start/active`, mantendo os acessos do Fantasma/Lobo da Neve. Dados separados em `ArenaIceGolem.json`; evento de inspeção copiado em memória, sem alterar Map016 no disco ou cadastrar MQ03. [Módulo e contratos](plugins/Arena_Ghost.md).

[Verificações focais](evidencias/ice-golem-v01/resultado.json), `node tools/test-ice-golem.cjs`: abertura real Chrome158 e navegação do hub; quatro direções/três padrões, colisões e patrulha; contato/trava única; quatro movimentos de batalha completos, impacto/custo único, vitória/retorno; derrota/game over em fixture separada; checkpoint RAM/restauração de derrota/recibo, sem recompensas repetidas. Roteamento dos dois exemplares anteriores e EXP100 do Fantasma fora do RAM preservados; modo jogador oculta o hub. Gerador pai recompõe dados estáveis, sem alterar MQ01/MQ02, mapas ou inimigos anteriores. Não foram repetidos campanha, matriz de personagens ou testes manuais.

[Vídeo em velocidade normal](evidencias/ice-golem-v01/deslocamento-combate-normal.webm) · [mapa](evidencias/ice-golem-v01/deslocamento.png) · [combate](evidencias/ice-golem-v01/combate.png). Canvas nativo30fps: demonstração por passos nativos, patrulha natural, contato por teclado e comandos normais; RNG0,5 para conferir os impactos. Sem reduzir a Vida do inimigo ou acelerar a gravação. Um personagem sintético com1Vida serve apenas à verificação separada da derrota. Inspeção e métricas técnicas não aprovam esteticamente o conjunto.

## Acumulado para a próxima prévia agrupada

- **M02:** objetos das salas de Fang Lair `50733da`, promovidos em `a3d6afa`;19representações, três suportes ainda dependentes de geometria, função de EQUIPMEN ainda incerta.
- **M03:** Lobo da Neve `33024af`, promovido em `98f0271`; combate/deslocamento RAM, Ice Bolt e distribuição pendentes.
- **M03:** Golem de Gelo desta feature; combate/deslocamento RAM, regras originais/configuração/distribuição pendentes.

Última prévia registrada: fonte7798d590, conforme [Pages](PAGES_INFRA.md); **esta tarefa não publica Pages**, tag ou GitHub Release. Avaliação visual dos três conjuntos permanece adiada. M02 continua aberto pelos requisitos e testes da revisão de fechamento. MQ03 aguarda implementação funcional; próximo conjunto a conferir é Warriors/cavaleiros, sem produção automática ou inferência de classe/equipamento. [Inventário operacional existente](FANG_CELAS_M02_06A.md#preparação-de-assets-do-m03--01122026).
