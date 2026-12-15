# Consulta de habilidades — apresentação no tema dos menus (REF15, parcela visual)

Base: `origin/develop` c8abc67. Somente apresentação de `Scene_Skill` (menu › Habilidade). Não executa o restante do QUALIDADE-01 nem a proposta de reorganização do menu principal ([análise](https://github.com/tjsp-lalecrim/arena/blob/feature/qualidade-analise-menu/doc/ANALISE_MENU_PRINCIPAL_QUALIDADE.md), D4 continua em aberto).

## Preservado

- Banco de dados sem alteração: custos (`ArenaVigorCost`, Mana), ocasião (todas as técnicas e magias seguem `somente em combate`), efeitos, requisitos, aprendizado e tipos de habilidade.
- Uso fora de combate continua bloqueado pelas regras atuais: Enter numa habilidade de combate só toca o som de recusa, sem gastar recurso.
- Mesmos comandos e handlers nativos de `Scene_Skill`: categoria (`skill`, `cancel`, `pagedown`, `pageup`) e lista (`ok`, `cancel`); Esc na lista volta às categorias e Esc nas categorias fecha a tela, voltando ao menu com o cursor em Habilidade.
- Seleção de habilidades da batalha, barra de atalhos, `Window_SkillList`, `Window_SkillType`, `Window_SkillStatus` e `Window_Help` nativos sem alteração: a tela usa subclasses locais.
- Menu principal sem mudança de comandos ou ordem. Nenhum asset novo.

## Mudanças de apresentação

- Cromo e fundo dos menus aprovados (`ArenaBattleUI.theme`, mesmo gradiente da tela de atributos).
- Cabeçalho com nome, nível e os três recursos atuais: Vida, Mana e Vigor (Vigor de `ArenaResources.snapshot`).
- Categorias do banco (Técnicas, Magias) em coluna própria, com a contagem de cada uma.
- Lista em uma coluna: ícone já usado na batalha, nome, tipo (Técnica/Magia) e arma exigida para técnicas, marca "Somente em combate" e custo colorido (Vigor verde, Mana azul, "Sem custo" quando não houver). Nada fica esmaecido só por ser de combate.
- Painel de detalhes: ícone, nome, tipo, custo, uso, arma da técnica e descrição em até três linhas. Com a categoria em foco, mostra quantas habilidades há e de onde vêm (arma equipada ou livros).
- Lista vazia com mensagem ("Nenhuma magia conhecida."). Nomes longos reduzem a fonte e terminam em reticências; descrições longas param na terceira linha.
- Barra inferior com as teclas da etapa atual.

Arquivo compartilhado: `js/plugins/Arena_BattleUI.js` ganhou só a exportação aditiva `itemIcon`, para reutilizar os ícones da batalha. `js/plugins.js` não muda.

## Verificação

- `tools/test-skill-menu.cjs` (novo; partida sintética, fixtures só em memória: Espada curta, Cura e Dardo de fogo aprendidas, seis cópias temporárias de Dardo de fogo com nome/descrição longos para rolagem): protótipos nativos intactos, categorias e handlers, teclado, mouse, Enter em habilidade de combate sem gasto, lista vazia, rolagem com 8 entradas, roda do mouse, janelas dentro de 816×624 e captura em 640×480.
- Caminho real pelo menu (Esc › Habilidade › personagem › Esc) conferido numa partida nova no mapa inicial: abre a tela, volta ao menu com o cursor em Habilidade, sem erros (`08-pelo-menu.png`).
- `validate-abilities`, `validate-battle-ui`, `test-abilities`, `test-battle-ui` e `test-battle-ui-refinement` falham na base c8abc67 com as mesmas mensagens (registro de plugins e roteiros antigos); não servem de regressão aqui.

Capturas em [evidencias/qualidade-consulta-habilidades](evidencias/qualidade-consulta-habilidades/) (`00-antes.png` é a tela nativa, capturada na análise do menu). Aprovação visual do responsável pendente; aparelho físico e toque não testados.
