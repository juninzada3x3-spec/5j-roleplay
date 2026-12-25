# De onde vieram os movimentos

Os movimentos do jogo não foram copiados do GTA nem do FiveM. São gravações livres, convertidas para o corpo do jogo por `gera.py`.

| Movimento | Fonte | Licença |
|---|---|---|
| andar, passeio, trote, corrida, andar para trás, agachado, parado, pulos, rolar | CMU Graphics Lab Motion Capture Database, `mocap.cs.cmu.edu` (conversão BVH de Bruce Hahne, cópia em `github.com/una-dinosauria/cmu-mocap`) | Uso livre em pesquisa e em projetos comerciais. Não se pode revender os dados em si |
| cair, levantar, socos, braços cruzados, telefone | Universal Animation Library 1 e 2, versão Standard, de Quaternius (`quaternius.com`) | CC0, domínio público |

Agradecimento pedido pela CMU: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."

## Gravações usadas da CMU

16_15 (passeio), 07_01 e 08_01 (andar), 09_01 e 35_22 (trote), 104_37 e 127_06 (corrida), 113_01 (para trás), 136_09 (agachado), 82_08 (parado), 127_25 e 16_05 (pulos), 127_24 (rolar).

## Para gerar de novo

```
bash ferramentas/movimentos/baixa.sh        # baixa as gravações para /tmp/anim
python3 ferramentas/movimentos/gera.py      # grava jogo/movimentos.js (precisa de numpy e opencv)
```

Danças: CMU 111_05, 141_12 e 55_02; Quaternius UAL1 Dance_Loop.

Movimentos novos (25/12/2026, gerados por `gera2.py` e somados ao mesmo arquivo), todos da CMU: 105_24 (mancar), 105_26 (andar segurando a barriga), 69_44 (andar de lado, com espelho para o outro lado), 139_02 (trocar o peso parado), 137_28 (mãos na cintura), 111_32 (alongar), 126_10 (nado crawl), 126_03 (nado de peito), 139_16 (levantar de bruços).
