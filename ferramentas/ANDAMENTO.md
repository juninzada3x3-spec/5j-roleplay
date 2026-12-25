# Atualização geral (pedidos de 25/12/2026) — onde parou

Ponto de segurança: branch `seguranca-1.3.0` no GitHub (= versão 1.3.0).
Pedidos: /mnt/user-data/uploads/0dc98ac3-attachment.txt (geral) e f96db387-attachment.txt (desempenho e vídeo).
Terceiro pedido (movimentação, prioridade alta): 205977ff-attachment.txt.
Prioridade: FPS livre > fluidez > pouca demora no mouse > sem travadinha > mundo aberto > bugs > visual > multiplayer.

## Etapas
- [x] 1. FPS livre, física em passo fixo (corpo 1/240 s, carro 1/120 s), sombra parada guardada, cidade em pilha
- [x] 2. Menu de vídeo completo, 27 opções, 6 perfis, painel de desempenho, medição de verdade (falta o instalador novo com troca de monitor e uso do processador)
- [x] 2b. Movimentação (pedido 3): ver "O que entrou na movimentação"
- [x] 3. Tiros sem atraso
- [x] 4. Inventário novo: 3 colunas, retrato 3D de cada item (ferramentas/itens), arrastar, dividir, enviar, soltar, transferir, atalhos 1 a 5, estado das armas e conserto, armário, depósito, apreensões, submetralhadora, munição 9 mm e 5,56, carregadores (1.7.0)
- [x] 5. Rádio: aparelho na tela, faixas reservadas (1 a 17,9), públicas (18 a 99,9) e particulares com senha (100 a 999,9), sons e voz comprimida (1.6.0)
- [x] 6. Minimapa em cima à esquerda, vida maior, GPS roxo pelas ruas, mapa grande com filtros e busca (1.5.0)
- [x] 7. Console F8 com 42 comandos (histórico, Tab, busca, exemplos), /bind e /unbind, tela de teclas com aviso de conflito, teclas guardadas na conta (1.8.0)
- [ ] 8. Favelas menores e separadas, loja de roupa e barbearia em cada uma
- [ ] 9. Inspeção do mapa
- [ ] 10. Revisão de tudo, testes 1 a 25, relatório

## O que entrou na movimentação (1.4.0)
- Estados: parado, devagar (Alt), passo (Caps Lock), trote, corrida que embala em 1,15 s, exausto, agachado, agachado correndo, de lado, diagonal, de costas, mirando, mancando, ferido grave, ladeira, água rasa, nado, mergulho.
- Velocidades m/s: 1,35 / 1,95 / 3,25 / 5,2 a 6,6 / 2,9 exausto / 2,1 agachado / 3,7 agachado correndo / 1,95 mirando.
- Meia-volta com freada, curva com limite de giro, corpo vira antes de sair, pulo com intervalo e sem ganho de velocidade.
- Cobertura (Q), olhar em volta (botão do meio), corpo solto (jogo/mole.js), levantar de costas e de bruços, rolamento na queda.
- Subir em carro, ficar em pé em carro e barco andando, sair da água para píer e barco, oxigênio.
- Porta: dá a volta no carro, mão na maçaneta, sai do lado livre, pular com o carro andando (F duas vezes).
- Passos por piso, som no lugar certo do fone, respiração.
- Movimentos novos gravados: fontes em ferramentas/movimentos/FONTES.md.

## Testes permanentes (rodar com o jogo aberto) e últimos resultados (computador de teste sem placa de vídeo)
- estresse.js: 2.500 a 3.000 trocas de comando por rodada, 4 a 12 avisos em 60 a 73 mil quadros (antes dos consertos: 77 em 900 trocas). 30, 60 e 144 FPS.
- remoto.js (como os outros veem você, com 2% de perda): erro médio 0,08 a 0,13 m, pose igual em 99,7%, nenhum salto do corpo; parado deslizando caiu de 11,7% para 1,4%.
- fps.js: andar, parar, correr e velocidade com diferença 0% de 30 a 360 FPS; pulo 0,02%.
- tiro.js: 32 de 32 casos certos. video.js: 129 opções, 6 perfis e 40 formatos de tela sem erro.
- gps.js: 57 caminhos ao acaso percorridos inteiros, 57 chegaram, 0 pontos fora da rua, 0 saltos, 28 de 29 desvios recalcularam (o outro caiu na própria rota). Cálculo 0,8 ms em média. Minimapa 0,095 ms por quadro.
- node testes/teclas.js 28 (20 mil trocas ao acaso)
- node testes/regras.js 1250 (60 mil movimentos de itens ao acaso sem duplicar nem sumir), rede.js 49, cofre.js 16, copias.js 33: tudo certo.

## Medidas de antes (versão 1.3.0)
