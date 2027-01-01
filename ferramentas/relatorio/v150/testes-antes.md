# Testes antes de qualquer mudança

Rodados na base `v150` (7c7008b), uma suíte de cada vez: 68 suítes, 67 passaram, 1 falhou.

## Falhas que já existiam

- `arvores`: 75 certos, 1 errado. "praças, favelas e Ilha do Sol" esperava 3360 peças de árvore e o mapa tem 3355 (5 a menos). É contagem do mapa (área do agente 3), não de arquivo do agente 6. Não foi investigado qual mudança do mapa tirou as 5 peças.
