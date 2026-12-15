# Distribuição de atributos — recorte visual antecipado (REF15, parcela visual)

Base: `origin/develop` c8abc67. Somente apresentação da tela de campanha aberta por Inventário › Atributos (`ArenaAttributes.open`). Não executa o restante do QUALIDADE-01 nem a análise do menu principal.

## Preservado

- `MV_AttributePoints`, `ArenaAttributes.snapshot/preview/apply`, configuração, quantidade de pontos, custos, limites, progressão, persistência e saves: sem alteração.
- Mesmos 15 comandos, na mesma ordem e com os mesmos handlers (`+`/`−` por atributo, Confirmar conjunto, Limpar prévia, Voltar sem aplicar); rascunho local; confirmação única; Esc na confirmação cancela o conjunto; Esc na tabela volta sem aplicar e retorna ao comando Atributos do inventário; proteção contra Enter/Esc segurado.
- Laboratório de atributos do título (ferramenta técnica) inalterado.

## Mudanças de apresentação

- Cromo do inventário (`ArenaBattleUI.theme`) e fundo em gradiente igual ao do inventário.
- Cabeçalho com nome/nível e três indicadores: Disponíveis, Na prévia, Restantes. Mensagens de recusa substituem os indicadores.
- Uma linha por atributo com nome do inventário (`TextManager.param`) e sigla (ATQ…SOR), Base, Pontos, Equip., Outros, Atual e Prévia (`→ total (+n)` em verde só quando muda).
- Ajuste por linha: botão `−` (vermelho), quantidade no rascunho e `+` (verde); botões indisponíveis esmaecidos. Linha selecionada realçada com barra dourada; botão focado com borda dourada sobre o cursor do tema.
- Ações finais em botões lado a lado; Confirmar conjunto com texto dourado.
- Navegação visual: ←/→ entre `−`/`+` e entre os botões finais; ↑/↓ entre linhas; ↓ da última linha leva a Confirmar; sem voltas automáticas. Mouse e toque usam os retângulos desenhados (primeiro toque seleciona, segundo usa, como antes).
- Confirmação com resumo ("Aplicar N pontos?" e atributos afetados); tabela esmaecida enquanto o modal está aberto.
- Barra de ajuda com os comandos de teclado.

## Verificação

- `tools/test-attribute-screen.cjs` (novo): ordem/handlers, mapa de teclado, rascunho por teclado e mouse sem aplicar, resumo e cancelamento da confirmação, confirmação por teclado aplicando um ponto, saldo zero, janelas/botões dentro de 816×624 e captura em viewport 640×480.
- `tools/test-attribute-campaign.cjs` (existente): passou. É intermitente nesta máquina também na base: às vezes o Enter no comando Item do menu não é recebido antes de abrir o inventário.
- `tools/test-attribute-points.cjs` falha na base e neste ramo ("title access missing"; o acesso pelo título mudou antes deste recorte).

Capturas em [evidencias/qualidade-tela-atributos](evidencias/qualidade-tela-atributos/) (`00-antes-previa.png` é a tela anterior). Aprovação visual do responsável pendente; aparelho físico não testado.
