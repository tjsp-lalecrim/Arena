# Diretiva de mapas e objetos — ortogonal MV

## Arquitetura de quatro faces — aceite provisório

O responsável aprovou a perspectiva dea7661e9 e **aceitou provisoriamente85a9d80 com ressalvas**, autorizando aplicação gradual. [Campanha, abrangência e exceções](plugins/Arena_RihadDecor.md#arquitetura-gradual-na-campanha--26112026). Piso/soleira atravessam o vão num único plano horizontal de largura constante, escala/fase mundiais; não derivar sua máscara da projeçãoUV das paredes. Faces internas e batentes explicam a espessura fora da largura livre; lintel fica acima do personagem e apoios são fixos entre estados. Inspecionar planos com cores simples antes dos materiais. Cobertura1/face2 exige volume sólido independente3tiles; duas faces compartilhadas exigem2+1+2=5tiles. Não ocupar ruas/cômodos nem deslocar eventos para acomodar o módulo: registrar a exceção e preservar a solução funcional atual. Refino de perspectiva/acabamento tem registro único em REF08/QUALIDADE-01. Colisão da fonte continua pendente de confirmação específica.

## Cobertura completa e amostras

Aplicar o [escopo mínimo funcional vigente](MARCOS_DO_PROJETO.md#escopo-mínimo-funcional-vigente--decisão-de02112026): cidades/dungeons da campanha com mapas completos e encontros previstos, não apenas rota principal. Construir por setores pequenos com comparação original→MV, portas/conexões e inventário dos encontros; amostra aprovada não conclui o mapa. Eventos opcionais podem ser adiados sem apagar sua geometria. Não criar população infinita ou encontros aleatórios para preencher lacunas. Prioridade atual e dependências em BACKLOG_M02.md.

## Cidades: topologia original e recorte de eventos

Diretriz aprovada pelo responsável: preservar a estrutura dos mapas urbanos originais; nesta fase, acrescentar somente eventos necessários à campanha principal. Não substituir a topologia por um mapa pequeno genérico. Interiores dispensáveis podem permanecer inacessíveis, identificados como fora do recorte. Documentar fontes e adaptações. Rihad existente permanece provisória; sua cobertura original voltou à prioridade no BACKLOG_M02.md. Esta consolidação não altera o mapa.

## Descanso: pontos explícitos, não toda elevação

Repouso usa somente a lista autorizada de ArenaRecovery.json, com origem/apoio/acesso e exclusões documentados; sem inferir descanso de objetos decorativos ou gerar pontos proceduralmente. Plataformas adjacentes podem ter sprites/superfícies próprios: conferir na escala de jogo antes de agrupar interações. Preservar funções de quest, colisão e geometria; descanso não autoriza segurança absoluta ou nova regra de ameaças. Geradores recompõem os eventos configurados sem mudar IDs anteriores. Cobertura atual e exclusão da chave em [EXPANSAO_DESCANSO_M01.md](EXPANSAO_DESCANSO_M01.md).

Vigente desde M01-14 R03,27/10/2026. Complementa DIRECAO_DE_ARTE.md, GERACAO_DE_CENARIOS.md, DADOS_M01.md e os contratos em plugins/Arena_Dungeon.md. A planta e direção gráfica aprovadas não aprovam automaticamente encaixes. Fonte arquitetônica principal: Arena original; não converter para isometria para acomodar um objeto.

## Regras obrigatórias: grade e projeção

O projeto usa tile **48×48px**, confirmado no motor e em execução. Pixels de prints escalados pela janela não definem a unidade. Mundo superior ortogonal: eixos norte/sul e leste/oeste paralelos à grade; nenhuma transformação da planta em losangos. Luz superior esquerda e materiais aprovados devem se manter coerentes.

Decisão provisória para representação, sujeita a testes: cap/teto1tile, altura de face frontal2tiles, corredor3tiles livres. Preservar conectividade e exceções de largura/geometria necessárias ao original, registrando a adaptação em vez de ampliar tudo mecanicamente. As faces são projeção visual dentro de células sólidas; não aumentam colisão ou fecham caminhos. Laterais opacas usam borda superior ortogonal, conforme arquitetura existente. No vão de porta não se cria um cap sólido sobre piso: o teto real dos blocos vizinhos permanece intacto. Nunca usar uma imagem com parede/terreno incorporado para compensar falta de geometria.

## Conceitos que não são intercambiáveis

| Conceito | Contrato verificável |
|---|---|
| Posição lógica | Coordenada original/adaptada do elemento, estável na origem; guardar separadamente de adaptações de decoração |
| Área ocupada | Retângulo de apoio no mundo; pode ter várias células, sem implicar bloqueio de todas |
| Área bloqueada | Flags/eventos nativos; deve ser definida explicitamente, nunca pelo tamanho da imagem |
| Interação | Célula e gatilho acessível por lado permitido; não depender de pixels transparentes do sprite |
| Extensão visual | Canvas, pixels opacos, margem, âncora, camada e eventual projeção acima do apoio |

Aplicação vigente em Rihad: [cadastro de bases e montagem das placas](plugins/Arena_RihadDecor.md). Cadastrar a base por família/ocorrência antes de compilar; copas, toldos, tecidos e louça não recebem bloqueio pelo retângulo da imagem. Usar o gerador canônico e manter reservado o tile transparente da máscara. Preservar o ponto lógico da identificação quando ajustar a projeção visual da placa.

**Correção de26/11 — Rihad:** conferir a união dos pixels da bacia/pedestal contra a base física, separadamente da margem transparente e do ponto lógico. Se a âncora projetar a base entre tiles, registrar deslocamento visual comum à família e testar todas as aproximações, incluindo clique. Oclusão usa profundidade do apoio: personagem ao norte atrás, ao sul à frente; não prioridade fixa acima para compensar colisão. [Fonte e evidências](plugins/Arena_RihadDecor.md#fonte-e-seções-de-entrada--26112026).

O ponto de apoio nativo de um evento `(x,y)` é `((x+0,5)×48,(y+1)×48)`. Prefixo `!` evita deslocamento adicional6px; `$` identifica folha única3colunas×4direções. Recortar uma fonte uma única vez é permitido; recortar/recentralizar cada quadro de animação de forma independente é proibido. Preservar os masters e a transformação técnica.

## Categorias e camadas

| Categoria | Canvas/apoio | Camada e bloqueio |
|---|---|---|
| Tesouro/chave | célula48×48, apoio inferior central; tesouro alvo44px de largura e pelo menos30px de altura visível, margem2px; preservar proporção | abaixo do jogador, through; interação nativa no ponto de piso |
| Plataforma baixa independente |144×144 cobrindo3×3, laje até140px com bordas transparentes, sem parede traseira | camada1 abaixo do personagem; piso nativo por baixo; não bloquear novas células |
| Decoração de parede |96×96, apoio inferior central; pixels opacos dentro de face frontal existente | abaixo do jogador, sobre área sólida; nunca em void, teto ou caminho |
| Porta frontal norte/sul | canvas144×144; primeiro tile vertical transparente; folha na face inferior96px; dobradiças locais fixas x4/x140 | prioridade normal; quadro fechado bloqueia seção transversal3tiles, aberto libera as mesmas células |
| Porta lateral leste/oeste | mesmo canvas; componente realmente visto de cima, borda8px×136px; dobradiças locais(72,4)/(72,140) |136px é **profundidade do vão na planta**, não altura de parede. Não desenhar uma face96px inclinada para simular isometria |

Os encaixes devem usar geometria do mapa como moldura. Componentes de porta não incluem jambas de pedra, piso ou teto. A animação pode projetar/rotacionar a folha em torno de dobradiça fixa; não transladar evento ou redimensionar o conjunto. Norte/sul usam componentes de frente/verso; leste/oeste usam componentes próprios superiores, nunca a imagem frontal girada. Diagonal momentânea de folha durante giro no plano não altera a projeção ortogonal do cenário.

**Entradas urbanas ocultas pela projeção:** inspecionar teto, face, vão, moldura, folha e soleira como conjunto, com legendas de proximidade ocultas. Folha sobre cap plano ou faixa isolada não identifica arquitetura suficiente. Em Rihad, fachadas norte/laterais usam corte local explícito, duas fileiras de face e recuo/soleira orientados ao acesso. A montagem recorta-se às células sólidas existentes; não cria passagem, serviço ou piso. Preservar coordenada lógica/lado acessível; o corte é convenção gráfica do projeto, não nova evidência da planta original. Validar primeiro frente/leste/oeste e então a montagem equivalente. Não aplicar essa exceção a portas animadas de dungeon nem girar quadros para simular outra orientação. [Compilador e limites](plugins/Arena_RihadDecor.md#fonte-e-seções-de-entrada--26112026).

Objetos de piso só em regiões de piso/plataforma autorizadas. Uma célula sólida não é, sozinha, uma face de parede válida. O compilador deve comprovar que a extensão da decoração coincide com as duas fileiras de face desenhadas e que há área aberta abaixo. Se a projeção original exigir adaptação, registrar posição lógica original, face visual escolhida, distância e motivo. Resolver por uma regra de busca/atribuição única e sem sobreposição, não por remendos locais. Se não houver face válida dentro do limite, falhar a compilação e registrar a lacuna.

## Oclusão e animação

Não desenhar cap opaco sobre um vão aberto. Em porta aberta, o centro do vão deve ser transparente. Exceção documentada: estrutura realmente suspensa, com piso e folga sustentados pelas fontes, pode usar cobertura visual independente e transparência localizada enquanto o jogador está embaixo. [Stonekeep A2/B2](STONEKEEP_M02_04.md#acessos-a2b2--fechaduras-e-ligação-seca) explicita nove células secas, sem alterar flags globais ou generalizar para paredes sobre água. Partes fechadas podem ocultar apenas conforme apoio/profundidade coerentes; não corrigir desaparecimento ativando through. Decoração de parede deve ficar confinada à massa sólida; plataforma e tesouro abaixo dos pés. Testar a figura completa nas aproximações e na travessia, não apenas o ponto lógico; validar pixels no renderizador usado, não somente a propriedade de opacidade.

Fechamento recusado enquanto jogador ou evento não-through ocupa envelope de giro. Collider bloqueado até o fim da abertura; volta a bloquear no início do fechamento aceito. Todos os quadros têm mesmo canvas/escala/âncora. Comparar pixels da dobradiça e posição da moldura, além de conferir se os quadros são diferentes. Água: A1 próprio e periódico; natação exclusivamente na região marcada, preservando flags nativas, bordas, obstáculos e veículos. Não gastar/recuperar Vigor em exploração.

## Água sob estruturas — regra de construção por evidência

Não confundir FLOR aquático com passagem: MAP1/altura/espessura/apoios podem continuar bloqueando. Registrar coordenada original, camada de piso e volume superior separadamente. Primeiro conferir wiki/planta/dados e, quando viável, travessia no original. Distinguir fato observado, interpretação de formato e incerteza; uma regra confirmada em outra dungeon não prova cada ocorrência local.

Somente onde a folga/conectividade estiver comprovada, compilar água transitável na lista explícita e estrutura em sobreposição visual independente, preservando bordas/apoios sólidos, acesso dos dois lados e uma entrada/saída legível. Isso é exceção documentada à oclusão de passagens, não liberação global de paredes/água nem `through` no jogador. Testar camadas e travessia nos dois sentidos; manter natação/recurso/veículos existentes. Não introduzir mergulho, oxigênio ou teclas por associação.

Se a evidência não resolver a folga, conservar o candidato como **geometria provisória**, sem inventar abertura/fechamento definitivo. Continuar o trabalho independente quando houver caminho original aberto sustentado pelos dados; se for a única conexão, registrar a dependência concreta antes de fixá-la. Aprendizado aplicado e limites do A1 oeste em [Stonekeep](STONEKEEP_M02_04.md#a1-oeste--ligação-aberta-e-dois-ghouls). Nenhum underpass foi implementado nessa entrega: quatro blocos seguem candidatos não resolvidos, não referência aprovada de colisão.

**Aplicação delimitada A3/C3 de Stonekeep (13/12/2026):** a releitura de FLOR/MAP1 identificou duas cadeias contínuas de água inferior entre margens vazias, sob paredes comuns de bytes iguais, não volumes elevados. O [contrato de autoria](mapas/STONEKEEP_ACESSOS_FINAIS_M02.json) enumera os13registros e o gerador abre somente39tiles de seção contínua, preservando a cobertura superior e os apoios laterais. A cobertura visual fica parcialmente recortada para revelar a rota; a água usa a natação atual. Trata-se da adaptação desses registros à grade, sem travessia DOS observada. Não generalizar para os quatro blocos elevados de A1, outras paredes sobre água ou diagonais; manter separadas a evidência de camada, a interpretação espacial e a adaptação.

## Critérios de validação pertinentes à alteração

1. Ver um caso frontal e um lateral, ambos pelos dois lados, incluindo aberto, intermediário, fechado e travessia real.
2. Ver o mesmo objeto de descanso isolado e junto de uma parede, sem alvenaria falsa; tesouro na escala real; canto/margem de água.
3. Submeter a amostra à avaliação antes de expandir ocorrências, conforme o fluxo de DIRECAO_DE_ARTE.md; não produzir um lote de padrão novo ainda não aprovado na mesma entrega. Na expansão autorizada, auditar posições/camadas alteradas e registrar adaptações.
4. Salvar/carregar, incluindo portas e água; testar navegação e colisão nativas. Quando houver alteração de gerador, conferir sua saída pertinente para garantir que não desfaz o ajuste; não regenerar tudo em uma revisão sem esse risco.
5. Verificar no navegador desktop e validar os dados/geradores pertinentes. **Editor opcional**, compatibilidade não obrigatória pela decisão de02/11/2026 em DESENVOLVIMENTO_E_VERSIONAMENTO.md. Registrar uso do editor se ocorrer, sem exigir autoria como bloqueio ou atribuir teste físico mobile. Não apagar evidências históricas.

Recortes de revisão, linhas e rótulos pertencem somente às pranchas. Prompts devem fornecer apenas referências efetivamente usadas; prints de defeitos não são modelos de resultado. Assets com falhas permanecem em revisão até avaliação do responsável.

## Aprovação do mapa e ressalva futura — 27/10/2026

Resultado visual/estrutura da R03 no estado disponívelb194b44 aprovados pelo responsável. Não regenerar os assets aprovados nesta rodada. Portas laterais têm orientação e formato corretos; futuramente avaliar espessura aparente, contraste e legibilidade, preservando âncoras, moldura, animação, projeção e colisão. Sem mudança implementada. A ressalva não bloqueia o próximo backlog; a pendência de autoria no editor é separada. Evidência/escopo em APROVACAO_MAPA_M01_14.md.

## Integração R02

O Shift Gate mantém seus tiles de parede e arte; a ativação cobre o piso de aproximação3×2, sem abrir colisão nas paredes. Contatos são acrescentados sem renumerar fontes existentes e são reconstruídos em saves antigos. Não usar through no jogador para contornar acesso. Ratos/goblins usam imagens nativas de caminhada, pés/pivôs independentes da área de colisão. As ressalvas de legibilidade das portas laterais e a investigação de custos originais da natação continuam futuras; Vigor aquático permanece inalterado.

## Origem das correções

Corrigir também geradores/configurações que produzem coordenadas, encaixes, colisões, camadas ou animações; remendo apenas no output não encerra a correção. Não alterar planta ou assets aprovados para mascarar erro de integração. Anatomia, caminhada de participantes e armas seguem DIRECAO_DE_ARTE.md; não duplicar esses contratos aqui. Ressalvas aceitas e melhorias futuras permanecem no registro de aprovação existente e em REFINAMENTOS_POS_INTEGRACAO_M01.md, sem obrigação de regenerar agora.
