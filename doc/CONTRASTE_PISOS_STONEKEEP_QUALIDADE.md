# Amostra de contraste do piso de Stonekeep (REF17)

Base: `origin/develop` 5e340ca. Branch `feature/qualidade-contraste-pisos-stonekeep`. **Proposta aguardando decisão visual:** o candidato está em arquivo separado e não substitui o tileset ativo.

## Diagnóstico

- O piso manchado dos aposentos (FLOR2/3 → FLCASC, [referências](arte/STONEKEEP_REFERENCIAS_M02_04.md)) ocupa a região 0–191 × 0–191 de `Arena_Shared_Castle_Stone_V01_C.png`, usada pelo tileset 5 (Map012 Stonekeep e os mapas técnicos 015/016).
- Medida sobre os pixels: a luminância média do piso (0,275) é **igual** à do lobo (`$Arena_wolf_walk_v01`, 0,275). Os veios claros têm o mesmo cinza da pelagem. Por isso o lobo se confunde com o piso na escala real.

## Proposta

- Uma curva de luminância só nessa região: tons médios ×0,82 e veios acima de 0,35 comprimidos (inclinação 0,3). RGB é escalado pelo mesmo fator, preservando matiz e as manchas vermelhas. Sem repintura nem geração.
- Resultado: piso com média 0,217 e desvio 0,062 (antes 0,275/0,099). O lobo fica 0,058 mais claro que o piso, contra 0,000 antes. As paredes castanhas, as lajes claras da margem e a água ficam inalteradas, e a separação entre as famílias se mantém.
- O ativo continua com o mesmo hash registrado em `STONEKEEP_VISUAL_V01_EXPORTS.json` (2c88cd93…). Candidato: `img/tilesets/Arena_Shared_Castle_Stone_V01_C_REF17.png`. Parâmetros, hashes e medidas em [candidate.json](arte/stonekeep-floor-contrast-ref17/candidate.json). Reproduzir com `node tools/build-stonekeep-floor-contrast-ref17.cjs`.

## Comparação

`node tools/capture-stonekeep-floor-contrast-ref17.cjs`: mesmo trecho do Map012, 816×624, lobo e personagem. Os dois lados usam o mesmo acesso de patrulha do hub técnico. No "depois", o candidato é servido no lugar do ativo apenas no navegador descartável. Tiles e passabilidade são idênticos nas duas capturas, e não houve erro de página.

| Trecho | Antes | Depois |
| --- | --- | --- |
| Lobo 01 (90,51) | [tela](evidencias/stonekeep-floor-contrast-ref17/lobo-01-antes.png) · [recorte](evidencias/stonekeep-floor-contrast-ref17/lobo-01-antes-recorte.png) | [tela](evidencias/stonekeep-floor-contrast-ref17/lobo-01-depois.png) · [recorte](evidencias/stonekeep-floor-contrast-ref17/lobo-01-depois-recorte.png) |
| Lobo 03 (99,54) | [tela](evidencias/stonekeep-floor-contrast-ref17/lobo-03-antes.png) · [recorte](evidencias/stonekeep-floor-contrast-ref17/lobo-03-antes-recorte.png) | [tela](evidencias/stonekeep-floor-contrast-ref17/lobo-03-depois.png) · [recorte](evidencias/stonekeep-floor-contrast-ref17/lobo-03-depois-recorte.png) |

## Para ativar, se aprovado

Substituir o PNG ativo pelo candidato (ou apontar o tileset 5 para ele) e revalidar `test-stonekeep-kl`/`test-stonekeep-kl-expansion`, que leem esse arquivo. Mapas, eventos, colisões e regiões não mudam. Esta entrega não ativa nada.

## Limitações

- Avaliação visual pendente. Não vi outros trechos com o mesmo piso nem outros inimigos sobre ele, só os dois lobos.
- O piso fica mais escuro. A leitura do personagem continuou boa nas capturas, mas o efeito sobre o restante do percurso precisa de avaliação.
