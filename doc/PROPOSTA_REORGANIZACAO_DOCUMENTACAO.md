# Proposta de reorganização da documentação

**Status:** proposta, sem alteração dos documentos existentes.

## Objetivo

Reduzir a ambiguidade sobre qual documento representa o estado vigente e preservar o histórico detalhado sem transformá-lo em instrução operacional.

## Achados confirmados no estado atual

- Não existe `README.md` na raiz do repositório. A entrada principal é `doc/INICIO_NO_CODEX.md`.
- `doc/INICIO_NO_CODEX.md` combina estado vigente, histórico M01 e registros M02 em um único documento de aproximadamente 226 linhas.
- `doc/PENDENCIAS_ATUAIS.md` mantém um bloco inicial vigente, mas continua com estados históricos antigos após sua consolidação.
- `doc/REVISAO_DE_PRONTIDAO.md` e `doc/AVALIACAO_DE_CONSISTENCIA.md` são revisões datadas de 2026-10-25/28. Apesar de conterem recomendações já parcialmente incorporadas, ainda podem ser interpretadas como fontes correntes.
- `doc/BASE_DO_PROJETO.md` repete decisões vigentes em documentos temáticos e registra um estado técnico/datado da máquina em seu conteúdo.
- `doc/PLUGINS.md` concentra contagens e evolução histórica de plugins que já têm contratos individuais em `doc/plugins/`.
- `doc/INICIO_NO_CODEX.md`, `doc/PENDENCIAS_ATUAIS.md`, `doc/MARCOS_DO_PROJETO.md`, `doc/BACKLOG_M02.md` e `doc/DESENVOLVIMENTO_E_VERSIONAMENTO.md` já possuem entre si um núcleo claro de vigência, mas não há uma hierarquia explícita entre eles.
- `doc/FANG_CELAS_M02_06A.md` contém referências relativas com caminhos de wiki e prints que não correspondem aos arquivos presentes na árvore atual. Exemplos: `wiki/Arena_Potions...pdf`, `wiki/Arena_Fang%20Lair...pdf` e referências a imagens em `doc/prints/`.

## Estrutura sugerida

Não mover ou renomear arquivos nesta proposta. A migração futura poderia preservar os nomes existentes e criar apenas novas entradas:

```text
README.md                    Entrada curta para pessoas e agentes

doc/
  INICIO_NO_CODEX.md         Índice operacional enxuto
  MARCOS_DO_PROJETO.md       Escopo e decisões vigentes
  PENDENCIAS.md              Apenas pendências atuais
  DESENVOLVIMENTO_E_VERSIONAMENTO.md
  EXECUCAO_LOCAL.md

  vigentes/
    campanha/
    mecanicas/
    arte/
    plugins/
    validacao/

  historico/
    m01/
    m02/
    revisoes/
    entregas/

  evidencias/
  wiki/
  arte/
  plugins/
```

Os diretórios `vigentes/` e `historico/` são organizacionais. Até haver migração real, os links podem continuar apontando para os nomes atuais.

## Regras para conteúdo vigente e histórico

### Fonte vigente

Um documento vigente deve conter:

- estado atual verificável;
- decisão confirmada ou proposta claramente marcada;
- critérios de conclusão;
- links para evidências;
- data da última revisão.

Estas fontes devem prevalecer em caso de divergência:

1. `doc/MARCOS_DO_PROJETO.md` para escopo e critérios gerais;
2. `doc/DESENVOLVIMENTO_E_VERSIONAMENTO.md` para processo, motor e Git;
3. `doc/BACKLOG_M01.md` e `doc/BACKLOG_M02.md` para sequência e fechamento dos marcos;
4. o documento temático correspondente para contratos detalhados;
5. `doc/VALIDACAO_M01.md` e evidências específicas para limites de aprovação.

### Histórico

Relatos antigos, commits por versão, aprovações parciais e revisões devem ser movidos ou tratados como históricos, incluindo:

- seções com estados operacionais substituídos;
- revisões datadas que não alteram decisão vigente;
- contagens de versões intermediárias de plugins;
- textos que dependem de versão, branch ou SHA anterior.

Todo documento histórico deve indicar no cabeçalho: período coberto, substituído por qual fonte vigente e quais afirmações não devem ser reutilizadas.

## Migração gradual

1. **Primeira etapa:** criar `README.md` ou uma seção curta na raiz que encaminhe diretamente para `INICIO_NO_CODEX.md`, `MARCOS_DO_PROJETO.md`, `BACKLOG_M02.md` e `EXECUCAO_LOCAL.md`.
2. **Segunda etapa:** reduzir `INICIO_NO_CODEX.md` a estado atual, links principais e próximo recorte; retirar o bloco histórico.
3. **Terceira etapa:** criar `PENDENCIAS.md` com uma única tabela ativa e referências aos documentos temáticos. Converter `PENDENCIAS_ATUAIS.md` em histórico ou manter como arquivo legado explicitamente.
4. **Quarta etapa:** marcar `REVISAO_DE_PRONTIDAO.md` e `AVALIACAO_DE_CONSISTENCIA.md` como históricos. Não apagar seus registros.
5. **Quinta etapa:** condensar `BASE_DO_PROJETO.md` em visão geral e links; remover estado temporário de máquina e Git.
6. **Sexta etapa:** manter `PLUGINS.md` como índice geral e delegar versões, APIs e dependências aos documentos de `doc/plugins/`.
7. **Última etapa:** migrar documentos históricos em lotes pequenos, atualizando links imediatamente em vez de mover a árvore inteira de uma vez.

## Convenções sugeridas

- O primeiro bloco de cada documento vigente deve informar `Atualizado em`, `Fonte vigente` e `Substitui`.
- Usar exclusivamente: `Confirmado`, `Implementado`, `Validado`, `Proposta` e `Pendente`.
- Evitar expressões genéricas como “vigente”, “atual” ou “historicamente”, sem indicar o documento e a data que substituem o estado anterior.
- Usar caminhos relativos entre documentos. Caminhos absolutos só podem aparecer em procedimentos locais específicos.
- Não promover piloto, amostra, aprovação visual ou teste técnico a aprovação integral sem indicar ambiente, casos e limitações.
- Para cada marco, manter um índice único com escopo, pendências, evidências e decisão de fechamento.

## Validação de links

Adicionar ao final de uma consolidação documental uma verificação que:

- detecte links Markdown relativos;
- resolva arquivos a partir do diretório que contém o link;
- permita exclusões explícitas para URLs externas;
- diferencie link inexistente de ancora inexistente;
- valida ancoras geradas por títulos em português;
- liste o arquivo, o texto do link e o destino ausente.

Deve ser aplicada uma verificação mínima antes de merge ou commit documental. A migração pode começar pelos links quebrados já confirmados em `FANG_CELAS_M02_06A.md`, depois cobrir toda `doc/`.

