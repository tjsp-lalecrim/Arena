## Trio regional Redguard — vigente

`Arena_ArchitectureLab`: [protótipo RAM de paredes/entradas em quatro planos](plugins/Arena_ArchitectureLab.md). Após DebugHub/Continuation; Map019/020, Tileset12 próprio e configuração técnica. Sem renderização/controles em mapas da campanha; avaliação visual pendente antes de qualquer adoção nas380entradas.

Arena_Rihad0.5.0: responsável da pousada, guarda e moradora em eventos nativos; retratos no apresentador existente e caminhada nativa somente para a civil. Configuração/gerador e reapresentação de saves antigos sem novo namespace. [Contrato](plugins/Arena_Rihad.md), [fontes/arte/testes](CHEGADA_RIHAD_M02_03A.md#trio-regional-redguard--23112026). Avaliação visual agrupada pendente; nenhum retrabalho automático de Blubamka/informante.

## Informante de Rihad — apresentação vigente

Arena_Rihad0.4.0 e Arena_Court0.1.1: conjunto próprio no evento1, retrato opcional no apresentador existente e reapresentação de saves antigos, sem novo plugin/namespace. [Contrato](plugins/Arena_Rihad.md), [arte e evidências](CHEGADA_RIHAD_M02_03A.md#informante-v01--23112026). Avaliação visual agrupada pendente; não alterar a visão aprovada ou seus futuros blocos ilustrados.

## Mapa mundial e viagem de campanha — vigente

Arena_WorldMap0.3.0 após os provedores de campanha: menu/tecla M, nove províncias e273 localidades nomeadas, listas alfabéticas, indisponíveis desabilitados, estados/motivos textuais e símbolos distintos, serviço comum ao portão. Destinos de quest preservam sigilo até descoberta. Consulta em interiores, sem contornar saída/Tharn. Dados vetoriais/estado versionado, namespace web preservado. [Contrato, fontes e validação](plugins/Arena_WorldMap.md).

## Homem-lagarto M02 — caminhada e exemplar RAM

Arena_LizardPatrol0.1.0: Enemy3/Troop3/batalha R03 preservados;12poses, uma área de inspeção privada no Map016 reutilizado. Sem distribuição de campanha; EXP/loot normais restaurados fora do contexto. [Contrato](plugins/Arena_LizardPatrol.md), [fontes/arte/testes](HOMEM_LAGARTO_M02.md).

## Orc M02 — piloto de batalha RAM

Arena_Orc0.2.0: Enemy7/Troop8/batalha aprovada preservados; doze poses e um exemplar de patrulha Map016/RAM, contrato de área somente na sessão. Reutiliza preparo, encontros, combate, isolamento e hub. Sem distribuição dos seis B2/recompensas de campanha. [Contrato](plugins/Arena_Orc.md), [fontes/arte/testes](ORC_M02.md).

## Acessos de Stonekeep — consumidor explícito Map015

Arena_StonekeepAccess0.3.0 após Arena_StonekeepWhole: fechaduras comuns verificadas, ação de força determinística adaptada, estado A/B nativo e coberturas visuais locais do corredor seco e das duas passagens inferiores de água A3/C3. Sem chaves fictícias, flags globais alteradas, novo namespace ou alterações no motor/MQ01. [Contrato e diferenças do original](plugins/Arena_StonekeepAccess.md). Contagens históricas abaixo não substituem js/plugins.js.

## Ghoul M02 — piloto de batalha

Arena_Ghoul0.2.0 após Arena_DebugHub: um encontro de ilha e dois acessos RAM pela API do hub, sem comando adicional no título. Enemy5/Troop6 e batalha aprovada intactos; caminhada nova, recompensas de campanha explícitas e tabela vazia por instância somente na antiga batalha técnica. Sem doença/grupo. Pequeno seletor ArenaLoot.tableForEnemy mantém um único pipeline de concessão. [Contrato](plugins/Arena_Ghoul.md), [fontes/arte/testes](GHOUL_M02.md). Contagens anteriores abaixo são históricas; consultar js/plugins.js para a lista real.

## Hub técnico M02 — estado vigente

Arena_DebugHub0.1.0 após os provedores existentes: registro central de22 acessos, título com uma entrada técnica, sem copiar fixtures. Configuração explícita e perfil jogador desabilitado no empacotamento; namespace e regras de salvamento anteriores intactos. [Contrato, inventário, caminhos e verificações](plugins/Arena_DebugHub.md). Formato MV canônico e registros anteriores preservados. Contagens abaixo são históricas.

## Stonekeep M02-04 — estado vigente

Arena_Stonekeep0.1.0 acrescentado após43 registros anteriores integralmente preservados (total44). [Configuração/API/dependências](plugins/Arena_Stonekeep.md): rota real, fonte existente vinculada, fixture RAM e natação compartilhada. Arena_Dungeon ganha seleção de natação por mapa, mantendo configuração/portas MQ01. Sem plugin externo, motor, namespace ou consumidor de recursos novo. [Recorte/evidências/limites](STONEKEEP_M02_04.md). Descrições anteriores de destino ausente são históricas.

## Corte de Rihad M02-03D — estado vigente

Arena_Court0.1.0 acrescenta um registro, total43;42 anteriores mantêm nomes, ordem, status e parâmetros no formato canônico MV. Usa mensagens/choices/transferências nativas e núcleos existentes, sem dependência externa ou namespace de save novo. Configuração separada dos textos/posições, aceitação idempotente e destino somente lógico. [API/contratos](plugins/Arena_Court.md), [fontes/roteiro](CORTE_RIHAD_M02_03D.md). Contagens/ausência de corte abaixo são históricas.

## Visão de Ria M02-03C — estado vigente

Arena_RiaVision0.1.0 acrescenta um registro (42 no total). Arena_Narrative0.3.0 compartilha cena/paginação com um provedor MQ02; API state()/schema2 de MQ01 intactos. Namespace novo arenaMQ02Narrative v1, mesma raiz/web arena:m01:save-v1; somente adaptador de repouso validado, sem consumidor de recursos adicional. [Contrato/dependências](plugins/Arena_RiaVision.md), [textos/arte/14 verificações](VISAO_RIA_M02_03C.md). Sem vozes, corte, batalhas novas ou dependências externas.

## Arredores M02-03B — estado vigente

Arena_Rihad0.2.0 reutiliza Arena_Encounters sem clonagem/alteração: perfil rihad.outskirts, acesso/retorno fixos e fixture nível1 opcional no laboratório existente. Registro permanece41 entradas, nomes/ordem/status/parâmetros preservados; somente descrição da versão própria atualizada. Sem novas imagens, fórmula, prêmios paralelos ou namespace. [Roteiro/contratos](ARREDORES_RIHAD_M02_03B.md).

## Chegada M02-03A — estado vigente

Arena_Rihad0.1.0 acrescentado como41º registro; Arena_Continuation0.2.0 aceita destino registrado e confirmação de campanha. Nomes/ordem/status/parâmetros dos40 anteriores preservados. Arena_Recovery reconhece authorizedRefuge sem mudar os pontos MQ01. Nenhum motor, namespace web ou consumidor de recursos novo. [Plugin](plugins/Arena_Rihad.md), [contratos de continuação](plugins/Arena_Continuation.md), [amostra/evidências](CHEGADA_RIHAD_M02_03A.md). Contagens/ausência de destino nos registros abaixo são históricas.

## Configurações M02-02B — quest/área

MV_CampaignConfig e Arena_CampaignConfig0.1.0, após os38 anteriores preservados (total40). ArenaCampaign.json contém contratos MQ02 sem vínculos de item/mapa; seletores contextuais e fontes/recibos isolados integram os adaptadores existentes sem cloná-los. Sem novo namespace de save, dependência externa, mapa ou ativação de campanha. [APIs/contratos](plugins/Arena_CampaignConfig.md), [resultados](CONFIGURACOES_M02_02B.md).

## Continuidade M02-02A — técnica isolada

MV_ChapterContinuation0.1.0 e Arena_Continuation0.1.0 adicionados após Arena_Attributes;38 registros canônicos,36 anteriores preservados. Núcleo puro sem IDs de Arena, adaptador/laboratório com destino configurável em mapa existente e namespace interno arenaContinuation v1. Sem dependência externa, novo consumidor de recursos ou mudança no prefixo web. [API/parâmetro/hooks](plugins/Arena_Continuation.md), [roteiro/evidências](CONTINUIDADE_M02_02A.md). Campanha mantém o fim M01; autoria MV/manual do responsável pendentes.

## Acesso de campanha aos atributos — R02

Arena_Attributes0.2.0 e integração opcional Arena_Inventory0.3.1: Inventário → Atributos, rascunho de lote sem comandos de laboratório. Núcleo/configuração/namespace e36 registros preservados; descrição do registro próprio atualizada no formato canônico. [Contrato e dependências](plugins/Arena_Attributes.md). Sem plugin externo, novos assets ou redesenho dos outros menus.

## Núcleo de atributos — M01-20

MV_AttributePoints0.1.0 (regras puras) e Arena_Attributes0.1.0 (dados/persistência/hooks/laboratório) acrescentados após Arena_BalanceLab;36 registros,34 anteriores integralmente preservados. Configuração ArenaAttributes.json e namespace arenaAttributes v1. Sem dependência externa, motor/asset novo ou mudança do prefixo web. [Funcionalidades, parâmetros e dependências](plugins/Arena_Attributes.md). UI definitiva futura.

## Piloto E05 — M01-20

Arena_BalanceLab0.1.0 acrescentado como registro34, após os33 anteriores preservados. Experimento exclusivamente técnico autorizado; fórmula/pontos/conjuntos virtuais sem save e sem efeito de campanha. Dependências/hooks/API em [plugins/Arena_BalanceLab.md](plugins/Arena_BalanceLab.md); roteiro/evidências em [PILOTO_E05_M01_20.md](PILOTO_E05_M01_20.md). Sem plugin externo, assets novos ou alteração do motor. Contagens anteriores abaixo são históricas.

## Preparação M01-19 — armazenamento web

MV_WebStorageNamespace0.1.0 carregado antes de Arena_Runtime, com `Namespace=arena:m01:save-v1`. Total33 registros canônicos;32 anteriores preservados integralmente. Sem dependência externa ou alteração do motor/conteúdo das partidas. Fonte principal de configuração, ordem, política de compatibilidade e testes: [plugins/MV_WebStorageNamespace.md](plugins/MV_WebStorageNamespace.md). Contagens anteriores abaixo são históricas.

## Integração M01-18

M01-18 adiciona MV_NarrativePages0.1.0 e Arena_Narrative0.1.0 após os30 registros preservados (total32), dados ArenaNarrative.json e namespace arenaNarrative v1. Sem plugin externo, alteração de motor ou nova arte. Documentação em plugins/Arena_Narrative.md e NARRATIVA_M01_18.md.

## M01-17 R03

Arena_Recovery0.3.0 acrescenta proteção de entrada de poções somente no menu, configuração menuIntervalMs500 e estado transitório Game_Temp. Mesmos30 registros canônicos; sem consumidor, cooldown de combate ou dados persistentes novos. Arena_Inventory0.3.0/barras aprovadas inalterados. Ver plugins/Arena_Recovery.md e PROTECAO_POCOES_M01_17_R03.md.

## M01-17 R02

Arena_Inventory0.3.0: quadro existente com barras e atributos, apresentação transitória240ms; Arena_Recovery0.2.0: sucesso sem mensagem redundante. Somente código de apresentação alterado; mesmos30 registros/parâmetros no formato canônico, sem dependência externa, namespace de save ou consumidor novo. Documentação em plugins/ e REVISAO_FEEDBACK_POCOES_M01_17_R02.md.

## Integração M01-17

M01-17: Arena_Recovery0.1.0 após os29 registros preservados (total30), configuração ArenaRecovery.json. Uso direto de poções, autorização de descanso e guard de execução; nenhum consumidor duplicado ou novo save. Documentação em plugins/Arena_Recovery.md.

# Criação e documentação de plugins

Estado atual M01-12 R02: Arena_Inventory0.2.0 refina slots/ícones e modal comparativo sem alterar APIs/save ou dados;20 registros no formato canônico,18 anteriores preservados; novos MV_EquipmentTransaction e Arena_Inventory. Sem dependência externa/Battlespire. Documentação dos dois em doc/plugins e relatório INVENTARIO_E_EQUIPAMENTOS_M01_12.md.

M01-10 R02: MV_MotionTimeline0.1.0 (núcleo puro) e Arena_BattleMotion0.2.0 (configuração/integração), após Arena_Battle. Sem consumidores novos de recursos/efeitos ou plugins externos.16 registros canônicos,14 anteriores preservados. Documentos individuais em plugins/; perfil R02 só piloto Bretã/rato, legacyR01 explicitamente separado. REVISAO_COMBATE_M01_10_R02.md contém vídeos/testes/limites; autoria no editor continua pendente.

Atualização M01-10 R01: Arena_Battle0.1.0 após Arena_Abilities/Arena_Resources. Configuração ArenaBattle.json,14 registros canônicos com os13 anteriores preservados. Sem consumidores duplicados de Vigor/Mana, plugin externo ou alteração de motor. Documentação em plugins/Arena_Battle.md; aliases genéricos de ação explícitos, perfis ausentes geram erro. Batalha real no Map007; autoria no editor desta versão pendente, separada do Chrome. M01-09 integrado em develop782ebc8.

## Estado operacional M01-09

Novos MV_AbilityRules0.1.0 (núcleo puro), Arena_Abilities0.1.0 (equipamento/execução/livros) e Arena_AbilityLab0.1.0 (cenário técnico), nessa ordem após os dez registros existentes. Documentos individuais em plugins/. Sem dependências externas ou outro consumidor de ArenaVigorCost; usa Arena_Resources. Livro usa uma transação própria, mantendo aprendizado/inventário nativos. Sem alterar engine/arte/Community_Basic. Configuração de conteúdo em ArenaAbilities.json, não no núcleo genérico.

## Diretrizes confirmadas

Cada plugin criado deve ter sua funcionalidade e suas dependências documentadas. Buscar implementações reutilizáveis em outros projetos, separando comportamento genérico de conteúdo específico de Arena.

## Autoria dos plugins

Os plugins utilizados no projeto devem ser desenvolvidos pelo Codex. Não adotar plugins prontos de terceiros como dependências da solução. Avaliações anteriores que citam plugins externos passam a valer somente como referências técnicas de viabilidade, sem recomendação de instalação ou compra.

Implementar código próprio a partir dos requisitos do projeto e das interfaces do motor. Não copiar ou reempacotar um plugin externo e apresentá-lo como autoria do Codex. Separar a lógica reutilizável de configurações, textos e dados específicos de Arena, mantendo a documentação e a validação exigidas neste guia.

O Community_Basic foi encontrado ativo na inspeção inicial e é uma pendência de adequação à nova diretriz, não uma exceção aprovada. Antes de removê-lo, inventariar os parâmetros e efeitos utilizados; se necessários, substituí-los por solução própria desenvolvida pelo Codex. Validar a equivalência e só então desativar a dependência. Nenhum plugin foi removido ou substituído por esta atualização documental.

Esta diretriz trata de plugins do projeto; não exige reescrever o código nativo do RPG Maker MV.

## Reutilização

Antes de criar um plugin, verificar os recursos do motor e os plugins existentes, delimitando a necessidade e a responsabilidade da nova implementação. Evitar dependências desnecessárias e dividir plugins por responsabilidades coesas, sem criar uma estrutura genérica maior do que a necessidade real.

Disponibilizar por configuração os valores que variam entre projetos, como referências a assets, identificadores do banco de dados, textos e ajustes de apresentação. Não embutir nomes, IDs ou regras de Arena na lógica reutilizável quando puderem ser fornecidos por configuração ou por uma integração separada.

Manter claros os pontos de integração, as alterações no comportamento do motor e as interações entre plugins. A reutilização deve ser demonstrável em uma configuração mínima, sem depender implicitamente dos arquivos ou dados exclusivos deste jogo.

## Documentação por plugin

Manter um documento em `doc/plugins/` para cada plugin criado, com o mesmo nome-base do arquivo JavaScript. Essa pasta deve ser criada quando houver o primeiro plugin documentado. Manter as instruções relevantes também na ajuda exibida pelo gerenciador de plugins.

Cada documento deve conter:

- Nome, arquivo, versão, objetivo e funcionalidades oferecidas.
- Versão do RPG Maker usada na validação; não declarar compatibilidade com versões não verificadas.
- Dependências obrigatórias e opcionais, versões verificadas e ordem de carregamento. Se não houver dependências externas, declarar explicitamente.
- Instalação, ativação e configuração mínima de exemplo.
- Parâmetros, valores padrão e formatos aceitos.
- Comandos, campos de notas e outros pontos de integração, quando existirem.
- Assets e registros de dados necessários, com formatos e convenções utilizados.
- Relação com outros plugins, conflitos conhecidos e alterações em classes ou métodos do motor.
- Efeitos em partidas salvas, persistência, migração e desativação, quando aplicáveis.
- Limitações, verificações realizadas, resultados e problemas conhecidos.
- Histórico de mudanças e instruções para reaproveitar o plugin em outro projeto.

Para dependências desconhecidas ou compatibilidade ainda não testada, registrar a pendência. Não declarar ausência de conflitos sem verificação.

## Critérios de conclusão

A implementação e sua documentação devem descrever o mesmo comportamento. Validar o uso principal, a configuração mínima e o tratamento de dependências ausentes ou configurações inválidas quando aplicável. Verificar a execução na combinação de plugins utilizada pelo projeto.

Para sustentar a reutilização, verificar o plugin em um cenário mínimo sem conteúdo exclusivo de Arena ou registrar explicitamente o que ainda impede essa validação. Atualizar a documentação junto com alterações de funcionalidade, parâmetros ou dependências.

Os critérios acima orientam as features. Os plugins e evidências implementados são documentados em doc/plugins/ e relacionados a seguir.

## Implementação M01-05

MV_StateStore 0.1.0 é o núcleo reutilizável sem conteúdo Arena; Arena_Persistence 0.1.0 é a camada de contratos/IDs específica do jogo. Ambos são próprios e documentados em doc/plugins/. Carregar o núcleo antes do consumidor, após os plugins atuais. Ausência da dependência gera erro explícito. js/plugins.js conserva a estrutura canônica do editor; Community_Basic permanece off. Os testes no navegador não confirmam gerenciador/salvamento no editor após a inclusão dos novos plugins.

Atualização M01-06 R04: Arena_ArtPreview0.2.0 adiciona galeria Map003 mantendo histórica Map002, carrega perfis de conteúdo em ArenaArtSamples.json e usa rato/Ria aprovados. Documentação de parâmetros, ordem, persistência e limites em `plugins/Arena_ArtPreview.md`; estado e evidências em `arte/INTEGRACAO_R04.md`. Sem plugins externos ou alterações internas no MV.

Atualização R05: Arena_ArtPreview0.2.1 melhora legendas da galeria atual no ramo mobile; não muda contratos de save ou assets. Documentação em plugins/Arena_ArtPreview.md. Prioridade de fontes originais e inventário prévio às16 combinações em arte/FIDELIDADE_E_VALIDACAO_R05.md.

## M01-07

MV_CharacterRules0.2.0 (funções puras, sem IDs/estado) e Arena_CharacterCreation0.2.0 (UI, conteúdo e hooks de identidade/bônus P01–P08 R05), após persistência/galeria. Documentação em plugins/MV_CharacterRules.md e plugins/Arena_CharacterCreation.md. MV_StateStore ganhou consulta hasOperation sem alterar schema. Sem plugins externos. Catálogo canônico preservado e lido/salvo pelo editor; evidências históricas m01-07-editor.json e fechamento R05.

## M01-08

MV_ResourceProgression0.1.0 (núcleo puro) e Arena_Resources0.1.0 (configuração específica, máximos/escolhas/Vigor, poções, descanso e interface mínima), nessa ordem ao final após Arena_CharacterCreation. Configuração em ArenaProgression.json; namespace arenaResources v1, sem espelhar HP/MP atuais. Documentos individuais em plugins/. Técnicas seguem indisponíveis até M01-09; Map005 é diagnóstico isolado. Community_Basic permanece OFF. Evidências técnicas e de autoria separadas em evidencias/m01-08/.


## M01-10 R03

Arena_BattleMotion0.3.0 amplia a cobertura para16 identidades/3 inimigos; actionMotion por inimigo, sem novo plugin ou consumidor de custos. MV_MotionTimeline permanece inalterado. Documentação em plugins/Arena_BattleMotion.md e EXPANSAO_COMBATE_M01_10_R03.md. R02 aprovado preservado. Autoria MV abrir/gerenciador/salvar/reabrir executada, separada do navegador; playtest visual NW.js/A56 e manual das variantes pendentes.


## M01-11

MV_BattleSlots0.1.0 e Arena_BattleUI0.1.0, nessa ordem após Arena_BattleMotion, sem plugins externos. Geometria pura separada de configuração/conteúdo Arena; cartões, referências battle.1–8 pelo contrato existente, revalidação sem novo consumidor de custos. Documentação em plugins/MV_BattleSlots.md e plugins/Arena_BattleUI.md; evidências e limites em INTERFACE_BATALHA_M01_11.md.


## M01-11 R02

Arena_BattleUI0.2.0 refina composição/visibilidade, indicadores e tema local de batalha, sem novo plugin/registro/dependência ou consumidor de custos. Proteção de canvas em janela menor por extensão, sem editar motor. Ler plugins/Arena_BattleUI.md e REVISAO_INTERFACE_M01_11_R02.md. Interface ainda em avaliação visual.


## Integração M01-12

MV_EquipmentTransaction0.1.0 (puro/sem IDs) e Arena_Inventory0.1.0 (adaptador/Scene/renderizador), após Arena_BattleUI. Sem dependências externas. Nova exportação ArenaBattleUI.theme reaproveita o acabamento existente. Contratos, configuração e limites em plugins/MV_EquipmentTransaction.md, plugins/Arena_Inventory.md e INVENTARIO_E_EQUIPAMENTOS_M01_12.md.


## Integração M01-13

M01-13:22 registros canônicos,20 anteriores preservados; após Arena_Inventory, MV_LootRules0.1.0 e Arena_Loot0.1.0. Sem plugins externos. Arena_Inventory exporta drawItemIcon para reutilizar o mesmo desenho e reconhece malha rara por mapeamento de material; Arena_Persistence adiciona getter sourceStatus sem mudar fonte/etapas/recibos. Docs individuais em plugins/ e LOOT_M01_13.md.


## Atualização M01-14

M01-14: Arena_Dungeon0.1.0 ao fim dos23 registros,22 anteriores integralmente preservados. Config ArenaDungeon.json; entrada técnica/portas nativas, sem schema novo ou código do original. Documentação em plugins/Arena_Dungeon.md. Validação do novo mapa no editor ainda pendente; formato canônico/UTF8 e referências auditados separadamente.


Arena_Dungeon atualizado0.2.0 em M01-14 R02: portas3estados/4vistas, águaA1/natação delimitada, prévias de objetos e migração de eventos R01. Configuração/API/dependências em plugins/Arena_Dungeon.md. Sem dependências externas nem novo consumidor de recursos.

Arena_Dungeon0.3.0/R03: montagem ortogonal/âncoras invariantes e revisão3 de geometria; ver plugins/Arena_Dungeon.md. Nenhum novo registro em plugins.js.

## M01-15 — patrulha e encontros

MV_EncounterRules0.1.0 (núcleo puro) seguido de Arena_Encounters0.1.0 (após Arena_Dungeon/combate/loot/movimentos). Config ArenaEncounters.json; contratos enemies/areas existentes, sem dependência externa. Documentação em plugins/Arena_Encounters.md. Não há novo consumidor de recursos, concessor de loot ou conclusão de quest automática.

## M01-16 — quests

MV_QuestRules0.1.0 e Arena_Quests0.1.0 após Arena_Encounters e dependências anteriores. Config ArenaQuests.json; guia plugins/Arena_Quests.md. Arena_Loot recebe somente claimContainer(id,table), reutilizando settlement existente e recibo por origem. Sem outro consumidor de itens/recompensas e sem dependências externas.

## Diário M01-16 R02

MV_JournalModel0.1.0 (modelo de leitura/quebra de linhas) e Arena_QuestJournal0.2.0 (cena/painéis/input/reflow) após Arena_Quests. Arena_Quests mantém os consumidores de progressão, apenas delegando openJournal ao plugin de apresentação. Dados visuais separados em ArenaQuestJournal.json, sem quests fictícias distribuídas. Guide plugins/Arena_QuestJournal.md.


## Integração M01-18 R02 — alterações vigentes

Nenhum plugin externo ou registro adicional:32 registros de js/plugins.js preservados no formato do editor. Arena_Narrative0.2 usa momentos ilustrados/schema2 e persistência v2; Arena_Quests0.2 liga fontes/contatos à apresentação; Arena_Loot0.2 permite piso opcional exclusivo de recipientes; Arena_Encounters0.2 usa caminhadas nativas; Arena_BattleMotion0.4 alterna planos da arma por pose. Criação e inventário reconhecem células variáveis mantendo as identidades e materiais. Parâmetros novos são dados JSON, não alterações internas do motor. Consultar páginas dos plugins e REVISAO_INTEGRACAO_M01_18_R02.md para contratos, testes e limites.

## Stonekeep — esqueleto de batalha V01

Arena_Skeleton0.1.0 após Arena_Stonekeep e dependências Battle/Motion/Abilities/Loot. Config ArenaSkeleton.json; resistência limitada ao novo inimigo e acesso RAM, sem recurso/consumo duplicado. [Guia](plugins/Arena_Skeleton.md) e [cobertura realmente entregue](SKELETON_M02.md).

## M02-05 — entrega do pergaminho

Arena_CourtDelivery0.1.0 após Arena_DebugHub/Court/Stonekeep: extensão focal da conversa, consumo/recibo/progresso existentes e acesso RAM centralizado. Sem prêmio ou viagem a mapa ausente. [Guia e dependências](plugins/Arena_CourtDelivery.md). Formato canônico do registro preservado.

## Stonekeep — lobo comum de batalha V01

Arena_Wolf0.1.0 depois de Arena_DebugHub/Ghoul e núcleos existentes; Enemy6/Troop7, ArenaWolf.json e acesso RAM centralizado. Sem caminhada/mapa ou recompensas de campanha. [Guia e dependências](plugins/Arena_Wolf.md), [cobertura/limites](LOBO_M02.md).

**Atualização do lobo0.2:** um evento em Stonekeep, folha direcional própria e dois acessos RAM. EXP25/tabela de campanha explícitos; instância técnica da batalha direta continua0EXP/loot. Demais sistemas/arte aprovados inalterados. [Contrato](plugins/Arena_Wolf.md).

## Fang Lair — celas M02-06A

Arena_FangCells0.1.0 após CourtDelivery e núcleos existentes: Map013, chave importante8, enigma e recibo do portal, acesso RAM pelo hub. Sem novo motor de quest ou encontros simulados; aranhas/arte local ainda pendentes. [Contrato](plugins/Arena_FangCells.md), [fontes/limites/evidências](FANG_CELAS_M02_06A.md).

## Prova Stonekeep274 — isolada

Arena_StonekeepRuntimeProof0.1.0 após FangCells/DebugHub: Map014, HUD/comandos, carga sintética0/60/180, natação registrada pelas APIs existentes e checkpoint em sessionStorage separado. Sem patch de limite/motor ou novo consumidor de combate. Contratos, reconstrução, medições e limites em [PROVA_MAPA_UNICO_STONEKEEP.md](PROVA_MAPA_UNICO_STONEKEEP.md).

## Minotauro de Stonekeep — exemplar RAM

Arena_Minotaur0.1.0: combate e patrulha do mesmo exemplar; sala Map016 selecionada só em memória, sem distribuir os oito encontros ou configurar recompensas de campanha. [Contrato/dependências](plugins/Arena_Minotaur.md), [arte/fontes/verificações](MINOTAURO_M02.md).

## Aranha de Stonekeep — exemplar RAM

Arena_Spider0.2.0: um exemplar de batalha/patrulha, Enemy9/Troop10, área privada em Map016 só em memória. Um encontro real C1 sul, demais19ainda ausentes; recompensas de campanha separadas dos dois laboratórios0EXP/loot. Sem efeitos novos ou reuso em Fang Lair. [Contrato](plugins/Arena_Spider.md), [fontes/arte/verificações](ARANHA_M02.md).
# Módulo de diálogos locais

`Arena_NPCDialogues` após os adaptadores de campanha, dados `ArenaNPCDialogues.json`; [contrato, fontes e dependências](plugins/Arena_NPCDialogues.md). Reutiliza apresentação de ArenaCourt, sem substituir Arena_Narrative/MV_NarrativePages.

`Arena_RihadDirections` após Arena_NPCDialogues: [Onde fica…?, rotas e indicação cancelável](plugins/Arena_RihadDirections.md). Dados separados, entradas reais, sem descoberta/efeito de quest; a montagem visual de frames existentes continua no módulo Rihad.

`Arena_RihadDecor` após Arena_RihadDirections: [bases físicas, placas, seções de entrada e retomada segura](plugins/Arena_RihadDecor.md). Colisão nativa compilada, âncora explícita das fontes, montagem arquitetônica com assets existentes; sem retângulos de imagem como obstáculo ou alteração de quest.

`MV_ArchitecturePlanes` → `Arena_RihadArchitecture` → `Arena_RihadDecor`: geometria compartilhada do protótipo, seções urbanas compiladas e montagem/colisão anterior. [Contratos, limites e reconstrução](plugins/Arena_RihadDecor.md#arquitetura-gradual-na-campanha--26112026). `Arena_ArchitectureLab` usa o mesmo núcleo e permanece condicionado ao hub de desenvolvimento; sem nova disponibilidade pública de debug.
## Ilha de lava de Fang Lair

Arena_FangLava0.1.0: item11, provisão determinística, proteção persistente local e seis fontes no Map017; integra-se aos núcleos de itens, estado, encontros e loot. Sem imunidade de combate ou timer. [Configuração, ordem, API e regressão](plugins/Arena_FangCells.md#ilha-de-lava-na-campanha-30112026).
