# Menu principal: inventário de funções e proposta de simplificação (REF15)

## Atualização da integração — 15/12/2026

Esta análise preserva o estado da base c8abc67. As apresentações de Habilidade e Atributos foram integradas por suas entregas próprias; isso não implementa a proposta de simplificação abaixo. D1–D7, remoção/reordenação de comandos e tela Personagem continuam propostas sem execução nesta integração. Estado e roteiro atuais em [ROTEIRO_AVALIACAO_QUALIDADE.md](ROTEIRO_AVALIACAO_QUALIDADE.md#integração-conjunta--15122026).

Base: `origin/develop` c8abc67. **Análise e proposta, sem implementação.** Nenhum comando foi removido ou alterado. Escopo: menu de jogo (Esc no mapa) na campanha desktop. Não é uma auditoria de todos os menus. A parcela mobile continua em MOBILE-01.2.

Fonte: código dos plugins nesta base e capturas de uma partida sintética de campanha, nível 3, no mapa da dungeon ([evidências](evidencias/qualidade-analise-menu/)).

## 1. Estado atual: comandos de jogador

Ordem real na campanha: Item, Habilidade, Equipar, Status, Recursos / evolução, Diário, Mapa mundial, Opções, Salvar, Sair. Formação está desligada em `System.json`.

| Comando | Abre | Função | Também acessível em | Classificação |
| --- | --- | --- | --- | --- |
| Item | `Scene_ArenaInventory`, aba Inventário (`Arena_Inventory`) | Itens (usar, descartar), equipamentos e atributos | — | Exclusivo: é a porta do inventário |
| Habilidade | `Scene_Skill` nativo | Consulta de Técnicas e Magias com custo. Nenhuma habilidade pode ser usada fora de batalha (todas `occasion` = batalha) | Lista e atalhos da batalha | Exclusivo fora de batalha, mas somente consulta. Visual nativo, fora do tema aprovado |
| Equipar | A mesma `Scene_ArenaInventory`, aba Equipamentos (`commandPersonal`, equipe de 1) | Equipar e remover | Item › aba Equipamentos | **Redundância comprovada**: mesma cena, só muda a aba inicial |
| Status | `Scene_Status` nativo | Nível, **EXP atual e para o próximo nível**, classe, HP/MP, parâmetros e perfil | O painel do inventário mostra Vida/Mana/Vigor e parâmetros, mas não nível nem EXP | Parcialmente redundante. Exclusivos: nível/EXP. Não mostra Vigor |
| Recursos / evolução | `Scene_ArenaResources` | Escolha pendente de Vida/Mana/Vigor +10 por nível | — | Exclusivo e necessário à progressão |
| Diário | `Scene_ArenaJournal` | Quests | — | Exclusivo |
| Mapa mundial | `Scene_ArenaWorldMap` (só na campanha) | Mapa e destinos | — | Exclusivo |
| Opções | `Scene_Options` nativo (Sempre correr, Lembrar comando, volumes) | Configurações | Tela de título | Necessário durante o jogo |
| Salvar | `Scene_Save` | Salvar | — | Exclusivo. Bloqueado nos laboratórios |
| Sair | `Scene_GameEnd` (Para o título / Cancelar) | Retorno ao título | — | Exclusivo. O rótulo "Sair" não diz que volta ao título |

Painéis do próprio menu:
- **Retrato, nome, Nv, HP/MP**: sem Vigor e com o visual nativo.
- **Ouro**: é o **único lugar** onde o jogador vê o ouro acumulado. O inventário não o mostra.

Distribuição de atributos: aba Atributos (n) do inventário, não o menu raiz. Fica separada de Recursos / evolução, embora as duas sejam escolhas de evolução por nível.

## 2. Contextuais e debug: separação atual

- **Jogador**: "Encerrar indicação" (Rihad e estalagem, só com indicação ativa).
- **Debug/laboratório**: todas as entradas abaixo dependem de laboratório ativo ou mapa técnico, e o modo campanha filtra "Voltar ao laboratório" da dungeon.
  - Voltar ao laboratório M02;
  - Guardar/Carregar teste em RAM (Rihad, Corte, Stonekeep, Fang);
  - Teste: concluir área;
  - Prova274;
  - Stonekeep: pontos da base integral;
  - Inspecionar acesso ao Fantasma;
  - Voltar ao laboratório / Explorar Imperial Dungeons.
- O acesso geral a testes fica no título ("Testes / Debug").

A separação existe e deve ser preservada. A proposta não mexe nessas entradas.

## 3. Proposta enxuta (recomendada)

Menu de jogador com 8 entradas em vez de 10, sem perder funções:

1. **Inventário**: hoje "Item". Mesma cena e mesmas abas Inventário, Equipamentos e Atributos (n).
2. **Personagem**: reúne o que hoje está em Status e Recursos / evolução. Mostra nível, EXP, Vida/Mana/Vigor e parâmetros, e indica escolhas pendentes de Recursos e de Atributos com acesso direto a cada uma. As escolhas continuam usando as telas e regras atuais.
3. **Habilidades**: mantida como consulta. Restyle no tema dos menus fica para outra tarefa.
4. **Diário**
5. **Mapa mundial** (campanha)
6. **Opções**
7. **Salvar**
8. **Voltar ao título**: hoje "Sair". Mesma tela de confirmação.

Removidas do menu raiz:
- **Equipar**: continua na aba Equipamentos.
- **Status** e **Recursos / evolução**: absorvidos por Personagem.

O ouro continua visível no menu ou passa ao painel do inventário, conforme D5.

**Alternativa mínima**, se não quiser uma tela Personagem nova:
- remover só **Equipar**;
- renomear **Sair**;
- mostrar a contagem pendente no rótulo **Recursos / evolução (n)**, como já acontece em Atributos (n).

Fica com 9 entradas e nenhuma tela nova.

## 4. Decisões do responsável antes de implementar

- **D1**: Remover "Equipar" do menu raiz? É uma redundância comprovada. O acesso continua pela aba Equipamentos.
- **D2**: Como tratar nível/EXP (exclusivos de Status)?
  - (a) acrescentar ao painel do inventário e remover Status;
  - (b) criar a tela **Personagem**, que também absorve Recursos / evolução;
  - (c) manter Status nativo.
- **D3**: Reunir as duas escolhas de evolução (Recursos no menu, Atributos no inventário) num único ponto de acesso ou manter como está?
- **D4**: Habilidades: continua no menu raiz ou vira aba do inventário? Hoje só serve para consulta.
- **D5**: Onde mostrar o ouro se o painel do menu mudar?
- **D6**: Renomear "Sair" para "Voltar ao título"? Também vale decidir se "Item" vira "Inventário".
- **D7** (opcional): Agrupar as entradas de laboratório num submenu "Testes"? Hoje elas são contextuais e não aparecem para o jogador.

Restrições para a implementação futura:
- preservar autoridade dos dados, saves, atalhos e foco/retorno do inventário;
- manter teclado, mouse e toque;
- não mudar regras de recursos ou atributos;
- seguir DIRETIVA_DE_NAVEGACAO.md;
- separar a parcela mobile.

## 5. Achado fora do recorte

`Status` exibe o perfil do ator "Personagem técnico. Criação completa em M01-07." (`data/Actors.json`): é um texto técnico visível ao jogador. Fica registrado aqui, sem correção nesta tarefa. A correção é de conteúdo e precisa de autorização própria.
