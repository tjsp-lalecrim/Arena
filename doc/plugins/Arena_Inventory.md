## Comparação e confirmação de equipamentos — 0.3.2

Recorte de qualidade atribuído pelo Análise/PO, branch `feature/qualidade-comparacao-equipamentos`, origem develop 776fd71. **Verificado tecnicamente; aprovação visual do responsável pendente.** Integração pelo Codex principal.

- **Apresentação:** janela Comparison (784×536) e Confirm (784×64) no canvas 816×624. Cartões Atual/Selecionado com ícone, nome e slot; slot vazio explícito; Efeitos em duas linhas com rolagem (↑↓, roda ou toque/clique no texto); tabela Atributo/Atual/Após equipar/Variação (Após remover, na remoção) com ▲ +N, ▼ −N e 0; HP/MP separados dos seis atributos. Nomes longos quebram em até três linhas. Note permanece somente texto.
- **Entrada:** a tecla que abre precisa ser solta antes de confirmar; ponteiro aguarda 250 ms para ignorar duplo clique. Enter/Esc agem uma vez por pressionamento na grade, nos slots e na confirmação. Antes, segurar Enter por 700 ms equipava a peça e segurar Esc por 900 ms saía do inventário.
- **Foco:** cancelar ou confirmar devolve o foco à janela de origem: cartão ou, se a prévia abriu direto pelo slot, o slot (`offer(slot,ref,origin)`, terceiro argumento opcional).
- **Preservado:** preview, validate, exchange, MV_EquipmentTransaction, restrições, aparência, itens, poções, arrasto e save. Confirmação de livros/itens usa a mesma janela maior, com o texto anterior.

Reprodução: servir esta árvore; título → Inventário técnico → escolher peça. Teste: `ARENA_URL=http://127.0.0.1:<porta>/ node tools/test-equipment-comparison.cjs` (Playwright e Chrome, contextos descartáveis). Capturas antes/depois em 816×624 e 640×520 e [resultado](../evidencias/qualidade-comparacao-equipamentos/resultado.json) em `doc/evidencias/qualidade-comparacao-equipamentos/`.

Pendente: avaliação visual do responsável e dispositivo físico. test-inventory-touch.cjs já excedia o tempo de espera na base 776fd71 e continua assim; o toque desta janela foi coberto por emulação no teste novo. validate-inventory.cjs também já falhava na base (espera 23 registros de plugins; há 70).

## Acesso funcional aos atributos — 0.3.1

Integração opcional de Arena_Attributes0.2.0: opção Atributos (saldo) na faixa Inventário/Equipamentos/Voltar existente, sem comando extra no menu principal ou alteração da transação de itens/equipamento. Ao retornar, saldo e atributos são relidos; soltura protege a navegação de retorno. [Contrato e roteiro únicos](Arena_Attributes.md#aprovação-do-laboratório-e-acesso-funcional-r02). Não implementa a simplificação futura dos menus ou o refinamento visual definitivo.

## R02 M01-17 — Arena_Inventory0.3.0

Somente Stats e descrição de seleção foram alterados. Quadro336×200 preservado, barras Vida/Mana/Vigor em três linhas, seis atributos em duas colunas e material. Remove miniaturas desse quadro, preservando appearance(map/battle), ícones, comparação, equipamentos, drag/drop e consumo nativo. Fontes existentes mantidas. Os números vêm de ArenaResources.snapshot e mudam imediatamente; preenchimento interpola por240ms com Date.now. Mudança de destino parte do preenchimento atual, sem fila/timers/callbacks; redução se apresenta imediatamente. Entrada na cena inicia nas quantidades reais, sem animação de0. Estado gráfico _resourceBars pertence somente à janela e não é persistido. Não altera ator, máximos, TP ou APIs de recuperação.

Descrições não repetem a quantidade já mostrada no slot. Confirmações necessárias/proteções não mudaram. Painel redesenha ao mudar dados/atributos/equipamentos ou durante transição; permanece navegável. Validação: test-potion-feedback, test-recovery-small e regressões M01-17 R02. Documentos abaixo de versão0.2 são históricos quando divergirem. Sem parâmetros/configuração de balanceamento novos; js/plugins.js mantém integralmente os registros existentes.

## Integração M01-17

M01-17: Arena_Recovery opcionalmente estende onContentOk para uso direto exclusivo das poções2/3/4. Reutiliza commit e Scene_ItemBase existentes; confirmações de equipamento/livro permanecem. Menu base/código deste plugin não foram reescritos. As descrições históricas de confirmação de poções abaixo foram superadas por essa integração.

# Arena_Inventory0.2.0

Codex, após **Arena_BattleUI e MV_EquipmentTransaction**. Dependências reais: APIs ArenaCharacterCreation, ArenaPersistence, ArenaAbilities, ArenaResources/ArenaBattleMotion e fluxo nativo MV. Sem plugins externos/Battlespire. Sem parâmetros/comandos do gerenciador; configuração/IDs em data/ArenaInventory.json.

API: `open('inventory'|'equipment')`, `ref(item)`, `resolve({kind,id})`, `preview(slot,ref|null)`, `equip(slot,ref|null)`, `discard(ref,quantity)`, `important(item)`, `prepareLab()`, `appearance('map'|'battle',actor?)`, `materialId(actor)`. Slots são índices nativos0–4, não etype IDs1–5. Equip é validado e atômico; mesma peça retorna ok/changed:false. PrepareLab só funciona no mapa técnico configurado, não é API de loot/quest. Aparência é Bitmap transitório; não gravar em save.

Estende Game_Actor.changeEquip por adaptador ao método anterior (incluindo refresh/invalidação de atalhos). Não usa forceChangeEquip para a troca real. Compatibilidade/canEquip/slot e posse são verificadas antes do native trade; retorno cheio bloqueia. Snapshot nativo + estado próprio restaura falha. Cópia para prévia altera somente o Game_Item da cópia, sem mutar ator real/inventário/ledger. Não muda bônus, profissão ou permissões por raça.

Scene_ArenaInventory usa cartões paginados, slots, prévia com atributos e confirmação, tema público de batalha, teclado/mouse/toque. Controle press/release distingue drag de clique; Escape no gesto é tratado antes que janelas nativas consumam a entrada. Modal bloqueia controles inferiores e evita clique atravessando ao fechar. Janela de confirmação tem área de conteúdo suficiente para desenho/hitTest nativos. Alvo único usa ator atual; poções reutilizam Scene_ItemBase, livros ArenaAbilities.learnBook. Descrições por seleção, não hover.

Configuração atual: ator1, laboratório7/evento8, página9/3colunas/cartão126, região esquerda480, referência lógica816×624. labItems são referências estáveis dos itens do cenário. materiais1/2 apontam couro/malha; mapBands/battleBands são regiões de aplicação no atlas nativo, não desenhos substitutos do corpo. Tema/additive export `ArenaBattleUI.theme` é a única mudança no plugin de batalha.

Renderer deriva material da peça Corpo/etype4; Source AI aprovado é clonado no cache e amostras IA de material são aplicadas em regiões de torso, conservando alpha/células/apoios/tempos. Cache máximo8, sem gerar/salvar novos IDs de identidade. Luminosidade limita a aplicação para preservar áreas muito claras/escuras. Isso não é segmentação semântica completa nem figurino final; cobertura/limites em INVENTARIO_E_EQUIPAMENTOS_M01_12.md. Armadura não configurada exibe aviso antes da troca e no painel, sem proibir o equipamento mecânico. Não substituir silenciosamente raça/gênero por piloto.

Proteção de importantes no descarte e venda nativa, sem loja própria ou veto global a consumo legítimo de quest. Persistência é nativa: nenhum schema ou bolsa duplicada; imagem equipada reconstruída pelos renderizadores após restauração da criação. Interface/escolha/preview/bitmaps transitórios. Sem adicionar itens à campanha, loot, crafting, favoritos ou novas regras de batalha.

Roteiro/evidências/pendências e fontes em INVENTARIO_E_EQUIPAMENTOS_M01_12.md. Autoria no editor foi verificada separadamente; não confundir Chrome/toque emulado com playtest visual NW.js ou Galaxy A56 físico. M01-12 permanece em revisão visual da amostra mínima.


Exportação técnica de materiais: mestres IA1254×1254 preservados em art/m01-12; arquivos consumidos de64×64 gerados por tools/pack-equipment-materials.cjs, equivalentes ao tamanho de amostragem do renderizador. Isso evita carregar os mestres de vários MB para uma pequena região de torso. Não é nova geração artística ou substituição dos sprites.


## Revisão R02 — quadros e comparação

Slots equipados: ícone32px, identificação do slot e nome completo em até duas linhas ajustadas ao espaço, marcador discreto quando vazio. A assinatura dos equipamentos atualiza os ícones/nomes em cada mudança nativa ou carregamento, além do refresh da operação. Mesmos ícones existentes, sem novas dependências ou arte.

Comparação: duas áreas Atual/Selecionado com ícone36px e nome; descrição; tabela Atributo | Atual | Após a troca | Diferença. Oito parâmetros finais nativos, incluindo máximos HP/MP, lidos do ator real e de cópia com a peça proposta. Aumentos +N/verdes, reduções −N/avermelhados, igualdade0/discreta. Não grava estado, não chama changeEquip/refresh no ator real nem concede/remove técnicas durante prévia. Modificadores de parâmetro, taxas de equipamento e buffs entram no cálculo param(). Vigor próprio não é parâmetro de equipamento nesta base; nenhuma peça cadastrada o altera.

Modal720×490 em(48,32), botões720×64 em(48,522), na tela816×624. Oito linhas com31px de passo, títulos/descrição/cartões separados. Nomes longos quebrados/ajustados, sem reticências; nomes extremos podem usar ajuste horizontal nativo. A prévia usa os dados no momento de abrir; a confirmação revalida a transação existente. Controles de fundo inativos e bloqueio do update de navegação permanecem. Consumíveis conservam confirmação textual própria.

Testes e capturas R02 em evidencias/m01-12-r02; roteiro completo no relatório principal. Nenhuma alteração em plugins.js, dados, regras, arte ou animações. Autoria no editor da revisão anterior continua evidência histórica; esta revisão não declara nova sessão no editor/aparelho.


## Integração M01-13

M01-13: exportada drawItemIcon(window,item,x,y,size) para resumo reutilizar ícones atuais. Identificação do ícone de malha usa material configurado, atendendo também Armors4 sem novo asset. Materials3/4 mapeiam couro/malha. Nenhuma alteração de paleta, acesso a itens ou design do modal nesta etapa.


## Integração R02

Máscara de material de mapa é relativa ao centro: deslocamento horizontal(cw-48)/2. Suporta a célula legada48 e as novas64 mantendo alpha, regiões protegidas e densidade da figura. Máscaras da batalha, transações, técnicas e recuperação permanecem existentes. Regressão16 identidades×2 armaduras verifica todas12 células de mapa e42 de batalha. Isso mantém a cobertura de material aprovada, sem alegar figurinos completos novos.
