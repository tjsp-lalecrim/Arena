# Uso da janela do navegador no desktop (item 14 · parte desktop da REF14)

Estado: **diagnóstico com medidas, sem alteração**. Nenhuma mudança global foi feita. Paisagem e tela cheia no celular continuam no MOBILE-01.

A REF14 pede três distinções antes de qualquer solução:

- **tamanho exibido**: o tamanho do canvas na página, em CSS;
- **resolução interna**: os pixels que o jogo realmente desenha;
- **tela cheia**.

Este documento mede as três.

## Como o jogo se comporta hoje

| Camada | Comportamento | Fonte |
| --- | --- | --- |
| Resolução interna | 816×624 (proporção 1,31), fixa. O canvas desenha sempre 816×624 pixels | `Arena_Runtime` (Width/Height), `Community_Basic` |
| Tamanho exibido no desktop | O esticamento fica **desligado** no navegador desktop (`Graphics._defaultStretchMode` só liga em NW.js ou celular). O canvas fica em 816×624 CSS no centro. `Arena_BattleUI` só reduz quando a janela é menor, preservando a proporção e o mapeamento do ponteiro | `rpg_core.js` 2365/2395; `Arena_BattleUI.js` 18–21 |
| Esticar | **F3**, comando nativo do MV sem indicação no jogo, liga o esticamento proporcional. A imagem continua 816×624, ampliada pelo navegador | `rpg_core.js` 2838 |
| Tela cheia | **F4**, também nativo e sem indicação, usa a API de tela cheia. No Chrome, a chamada é aceita | `rpg_core.js` 2842/2900 |
| Telas que já se adaptam | Narrativa e Diário redimensionam a resolução interna **só quando a janela é menor** que 816×624 | `Arena_Narrative.js` 77, `Arena_QuestJournal.js` 146 |

## Medidas (Chrome headless, com o Inventário como tela de amostra)

`node tools/measure-desktop-window-use.cjs` gera `doc/evidencias/qualidade-janela-desktop/medidas.json` e as capturas, e `node tools/build-desktop-window-boards.cjs` monta os dois quadros. As janelas maximizadas descontam cerca de 87 px da interface do Chrome e 40 px da barra de tarefas.

| Situação | Padrão: canvas CSS e % da janela | F3: canvas CSS e % da janela | Ampliação com F3 |
| --- | --- | --- | --- |
| 1366×768, janela | 816×624 · 58,2% | 838×641 · 61,4% | ×1,03 |
| 1920×1080 com escala 125% (1536×737 CSS) | 816×624 · 45,0% (já ×1,25 em pixels do monitor) | 964×737 · 62,7% | ×1,48 em pixels do monitor |
| 1920×1080, janela | 816×624 · 27,8% | 1246×953 · 64,9% | ×1,53 |
| 1920×1080, tela cheia (F11/F4) | 816×624 · 24,6% | 1412×1080 · 73,6% | ×1,73 |
| 2560×1440, janela | 816×624 · 15,1% | 1717×1313 · 67,1% | ×2,10 |
| 1100×850, janela | 816×624 · 54,5% | 1100×841 · 99,0% | ×1,35 |

Em todos os casos a resolução interna ficou 816×624. F3 liga e desliga sem perder a posição. F4 entrou em tela cheia em todos os casos. Em monitor 16:9, mesmo em tela cheia com F3, o teto é cerca de 74%, porque a proporção de 1,31 deixa faixas laterais.

## Leitura

- `uso-da-tela-1920x1080.png`: em 1920×1080 sem interface, o padrão ocupa um quarto da tela; os textos de 15–17 px ficam pequenos para a distância normal do monitor.
- `nitidez-1920x1080.png`: o mesmo trecho em pixels reais. O padrão é nítido. Com F3 (×1,73), o texto fica maior e legível, mas suave, porque o navegador amplia a imagem de 816×624.
- Com escala de 125% no Windows, muito comum em notebooks e monitores 1080p, o padrão **já é ampliado** ×1,25 pelo navegador. Hoje essa configuração não tem nitidez nativa.

## Opções, sem implementar

Em ordem de impacto crescente:

1. **Esticamento proporcional como padrão no desktop**, equivalente a F3 ligado. É a mudança mínima, num único ponto (`_defaultStretchMode`). Ganha 61–99% de área, com texto suavizado. Precisa conferir os modais e o mapeamento do toque e do mouse, que o MV já ajusta.
2. **Indicar F3 e F4, ou criar um comando de tela cheia** no título ou nas opções. Não muda o padrão e só torna visível o que já existe.
3. **Canvas em alta densidade** (desenhar com a escala de exibição × devicePixelRatio). Resolve a suavização, mas mexe no renderizador do motor (PIXI). É mudança de motor e exige atribuição explícita.
4. **Resolução interna maior ou 16:9.** É a maior mudança: todas as telas usam a geometria de 816×624, e `Arena_ArtPreview` e os dados de mapa têm medidas fixas. Não se justifica sem uma decisão de layout.

Recomendo avaliar primeiro as opções 1 e 2 juntas, numa entrega própria e autorizada, e testar no monitor real do responsável. Os números deste documento servem de linha de base.

## Limitações

- Chrome headless com tamanhos emulados. A interface real do navegador, o zoom do Chrome e monitores físicos não foram testados.
- A tela cheia real (F4) foi aceita pela API, mas a captura de "tela cheia" é emulada pelo tamanho do monitor.
