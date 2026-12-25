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
- [x] 8. Favelas menores e separadas, loja de roupa e barbearia em cada uma (1.9.0)
- [x] 9. Inspeção do mapa (1.9.0): testes/mapa.js 0 defeitos, trafego.js, invisivel.js, portas.js, coplanar.js (faces que piscavam)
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
- node testes/teclas.js 26 (20 mil trocas ao acaso)
- node testes/regras.js 1250 (60 mil movimentos de itens ao acaso sem duplicar nem sumir), rede.js 49, cofre.js 16, copias.js 33: tudo certo.

## Medidas de antes (versão 1.3.0)

## Etapa 8 e 9 (1.9.0)
- Favelas: 55.251 casas para 39.946; raio cerca de 16% menor, densidade 2% maior. Distância entre vizinhas: Ipê e Cruzeiro 115 para 316 m, Esperança e Cruzeiro 226 para 385, Pedra Lisa e Esperança 325 para 483, Alvorada e Santa Rita 480 para 521, Vigia e Pedra Lisa 531 para 700, Pescadores e Santa Rita 647 para 757. De 4 a 14 ligações de rua com a cidade em cada morro (antes 1 ladeira com 2 pontas).
- 16 lojas novas (roupa e barbearia em cada uma das 8 favelas) e 10 marcos no alto dos morros. Quem tinha casa, baú, carro ou item no lugar antigo é levado para o lugar equivalente.
- Mapa: 6 tipos de defeito para 0 (degraus escondidos na pista de até 1,18 m, casas sem apoio, porta enterrada, objetos repetidos). 120 carros, 6 minutos, 342 km: 0 dentro de parede, 0 no ar, 0 saltos.
- 1.552 carros parados estavam sem colisão, e carros tirados do mapa deixavam a colisão para trás: resolvido (4.366 de 4.366 com colisão).
- Faces uma em cima da outra (piscavam): faixa de todas as lojas, piso da varanda de 2 modelos de mansão, pilar do portão, faixa do ônibus, geladeira do mercado, caixa do banco, muro do campinho, cruzamento de vielas.
- Fio de luz não entra mais nas lojas abertas.

## Defeitos sérios achados na revisão (etapa 10)
- Pé preso no meio-fio: subir um degrau devagar deixava a pessoa andando a 0,1 m/s até pular (o freio de escada nunca era refeito). testes/degrau.js: 35 de 105 casos presos na 1.8.0, 0 agora.
- Veículo que sumia no meio da animação da porta (guardado, apreendido, apagado) fazia o jogo dar erro em todos os quadros. Agora a pessoa fica em pé no lugar.
- Mouse preso com menu aberto quando um menu abria logo depois de outro fechar.

## Rede (testes/carga.js, mesma mistura de gente parada, andando e dirigindo)
| jogadores | antes KB/s | agora KB/s | antes GB/hora | agora GB/hora | processador antes | agora |
|---|---|---|---|---|---|---|
| 10 | 92,6 | 11,0 | 0,341 | 0,040 | 3,6% | 3,0% |
| 20 | 415,8 | 50,6 | 1,533 | 0,187 | 4,2% | 4,6% |
| 50 | 2.604,8 | 288,1 | 9,603 | 1,062 | 11,0% | 8,7% |
| 100 | 10.756,0 | 1.057,8 | 39,651 | 3,899 | 31,6% | 18,9% |
Erro de posição igual ao de antes (perto 0,07 a 0,09 m no meio). Ninguém caiu. As cópias do mundo passaram de todos a cada 6 s para rodízio de 90 s.
