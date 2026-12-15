# Favoritos para a barra de atalhos (REF01)

Base: `origin/develop` 5e340ca, já com a integração de qualidade. Branch `feature/qualidade-favoritos-atalhos`.

## Inventário antes da mudança

| Já existia e foi preservado | Onde |
| --- | --- |
| Espaços `battle.1`–`battle.8` (seis exibidos por padrão) com habilidades e itens como `{kind,id}` | `ArenaPersistence.setShortcut`, `Arena_BattleUI` |
| Configuração: C ou cabeçalho, escolher espaço, seletor de cartões com Limpar espaço, Esc/Voltar sem ação | `Hotbar`, `Picker` |
| Execução 1–8/clique com revalidação de arma, Mana, Vigor, estoque e alvo antes do consumo nativo | `resolve`, `executeArenaShortcut`, `BattleManager.startAction` |
| Item esgotado mantém o atalho com ×0; técnica incompatível com a nova arma é limpa (M01-09) | `Arena_Abilities.invalidateShortcuts` |

A lacuna era apenas a ausência de favoritos: o seletor listava técnicas, magias e itens sempre na ordem nativa.

## O que mudou

- Marcar/desmarcar: tecla **F** ou clique na **estrela** do canto superior direito do cartão, no seletor de atalhos e nas listas Habilidades e Itens da batalha. Só alterna a estrela: não confirma, não escolhe alvo e não consome.
- Seletor: ao abrir, mostra Limpar espaço, os favoritos na ordem em que foram marcados e o restante da lista anterior, sem repetição. A ordem fica fixa enquanto o seletor está aberto, para o cursor não pular.
- Identificação: o cartão mantém ícone, nome e custo (M/V) ou quantidade (×N). A ajuda mostra na linha 1 "Técnica/Magia/Item · nome · custo" e na linha 2 o estado do favorito com a tecla, seguido do motivo de indisponibilidade e da descrição.
- Indisponibilidade no seletor: o cartão fica esmaecido quando `resolve()` acusa Mana, Vigor, estoque ou arma. Continua possível associar conteúdo com custo momentaneamente insuficiente e item esgotado, como antes. Técnica favorita incompatível com a arma atual aparece esmaecida, com o motivo, e Enter emite o som de erro sem associar, porque M01-09 apagaria esse atalho.
- Persistência: `favorites[]` no namespace `arena` versão 1. Saves sem o campo carregam lista vazia pelo default do `MV_StateStore`, preservando os demais dados. Desmarcar não altera nenhum atalho.

Não mudou: execução dos atalhos, consumo, dano, custos, efeitos, disponibilidade, Tab/C/1–8, layout e tamanho das janelas, menu de campo e inventário. Favoritos não são condição para usar ou manter atalhos.

## Arquivos

- `js/plugins/Arena_Persistence.js` (0.1.1): validação comum de referência, `favorites`, `isFavorite`, `setFavorite`.
- `js/plugins/Arena_BattleUI.js` (0.5.0): estrela no cartão, tecla F, toque na estrela, ordenação e habilitação do seletor, ajuda.
- `doc/PERSISTENCIA_M01.md`, `doc/plugins/Arena_Persistence.md`, `doc/plugins/Arena_BattleUI.md`: uma linha/seção cada.
- Novos: `tools/test-shortcut-favorites.cjs`, este documento e `doc/evidencias/qualidade-favoritos-atalhos/`.

## Verificação

`tools/test-shortcut-favorites.cjs` (servidor próprio na porta 0, perfil descartável, laboratório de batalha, sem saves pessoais): 11 verificações aprovadas, listadas em [resultado.json](evidencias/qualidade-favoritos-atalhos/resultado.json): nova partida e save legado sem favoritos; F no seletor com ordem fixa e Esc sem associar/pagar; reabertura com favoritos primeiro; associação; estrela por mouse em Itens sem consumo; desmarcar em Habilidades mantendo o atalho; uso único com débito único de Vigor; última poção usada uma vez, atalho ×0 bloqueado e favorito esgotado ainda listado; magia favorita sem Mana; técnica favorita após troca de arma não associável; save/load; janela 640×480.

Regressões com servidor estático próprio (`ARENA_URL`): `test-battle-slots` (12 cenários) e `test-battle-slots-pointer` (mouse, toque emulado, 6/8 espaços) passaram com a mudança. `test-inventory` (linha 23), `test-abilities` (save M01-08, linha 17), `test-local-groups` (linha 8) e `test-persistence` (acesso "Laboratório técnico" do título, linha 54) falham no mesmo ponto também na base 5e340ca sem a mudança, portanto não foram causados por ela.

Capturas: [01 marcação](evidencias/qualidade-favoritos-atalhos/01-seletor-marcacao.png), [02 favoritos primeiro](evidencias/qualidade-favoritos-atalhos/02-favoritos-primeiro.png), [03 estrela por mouse](evidencias/qualidade-favoritos-atalhos/03-itens-estrela-mouse.png), [04 favorito esgotado](evidencias/qualidade-favoritos-atalhos/04-favorito-esgotado.png), [05 restrição de arma](evidencias/qualidade-favoritos-atalhos/05-restricao-arma.png), [06 janela 640×480](evidencias/qualidade-favoritos-atalhos/06-janela-640x480.png).

## Limitações

- Aprovação visual e funcional do responsável pendente. Toque em aparelho físico não testado; o toque na estrela usa o mesmo caminho do clique.
- Favoritos são marcados apenas dentro da batalha. O menu de campo não ganhou estrela.
- A ajuda de motivos longos continua truncada na segunda linha, como antes (ex.: "Técnica incompatível com a arma ou magia não aprendida").
