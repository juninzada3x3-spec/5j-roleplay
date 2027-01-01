# Medida de partida (antes de qualquer mudança)

- No ar: `ponto-1.48.4`. Base nova: `v150` (7c7008b). Números completos em `antes.json`.
- Máquina de teste: 2 processadores divididos por 6 agentes, SEM placa de vídeo. Os tempos são só de processador (o desenho é desligado) e **não são FPS**. Uma volta só: diferenças de tempo abaixo de umas 2 vezes podem ser barulho da máquina. Contagens (desenhos, triângulos, bytes) são confiáveis.

## Abertura e memória

| medida | no ar | v150 |
|---|---|---|
| primeira abertura (s) | 131,6 | 93,6 |
| com a cidade guardada (s) | 19,3 | 40,8 |
| cidade guardada no disco (MB) | 74,6 | 74,6 |
| arquivos baixados (MB) | 32,02 | 29,23 |
| memória JS ao entrar (MB) | 501,9 | 497 |
| memória de vídeo estimada (MB) | 785 | 785 |

## Quadro por vista (ms do processador: meio / 95%; ordens de desenho; mil triângulos)

| vista | no ar | v150 |
|---|---|---|
| centro | 86,7 / 236,1; 63; 760 | 80,6 / 267,3; 63; 737 |
| praia | 25,4 / 52,1; 59; 1407 | 15,1 / 44,6; 59; 1384 |
| alvorada_pe | 17,8 / 29,7; 47; 860 | 16,8 / 27,1; 47; 837 |
| alvorada_alto | 8,5 / 15,5; 77; 1930 | 9,7 / 22,5; 77; 1908 |
| lisa_pe | 7,1 / 12,9; 58; 1259 | 5,3 / 14,5; 58; 1236 |
| lisa_alto | 8,5 / 17,5; 57; 1665 | 9,8 / 17,7; 57; 1642 |
| cruzeiro_pe | 6,4 / 12,7; 57; 1134 | 5,3 / 13,5; 57; 1112 |
| cruzeiro_alto | 12,2 / 36,9; 67; 1524 | 11,7 / 30,6; 67; 1501 |
| estrada | 7,7 / 14,5; 50; 1396 | 6,9 / 14,8; 50; 1373 |
| serra | 8,2 / 22; 73; 1693 | 6,8 / 11,8; 73; 1670 |
| palacio (por dentro) | 11 / 18,9; 87; 1323 | 7,7 / 13,9; 87; 1300 |
| cassino (por dentro) | 6,9 / 9,9; 67; 1096 | 11,8 / 17,1; 67; 1073 |
| 10 carros juntos | 8,5 / 20,5; 131; 1316 | 8,3 / 13,6; 69; 1120 |
| dirigindo | 7,1 / 16,9; 58; 420 | 8,4 / 21,6; 58; 456 |

## Engasgos

| medida | no ar | v150 |
|---|---|---|
| a 144 km/h pela cidade: 99% / pior quadro (ms) | 34,1 / 194,7 | 63,9 / 1119,9 |
| quadros acima de 33 ms (de 1383) | 15 | 53 |
| carro 'imperador' aparece pela 1ª vez: maior parada (ms) | 25,6 | 53 |
| carro 'sangria' aparece pela 1ª vez: maior parada (ms) | 219 | 402,7 |
| carro 'bravo' aparece pela 1ª vez: maior parada (ms) | 99,3 | 248,6 |
| carro 'amazonas' aparece pela 1ª vez: maior parada (ms) | 161 | 263,6 |

## Rede e servidor (jogadores simulados, 20 s)

| gente | KB/s total (ar / v150) | KB/s por pessoa | processador do servidor % | memória MB | demora 95% ms |
|---|---|---|---|---|---|
| 10 | 12,3 / 10,9 | 1,23 / 1,09 | 2,7 / 2,5 | 128 / 129 | 1,7 / 3,5 |
| 20 | 51 / 53,1 | 2,55 / 2,65 | 2,9 / 3,1 | 131 / 133 | 4,6 / 5 |
| 50 | 270,1 / 277,1 | 5,4 / 5,54 | 5,7 / 6,3 | 141 / 145 | 11,9 / 17,9 |

## O que chama atenção

- Na base nova, o modelo esculpido que aparece pela primeira vez para o jogo por até uns 400 ms nesta máquina (no ar, até uns 220 ms). Área do agente 2 (`carroHD.js`/`modelos.js`); ainda não dividi a montagem em partes.
- A primeira vista depois de entrar (centro) gasta uns 62–67 ms de conta por quadro nas DUAS versões, contra 1 ms nas outras. Causa não investigada (hipótese: montagem em fatias ainda em andamento).
- A página de teste caiu uma vez por falta de memória da máquina dividida; o roteiro abre outra e repete o item.

## Como repetir e comparar depois da junção

```
git worktree add --detach /home/claude/serra/ag6v150 v150   # se ainda não existir
node ferramentas/testes/mede.js --antes /home/claude/serra/ag6v150 --depois /caminho/do/junto --voltas 2 --saida /tmp/medida
```
`comparacao.md` na pasta de saída traz a tabela com a mudança em %. `--partes rede`, `abre` ou `tela` mede só um pedaço; `--so vazaRoupa,vazaInterior,vazaVeiculos` roda o teste de vazamento de memória (escrito, ainda não rodado).
