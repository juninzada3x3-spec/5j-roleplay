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

## Etapa 10, segunda parte (1.10.0)
Custo de cada quadro no processador, no mesmo lugar e na mesma máquina (2 núcleos, sem placa de vídeo), medido com ferramentas/testes/custo.js:
| lugar | ordens de desenho 1.3.0 / 1.8.0 / 1.10.0 | preparo do desenho em ms |
|---|---|---|
| Centro | 666 / 55 / 50 | 9,2 / 2,9 / 4,5 |
| Praia | 1.063 / 105 / 53 | 6,7 / 2,2 / 2,1 |
| Morro da Alvorada | 872 / 33 / 35 | 9,5 / 2,2 / 2,4 |
| Pedra Lisa | 667 / 38 / 41 | 11,5 / 4,4 / 2,7 |
| Do alto | 1.050 / 50 / 59 | 10,5 / 3,2 / 2,6 |
Carregamento 26,5 / 26,9 / 25,5 s; memória do jogo 239+479 / 234+372 / 226+408 MB. Três voltas pelo mapa, 24 veículos, 8 casas e 10 jogadores entrando e saindo: a memória não cresce.
- O navegador de teste entrava num laço de 41 mil movimentos de mouse por segundo quando o jogo prendia o mouse (só sem tela de verdade). ferramentas/pag.py agora finge o mouse preso.
- Viagens dirigidas com as teclas (dirige.js): 48 viagens, 100+ km, todos os 10 marcos das favelas alcançados de carro. Achado e resolvido: carro preso entre dois carros do trânsito (agora eles cedem), barricada apertada (meio metro de folga a mais), linha do GPS com gancho na esquina (444 ganchos em 253 rotas para 0).
- Estresse da movimentação: 62 estranhezas em 9.000 trocas para 24 em 12.000. Achado e resolvido: dava para subir andando em barranco quase em pé; corpo pulava até 70 cm ao raspar em quina.
- Serviços 91 de 91; clicador 732 cliques, 0 erros; chegada 316 de 326 pontos (os outros 10 são celas trancadas e âncoras no mar); persistência 8 de 8; voz de ponta a ponta com microfone de mentira.
- Som do lugar (ambiente.js): mar, vento, chuva, trovão, cidade, carro que passa, pássaro, gaivota, cachorro e grilo. Antes não existia.

## PEDIDOS DE 25/12 (11:46 a 11:53), nesta ordem de entrega
1. [x] (1.11.0) Personagem: "mais opções para alterar o rosto... abrir mais o olho, fechar mais o olho, subir a sobrancelha, descer a sobrancelha, lábios mais grossos, lábios mais finos, nariz maior, nariz menor. Não é para trocar o rosto, é só para deixar isso editável"; "cabelos novos, cores de cabelo, quero vermelho, rosa, um tanto de cor. Olhos também"; tudo na criação do personagem.
2. [x] (1.11.0) "lockpick usada também nos carros que ficam rodando pela cidade".
3. [x] (1.12.0) "mais opções de roupas... Tem pouca roupa demais. Pode adicionar mais um bocado".
4. [ ] Pronto-socorro "maior" e "mais bonito", "a parte de dentro" perfeita; "Mesma coisa do corpo de bombeiros"; "A PRF também... Todas as polícias, hospitais"; "na interna e na externa". "Da frente da PRF... uns cones, algumas barricadas e troca a PRF de lugar, que a PRF tá na frente de uma favela... Bota a PRF num lugar mais isolado... entre o Vale Imperial e essa enseada real".
5. [ ] Veículos: "mais super esportivos", SUV gigante, SUV quadrada de luxo, SUV de 7 lugares, "alguns carros normais mesmo, sedãzinho", SUVs compactas, motos (aventureira grande, 1000 esportiva, 160, nakeds 900 e 700), "Mais opções de barcos e jet ski e um super iate, um iate gigante, para a pessoa poder fazer festa". Desenho e nome próprios: sem copiar modelo nem marca real (já avisei o usuário).
6. [ ] Ilhas: "adiciona mansões em cada uma delas. Mansão mesmo, coisa exagerada, de luxo. Pra ilha poder ser comprada e vendida."
7. [ ] (13:03) "deixa a opção dos gráficos, resolução e essas coisas lá no próprio instalador, porque ele já vem muito alto e o PC demora muito para iniciar". Página no instalador + tela antes de carregar para quem já instalou + padrão mais leve. FAZER LOGO DEPOIS DAS ROUPAS.
8. [ ] (13:03) "dar uma otimizada aí nesse jogo... Confere aí tudo, otimiza o servidor aí, otimiza os mapas, tudo."
   PRIORIDADE (13:09): "Priorize a otimização agora". Foto da medição no PC do pai dele (Ryzen 7 5700, RX 7600, 32 GB; 800x600, desempenho extremo): FPS 530 a 1.383, mas mínimo 9 a 26 e 1% low 47 a 64 em Favela de cima e Serra (Proc. 9,0 e 13,9 ms). Ou seja: ENGASGO (processador, memória, compilação), não placa. Não usar o PC dele como base.
   Medido uma vez no Windows (D3D11): montar a cidade ~16 s de JS num Ryzen 7 5700, 2,9 s compilando 21 shaders, memória JS 1,48 GB.
   CAUSA ACHADA (13:50, no Windows com DirectX, navegador do Claude no PC dele, com permissao): o "FPS livre" enche a fila da placa e tudo para por 100 a 500 ms.
   Mesmo voo pela Serra: livre 29 vaos acima de 20 ms (pior 495); teto 240 FPS: 0 (pior 20); 3 quadros na fila no maximo (cerca de sincronia): 460 FPS, 0 (pior 13). Favela de cima: livre 11 vaos (pior 324), teto 240: 0 (pior 16).
   Tambem: 37 programas de desenho levam ~7,2 s para compilar um por um (em paralelo cabe em ~1,5 s); carga da cidade 16,5 s num Ryzen 7 5700; criar personagem trava 84 ms.
   PLANO 1.13.0: limitador de fila + teto automatico, compilar em paralelo, aquecer personagens, carga mais rapida, comando /fps.
9. [ ] (13:10) "opção de eu poder escolher se eu quero usar OpenGL ou DirectX, quanto GB RAM eu quero dedicar para o jogo, se eu quero usar a placa dedicada ou não, essas opções assim também". No programa (main.js), no instalador e no ESC.
10. [x] (1.13.0) (13:13) Comando /fps na barra: mais leve que o Desempenho extremo; um nivel que tira tudo (luz, sombra, animacao, particulas, transito); /fps off volta.
11. Motor: ele pediu para sair da web (13:31); expliquei e ele aceitou seguir assim (13:35). Se quiser depois: teste pequeno em Godot para comparar.
Depois: relatório final da revisão geral (seção 14 do documento dele), instalador novo.

## 1.11.0 (personagem e lockpick)
- Criação do personagem: aba "Principal" com os ajustes do rosto (olho, sobrancelha, boca, nariz e outros), cada um com nome, valor e as duas pontas escritas; 65 cabelos (eram 28), 54 cores de cabelo, 30 de olho, 20 de pele, mais "Escolher outra cor". Quem já tem personagem muda uma vez de graça em ESC > Jogo > "Mudar meu personagem".
- Lockpick nos carros da rua: o do trânsito para quando alguém com lockpick chega na porta, o motorista sai correndo; o estacionado sai do cenário para todos e volta 30 min depois. Errou: o motorista acelera. Carro largado some em 15 min.
- Testes: regras 1.474/0, rede 49/0, teclas 26/0, cópias 36/0, serviços 91/91, clicador 785 cliques e 0 erros, trânsito 0 problemas.

## 1.12.0 (roupas)
- De 190 para 950 itens na loja: 28 modelos novos (acolchoada, colete, corta-vento, camisa aberta, camisa de praia, bomber/couro/jeans, moletom de zíper, oversized, regata de basquete, tricô, sobretudo, alcinha, top, 4 vestidos; baggy, bermuda cargo, bermuda jeans, pantalona, boca de sino, short com térmica, jardineira, agasalho, 3 saias; tênis de mola), 21 estampas de pano, 32 desenhos originais, 10 acabamentos (couro, jeans, cetim, paetê, tricô...), meias, luvas, brincos, fones, pulseiras, 10 formatos de óculos, 8 chapéus, máscaras de LED, respirador, mochilas, pochetes e bolsas.
- Loja separada por tipo e grupo, com a cor de cada peça e a câmera indo para o lugar certo (cabeça, pé, costas). "Sem ..." é de graça sempre.
- Conferido: as 950 peças vestidas em folha (0 erros), 114 compras seguidas pela loja (0 erros), regras 1.474/0.

## 1.13.0 (fim das travadinhas, /fps, escolha de graficos) - no ar 25/12 14:27
- Fila da placa limitada a 3 quadros (cidade/app.js: fila, cheia, marca, denovo) e limite de FPS "Automatico" (144 a 240) no lugar de Livre como padrao. Medido no Windows/DirectX: Serra livre 29 vaos >20 ms (pior 495), com teto 240 ou 3 na fila: 0.
- cidade/prepara.js + jogo/desenhos.js (gerado por ferramentas/desenhos.py): os 49 programas de desenho compilam em paralelo enquanto a cidade e montada; three.min.js foi mexido para pedir a PREPARA (PREPARA.pega) e para nunca apagar programa (releaseProgram). SE MUDAR QUALQUER SHADER: rodar o jogo com MAISINIT="window.GRAVA5J=[];" (servicos, clicador, /tmp/tour.js), salvar GRAVA5J em json e rodar ferramentas/desenhos.py; conferir PREPARA.R.faltou == 0.
- Shader do personagem: 14 s para compilar no DirectX (1.12.0), 6,8 s agora (estampa e acabamento numa conta so, leitura de ruido com nivel explicito). Continua grande; roda em segundo plano na tela de carregamento e fica guardado para a proxima vez.
- Sombra, nuvem, FXAA e outros efeitos usam textureLod: no DirectX os desvios agora sao pulados de verdade.
- Gente do cenario: esqueleto refeito 60/30/6 vezes por segundo (perto/longe/fora da vista); quem esta fora da vista nao e desenhado; montar pessoa dividido em pedacos.
- /fps 1, 2, 3, off (VIDEO.LEVE): VID.semL (cor lisa), VID.parado (sem animacao), VID.limpo (sem fio, moita, enfeite).
- jogo/escolha.js: primeira vez escolhe graficos e resolucao antes de carregar (sugere pela placa e nucleos); le APP5J.escolha quando o instalador novo existir.
- Carga no PC dele: 16,6 s para 15,3 s. PROXIMO: guardar a cidade pronta no computador para abrir rapido.

## 1.14.0 (25/12, tarde): a cidade montada fica guardada no computador
- cidade/guarda.js (GUARDA): depois de montar, guarda tudo no IndexedDB (94 MB, comprimido por um ajudante fora da tela). Chave = conteúdo dos arquivos que montam a cidade (lista FONTES); mudou um, monta e guarda de novo. Cópia estragada: joga fora e recarrega montando (testado estragando de propósito).
- Cada parte da cidade tem guarda()/volta(). Funções zona/naFrente (comunidade) e entrada.P são refeitas a partir de números (c.borda, c.vizi, entrada.de). Conferido: estado inteiro igual caminho por caminho; fotos de 8 vistas idênticas ponto a ponto; soma de 4000 pisos igual à da 1.13.0.
- cidade/pintura.js: mascaras() e planta() saíram de app.js porque são guardadas junto.
- Montagem 30% mais rápida com o MESMO resultado (26 impressões digitais iguais às da 1.13.0): lotear/naRua por quadrados, cruzamentos sem lista gigante, costa e perto com caixa em volta, Balde sem cópias.
- SOLIDOS e FISICA em tabelas (CX, PN, PM; ini/ent do chão). Memória depois de abrir: 689 -> 353 MB. Vazamentos: funções criadas dentro de quem monta a malha seguravam as tabelas (PILHA.solta agora mora fora).
- Tempos na máquina de teste (2 núcleos, sem placa): 1.13.0 26 s; 1.14.0 primeira vez 20 a 24 s, da segunda em diante 6 a 7 s.
- Testes: serviços 91/91 na cidade guardada, portas 814/814, degrau 105/0, cidade "Tudo certo", programa (Electron no Linux) guardou e abriu guardada.
- ferramentas/pag.py: PERFIL=pasta mantém o que foi guardado entre aberturas.

## 1.15.0 (25/12, 16h): tela de carregamento nova (pacote do usuário)
- jogo/abertura.js (ABERTURA.etapa/fim/erro): um vídeo só com a música dentro, capa.jpg de pôster e reserva, marca em SVG dentro da página, reflexo com a máscara 5J-Roleplay.png, barra e porcentagem vindas de diz() em cidade/app.js. Saiu o fundo azul, a placa, o parágrafo e a barra antiga (index.html).
- O vídeo se chama jogo/rio-da-serra.mp4.jpg de propósito: o programa já instalado (main.js 1.0.1) só baixa e abre js, png e jpg. O código lê os bytes e abre como video/mp4.
- Enquadramento só com CSS: --k escolhe o tamanho para caber o carro (x 90) e o personagem (x 1800, pés y 1022); faixas com a capa espelhada e suavizada. --u é a escala da interface.
- TEMPO em app.js: quanto da barra cada etapa vale (tempo medido), montando do zero e abrindo a cidade guardada.
- Som: volume da música x som geral; sem escolha, 30%; som geral no zero = mudo; botão guarda 5j.abertura.mudo; navegador que bloqueia som toca mudo e mostra "Ativar som".
- Computador de 2 núcleos: só a capa parada.
- Testes: ferramentas/abertura.html (carregador de mentira) no Electron: curto, 38 s com 2 voltas do vídeo, som bloqueado, mudo, sem vídeo, erro e tentar de novo, menos movimento, 9 tamanhos de tela; jogo de verdade do começo ao fim, cidade guardada, placa de vídeo caindo, servidor caindo e voltando.
- 1.15.1: o vídeo toca direto do arquivo (começa com os primeiros pedaços) em vez de esperar os 10 MB; se esse caminho falhar, lê inteiro e abre como Blob. O servidor passou a responder pedidos por pedaço (Range).

## 1.16.0 (carros novos e direção)
- `jogo/direcao.js`: cada eixo com o seu pneu, transferência de peso, tração na frente/atrás/quatro rodas, controle contra patinar, freio de mão, contravolante e troca de marcha. Moto deita antes de virar. Teste em `testes/direcao.js` (arrancada, freada, raio, resposta, desvio, freio de mão, ré e motorista só de teclado).
- 12 carros em `jogo/frota3.js` (Vendaval RS, Cometa V12, Ímpeto Evo, Raio EV, Kitsune GT, Estância XL, Fortaleza V8, Serrano 7, Caiçara T, Nimbo, Vila 1.0 Sedã, Cordial). `modelos.js` ganhou paralama alto (`crista`), cintura (`coca`), lado cavado (`cava`) e `pele(z,a)` para colar peças na lataria; carros antigos ficaram idênticos.
- Postura `baixo` para carro esportivo (a cabeça passava do teto, inclusive no Relâmpago). Câmera acompanha a derrapagem e a aceleração. Som próprio de V8, V12, elétrico.
- Concessionária com categorias, ordem de preço e tempo de 0 a 100.
- Preview: `ferramentas/veiculos.html`.

## 1.17.0 (motos novas e VIP)
- 5 motos em `frota3.js` (`FROTA3.moto`): Carioca 160 S, Noturna 700, Noturna 900, Centauro 1000RR e Sertão 1100. Ids `moto_carioca`, `moto_noturna7`, `moto_noturna9`, `moto_centauro`, `moto_sertao`.
- VIP na conta (`E.contas[u].vip = { ate, de, por }`, `ate: 0` = para sempre; administrador e dono já têm). Ações `vipLed`, `vipCarro`, `admin c:'vip'` (d em dias, 0 para sempre, -1 tira). Tabelas `MODS_VIP` e `LED_VIP` no catálogo. O visual do carro fica em `v.vip` e só é enviado se o dono ainda for VIP.
- Painel do jogador: `jogo/vip.js` (F10 ou /vip). Painel da equipe: aba VIP e botões na ficha da pessoa.

## 1.17.1 (direção refeita a pedido, 17:01)
- Reclamação: "o carro tá indo reto" e "o espaço tá dando drift, quero que pare o carro". Medido: com W apertado na esquina a 80 km/h o carro abria de 55 a 352 m, porque continuava acelerando; espaço com W levava mais de 200 m para parar.
- Agora: curva fechada com W em 14 a 16 m (carro) e 19 a 22 m (moto); o carro perde velocidade sozinho só quando a tecla fica apertada; espaço é freio forte (18 m a 100 km/h) e reto; nenhuma derrapagem. Não voltar com drift sem ele pedir.

## 1.17.2 — seta presa na tela do jogo (25/12, pedido das 17:24)
- `jogo/seta.js`: com dois monitores e tela cheia o mouse fica travado também nos menus e quem aparece é uma seta desenhada pelo jogo (clica, arrasta, rola, escreve, lista de escolha, cor). ESC reservado com `navigator.keyboard.lock` (tela cheia da página dentro do programa), então não solta mais o mouse. Opção em ESC, Mouse e mira: Automática, Presa no jogo, Livre (`localStorage 5j.seta`).
- Com um monitor só nada muda (seta do Windows nos menus).
- Teste: programa de verdade em tela virtual com mouse e teclado do sistema (XTest): criar personagem, faixa, nome, cor, mochila (arrastar, dois cliques), mapa, celular, chat, console, painel ADM, lista de resolução, barra de rolar, ESC, perder e recuperar a trava, um e dois monitores.

## 1.18.0 — barcos, jet skis, super iate de festa e CPF curto (25/12)
- `jogo/barcos.js`: Marola 38, Flecha 46, catamarã, dois jet skis e o super iate Soberano 62 (61 m, 3 andares). O iate tem `M.pisos` (onde dá para andar, com escadas) e `M.muros` (paredes), usados em `pisoVei`/`contato` de `jogador.js`; cada lugar tem `sai` própria; `cat.grande` = veste a 900 m, vaga em `C.ANCORA_G`, só quem tem a chave pilota, `irIate` (lancha da marina leva até ele), guardar de até 320 m.
- `jogo/festa.js` (IATE): pista que acende na batida, fitas, canhões, 8 convidados, DJ, 2 garçons, música por `MUSICA.barco`, bebida grátis (`iateBar`), luz de quem está a bordo à noite (`ilumina`).
- Quem está em pé em um barco manda e recebe a posição em relação ao barco (`m.s`, `m.l`, `J.sob`, `J.lo`; `comBarco` no jogo): ninguém fica para trás nem atravessa parede com ele andando.
- Barcos chegam na velocidade da ficha.
- CPF curto: `p.num` = ordem de entrada na cidade (`numera`, `E.ultNum`), aceito em tudo que pede CPF (`acha`); por dentro segue o código comprido (chave de `E.pers`). O número de cima da cabeça, da mochila, dos comandos e do painel é o mesmo CPF.
- Testes: regras 1581/0, rede 49/0, cópias 36/0, cofre 16/0, teclas 26/0; iate andado inteiro (31 pontos), 24 lugares, navegação, pulo e outra pessoa a bordo com o barco andando; 10 barcos e jet skis dirigidos; 3 viagens de rua.

## 1.19.0 — pneu furado (25/12, noite)
Pedido dele (17:18): "coloca também aí para os carros poderem furar o pneu".
- `jogo/pneus.js` (PNEUS): quatro rodas em bits (1 frente E, 2 frente D, 4 trás E, 8 trás D; moto só 1 e 4). Tiro ou faca na roda, tapete de prego da polícia e, às vezes, batida forte furam. O pneu esvazia em ~1,5 s, a roda abaixa, a carroceria inclina, solta faísca e faz barulho.
- `jogo/direcao.js`: com furo o carro perde aderência, puxa para o lado e tem teto de velocidade. Dá para segurar reto no volante.
- Trocar: E perto do veículo → "Trocar o pneu furado" (11 s; mecânico em serviço 5 s). O primeiro usa o estepe do carro, depois precisa do item `pneu` (posto, R$ 480). Oficina e mecânico devolvem tudo novo, com estepe.
- Tapete de prego: item da polícia (2 ao entrar em serviço), até 3 na rua por policial, some em 10 min, E recolhe.
- Viatura do BOPE é blindada: pneu não fura.
- Fotos dos itens `pneu` e `tapete` em `ferramentas/itens/coisas.js` → `jogo/itensImg.js` (59 itens).
- Testes: regras 1634/0, `testes/pneus.js` 696/0 (todos os carros e motos), direção certa em todos, rede 49/0, copias 36/0, cofre 16/0, teclas 26/0. No jogo: tiro acerta a roda certa, troca com estepe e com pneu da mochila, tapete a 74 km/h fura os quatro e o carro cai para 40 km/h.

## Em andamento (25/12, 18:20) — ordem combinada
Ele avisou que o limite de uso está acabando: "vai trabalhando até vencer o limite. Quando voltar, aí você continua onde você parou".
1. Mirante de festa em cada comunidade, na parte alta (não no topo), com vista da cidade e a loja de roupas do lado (#85). FAZENDO.
2. Prédios públicos maiores e mais bonitos por dentro e por fora, PRF na estrada da costa entre o Vale Imperial e a Enseada Real, com cones e barricadas (#71).
3. Ilhas com mansão, que dá para comprar e vender (#75).
4. Otimização geral (#77).
5. Instalador novo com opções de vídeo, DirectX/OpenGL, memória e placa (#76/#78).
6. Relatório final da revisão geral (#69).
7. Zerar o jogo, só depois de tudo, avisando antes (#80).

### Pedidos novos (25/12, 19:29 e 19:31)
- Máscara: "não tem opção de tirar" e "a boca do personagem tá saindo pra fora da máscara". Conferir as outras roupas também. FAZENDO junto com o mirante (1.20.0).
- Casas abertas (#86): "algumas casas no centro, na favela, elas têm uma porta aberta, mas sem mobília dentro mesmo, para as pessoas conseguirem entrar, caso precisar esconder alguma coisa"; na favela, "algumas casas estejam com a parede quebrada para conseguir sair em outras … como se fossem umas rotas mesmo, para quando estiver trocando contra a polícia, ou fac contra fac". Fazer logo depois da 1.20.0, antes dos prédios públicos.
- Baú (19:31): quem entra só para ver a casa à venda estava usando o baú. Tirar o acesso. FAZENDO na 1.20.0.
- Quadras das comunidades (19:32): "algumas quadras estão com a entrada no fundo, onde é um barranco … preciso que a entrada fique pela rua". FAZENDO na 1.20.0.
- Fábricas (#87, 19:33): "fábricas de droga, de arma, dessas coisas. Cada [facção] vai ter a sua … você está distribuindo aí o que cada uma vai produzir e vender … as fábricas tem que ser dentro das facções"; e "uma ou duas [facções] nas mansões … nas partes nobres … de arma ou munição". Fazer junto com as casas abertas (#86).
- Ordem combinada às 19:34: 1.20.0 (mirante, máscara, baú, quadras) → casas abertas com rotas + fábricas nas facções + 2 facções na parte nobre → prédios públicos e PRF → ilhas → otimização → instalador → relatório → zerar.
- Carros (19:34): tirar os carros de enfeite da garagem das casas que estão à venda. FAZENDO na 1.20.0.
- Blindagem (#88, 19:35): oficina com nível 1, 2 e 3, "valor meio alto"; "no VIP a pessoa consegue só ir lá e blindar também". Logo depois da 1.20.0.
- Iate (19:43): "tá faltando luzes"; "conserta minha visão nas cadeiras, que a visão tá indo lá pra longe. Conserta também … na hidro aqui em cima … revisa tudo". FAZENDO na 1.20.0.
- Iate (19:46): "tentei colocar o helicóptero lá no heliporto e não foi … tá passando direto". Fazer o helicóptero pousar e acompanhar o iate. FAZENDO na 1.20.0.
- (20:12) ORDEM NOVA combinada: 1) fechar 1.20.0; 2) PRÉDIOS PÚBLICOS (pronto-socorro maior e mais bonito, SAMU, bombeiros, PM, Civil, BOPE, base militar do Exército nova, PRF no lugar novo entre Vale Imperial e Enseada Real com cones e barricadas), por dentro e por fora; 3) fábricas dentro das facções + 2 facções nas mansões + casas vazias abertas + rotas de parede quebrada; 4) blindagem 1/2/3 e VIP; 5) ilhas; 6) otimização; 7) instalador; 8) relatório; 9) zerar (avisar antes).
- Iate na 1.20.0: luz da noite guardada nos vértices (jogo/barcos.js banha/luzEm, LZ), fitas/janelas/brilhos/água acesa em jogo/festa.js (noturno), luzN por iate (baixa com festa), câmera perto nos assentos (jogo.js nv/comNave/ondeEsta), timão perto = V, helicóptero pousa e anda junto (veiculos.js pisoNave/bateNave/levaNave/trocaNave; nucleo.js pousaNoIate/comIate/soltaDoIate), casco por caixas. Shader dos veículos mudou: uCarro 2 = iate (desenhos.js atualizado à mão, faltou == 0).
- (20:13) ORDEM CONFIRMADA PELO USUÁRIO: 1) fechar 1.20.0; 2) prédios públicos; 3) facções e favelas (#86 #87); 4) ILHAS com mansão (#75); 5) BLINDAGEM (#88); 6) otimização (#77); 7) instalador (#76/#78); 8) relatório (#69); 9) zerar (#80, avisar antes).
- (20:20) ROUPAS DAS FACÇÕES (entra no passo 3, com #86/#87): cada facção tem 2 estilos próprios (manga curta e manga comprida), máscara exclusiva e mochila própria, no tema de um país. Vila dos Pescadores = Israel; Morro do Vigia = Brasil; Pedra Lisa = Turquia; Santa Rita = Alemanha; Morro do Cruzeiro = Estados Unidos; Vila Esperança = Portugal; Alto do Ipê = África do Sul; Complexo da Alvorada = Japão (escolha minha: sol nascente). Prometido: só quem é da facção consegue pegar. Ele disse que vai mandando mais coisas para anotar.

## 1.20.0 (25/12, noite)
- Mirantes de festa nas 8 comunidades (terraço, som, bar, DJ, loja de roupas), som ligado por jogador e desligado sozinho depois de 4 min vazio.
- Tirar roupa: botões na loja e em Mochila > Roupas ("Vestindo agora"), comandos /mascara /chapeu /oculos /bolsa /luva /fone /cordao /relogio. Máscaras refeitas (membrana lisa em cima da boca, sem aba na bochecha, sem vinco, barra só no pescoço).
- Pele atravessando a roupa: ferramentas/gente/cobre.js agora mede em 84 poses do jogo (ferramentas/gente/poses.json) e grava rc_/ro_ em panos.js e panos2.js. SEMPRE partir dos panos originais (git d279df7) antes de rodar com --grava. Pontos que atravessavam em alguma pose 11364 -> 7308 com a pele escondida -> 5827 (os que sobram são entrepernas, axila de roupa larga e poses de dança).
- Baú de casa à venda bloqueado; quadras com entrada pela rua (10 de 10 andadas); sem carro nas garagens das casas à venda; meio-fio de ladeira não vira mais parede invisível (solidos.js, altura = área/largura).
- Iate: 128 lâmpadas guardadas nos vértices, câmera perto em 24 lugares, helicóptero pousa/anda/decola com o iate, casco e paredes por caixas; barco sem piloto para logo.
- Testes: regras 1847/0, rede 49/0, copias 36/0, cofre 16/0, teclas 26/0, degrau 105/0, pneus 696/0, direção certa em todos, portas 814/814, 370 pontos livres, PREPARA.R.faltou 0.

## 1.21.0 (solta em 25/12 à noite: prédios públicos + luzes do iate)
- Prédios públicos em `jogo/publicos.js` (casca no carregamento, móveis em fatias quando alguém chega perto). Lotes testados em `/tmp/mir/lotes.js`: hospital 58x42 no lugar do Hospital Municipal decorativo, SAMU no lote do pronto-socorro antigo, PM 52x44, Civil 40x34, BOPE 48x42, bombeiros 46x40, PRF 46x36 em (2264,523) na Estrada Costeira, Exército 120x96 em (2443,1592).
- Pedido de 20:53: luzes na pista do iate (pista de dança: piso de LED e canhões; e em volta do heliponto). Entra ANTES de soltar a 1.21.0.
- Pedido de 20:54 (entra junto com facções e favelas): tematizar cada favela com coisas do país dela (bandeiras, bandeirinhas nas ruas, muros pintados, faixas). Pescadores = Israel; Vigia = Brasil; Pedra Lisa = Turquia; Santa Rita = Alemanha; Cruzeiro = Estados Unidos; Vila Esperança = Portugal; Alto do Ipê = África do Sul; Alvorada = Japão. Só bandeiras e cores nacionais atuais.
- Conferido antes de soltar: publicos 353/0 (todos os cômodos alcançáveis), regras 1963/0, rede 49/0, copias 36/0, cofre 16/0, teclas 26/0, degrau 105/0, pneus 732/0, direção certa em todos, portas 814/814, 370 pontos fora de sólido, faces sobrepostas: 42 prédios com 3 restinhos (0,1 m², 0,08 m² e 0,03 m²). `testes/coplanar.js predios [tipo]` agora olha os prédios públicos com móveis (achou e corrigi: telas, plaquinhas das portas, réguas de gases dentro da parede, bandeira sem desenho no verso, produtos da máquina atrás do painel, quadros de aviso).
- Caminhões: cabine preta corrigida (normal zerada) e caixa de roda de verdade recortada na lataria e na porta (antes a lataria passava por cima do pneu e piscava).
- Pose deitado: mãos no colchão. Festa do iate liga/desliga e volta para a luz calma. Desenhos regravados: 50 programas, faltou 0.
- Montagem dos móveis em fatias na máquina de teste (2 núcleos, sem placa): pior quadro hospital 30,7 ms, Exército 16,4 ms, BOPE 13,2 ms.

## 1.22.0 (facções e favelas)
- País de cada favela em `cidade/dados.js` (DADOS.paises, DADOS.bandeira = polígonos 3x2). `cidade/favela.js`: atlas de pichação ganhou uma fila com as 8 bandeiras e as tintas (SH = 2304); murais, muros listrados, bandeirinhas, bandeiras nas lajes, pórtico nas entradas (`portais`), escadarias pintadas (cidade.js `espelho`), e uma obra típica por país (MARCO torii, farol, bola, baloes, portao, liberdade, galo, baoba).
- Quartéis: pontos `t: 'quartel'` no fim de pontos.js (8 QGs com `morro`, platô achado por MARCO.quartel; 2 mansões `nobre`). Desenho em `jogo/quarteis.js` (usa PUBLICOS.KIT). Pontos de interação em planta.js (PUB.quartel, PUB.mansao). As bases do território agora são os quartéis (ferramentas/lugares.js).
- Produtos: CATALOGO.RECEITAS por fábrica e FAB_FAC (0 metal/aço e peças, 1 pólvora, 2 coletes, 3 estufa, 4 ferramentaria/lockpick, 5 pistola, 6 laboratório, 7 munição 9 mm, 8 mansão armas pesadas, 9 mansão munição de fuzil). Clandestino só vende folha, reagente, sucata e lockpick. Loja da facção: facLoja, facComprar, facEstoque; facção sem ninguém se abastece sozinha (abasteceFac). Roupas: `fa<i>_curta/berm/longa/calca/bone/tenis/masc/moch` (facRoupa), bandeira no shader (corpo.js função `pais`, campos paisT, paisM, paisC).
- Casas vazias: `t: 'abandono'` (est trinca nas favelas, casarao e galpao na cidade), parede quebrada = `quebra` + `miolo`. Os 3 galpões antigos das fábricas viraram galpões abertos.

- Conferido antes de soltar: publicos 1056/0 (agora também confere se o carro de enfeite e o tipo de pessoa existem: um nome errado na garagem da mansão parava o jogo de quem chegasse perto), regras 2121/0, rede 49/0, copias 36/0, cofre 16/0, teclas 26/0, degrau 105/0, pneus 732/0, direção certa em todos, portas 810/810, 372 pontos fora de sólido, cidade "Tudo certo", 46 lugares novos visitados no jogo com faltou 0 e nenhum texto registrado depois do carregamento. Roupas das 10 facções fotografadas de frente e de costas; menus Loja, Fábrica, Baú, Cofre, Guarda-roupa e Base abertos no jogo.

## PEDIDO NOVO de 26/12 00:20 (ferramentas/pedidos/MADRUGADA.txt, 28 seções, testes 01 a 122)
Palavras dele: "Vai fazendo de acordo com o que você já tá fazendo... do jeito que você acha melhor. Só não reseta o jogo antes de acabar de fazer tudo que os prompts mandam e o que você já esteja fazendo". O pedido novo vale mais quando contradiz o antigo (cofre, rádio por facção, roupa só de membro, NPCs/soldados: tudo isso SAI).
Ordem combinada com ele (uma versão por etapa, ler a seção no arquivo antes de cada uma):
1. 1.23.0 Ilhas com mansão: SOLTA.
2. (SOLTA na 1.24.0) Leves: 20.1 sem dica de tecla, 20.2 logo no topo, 21 rádio aberto, 26 armas Tab/roda e números = gestos, 01.1 roupas das facções em toda loja, 09 telefone 123-456, 16 abastecer na bomba, 23 mapa com lista à direita, 08 painel ADM com quantidade.
3. Economia: 02 minigames, 03 venda por jogador, 04 tira cofre (registrar saldos antes), 05 salário, 06 comissão 10%, 07 baú empilha; + blindagem 1/2/3 e VIP de graça (#88).
4. Veículos/armas: 12 garagens, 13 pacote inicial, 25 VIP, 17 trânsito, 19 cones PRF, 24 carona atira.
5. 14 empregos/estabelecimentos/sem NPC, 15 Lava Jato, 18.1.
6. Celular: 10 Fotograma, 11 classificados.
7. Mapa: 18.2 barricadas, 18.3 portões, 18.4 mansões maiores, 18.5 favelas menores, 18.6 bairros nobres.
8. 01.2 a 01.4 roupas, máscaras e caimento.
9. 22 áudio.
10. 27 otimização (#77), instalador (#76/#78), 28 testes e relatório (#69). POR ÚLTIMO o reset (#80), avisando antes.
Avisado a ele: marcas reais viram modelos com desenho e nome próprios (inclusive o classificado); teste com vários jogadores aqui é só simulado.


## 1.23.0 (ilhas com mansão)
- 5 ilhas em DADOS.ilhas (Sol 35 mi, Lua 29, Palmeiras 24, Tesouro 19, Namorados 15). `jogo/ilhas.js` desenha casa, piscina de entrar, palco, heliponto e píer; ids de casa 'i0' a 'i4' em lugares.js. Venda para outra pessoa ou para a imobiliária por 70% (vale para toda casa).
- Conferido no jogo: comprar no píer/porta, porta trancada barra quem não tem chave (parou em 2,46 m; dono entrou), baú, bar, roupas, som e luzes da festa, superiate, lancha e helicóptero guardados na marina/aeroclube e chamados na ilha, piscina com água na altura certa, noite e dia, 5 estilos fotografados. publicos 1366/0, regras 2164/0, rede 49/0, copias 36/0, cofre 16/0, teclas 26/0, degrau 105/0, pneus 732/0, direção certa, cidade certa, portas 0 pontos em sólido, desenhos faltou 0.
- Bug antigo achado: superfícies que fecham num ponto saíam pretas (corrimão do iate, topo do guarda-sol). `direc` em cidade/moveis.js; 1380 normais zeradas -> 0.
- Não corrigido: garrafas da adega se encostam (faces sobrepostas até 1,9 m²).

## PEDIDO de 26/12 01:08 (no meio da etapa 2)
Palavras dele: "Aproveita e todas as casas, você vai deixar no mesmo lugar, só vai deixar realista. Todas as casas, uma em uma, deixa mais realista. Tanto casa da favela, tanto as mansões, tudo, tá? Você vai mexer nas animações dos personagens também. Você vai mexer em toda a mecânica, todo o jogo, beleza? Consertar todas as animações, melhorar as animações, tanto de andar, correr, atirar, pular, agachar. E também as casas, carros também, batida, pneu furar, tudo."
Encaixe avisado a ele: carros/batida/pneu na etapa 4; animações numa etapa só (4b) logo depois; casas realistas na etapa 7 (mapa), sem mudar de lugar. Pergunta feita e sem resposta: ainda diminuo as favelas (18.5) ou fica do tamanho que está?
- Anotado para o caimento (etapa 8): bermuda tactel sentada no chão solta uma argola de pano na barra, perto do joelho.
- RESPOSTA dele (01:14): primeiro diminuir as favelas (um pouco, tirando algumas casas), depois deixar realistas as casas que ficarem. Manter TUDO que já tem nas favelas: campinhos, local de festa, salão, lojas etc. Não mover as que ficam.

## 1.24.0 (etapa 2, leves)
- 20.1: sem nenhuma dica de tecla na tela (TELA.dicas saiu). 20.2: `jogo/logo.png` 40 px a 12 px do topo em 1080p (#logo5, só com body.jogando); conferida em 8 tamanhos de tela.
- 21: rádio sem dono, sem senha, sem lista; ninguém entra sozinho em frequência; ao sair do jogo volta desconectado.
- 26: números = gestos (`JOGO.gestosNum`, action `gestosNum`), Tab segurado e rodinha = armas; preferências antigas (v2) perdem os atalhos de arma; trocar de lugar no veículo = Y. Barra de atalhos 1 a 5 da mochila saiu. FALTA: roda de armas como passageiro (24, etapa 4).
- 01.1: peças dos países em todas as lojas (aba Países), sem trava; conjuntos salvos (action `conjunto`, até 12). Sair da facção não tira mais a roupa.
- 09: telefone 123-456 em `p.tel`; mensagens, contatos e anúncios guardam o CPF interno; `E.telVelho` = mapa do número antigo.
- 16: `jogo/bombas.js` (caminho em volta do carro, bico, mangueira). Dinheiro reservado em `p.resAb`. 44 modelos com lugar do tanque conferido; outra pessoa vê a mão a 4 mm do lugar (simulado).
- 23: mapa com Serviços / Facções ativas / Facções inativas; ativa = tem membro cargo 4; evento `facs`.
- 08: ADM, aba Itens, tela de quantidade (minha mochila, CPF, baú de facção), recusa se não couber.
- Conferido: regras 2273/0, publicos 1366/0, rede 49/0, copias 36/0, cofre 16/0, teclas 32/0, degrau 105/0, desenhos faltou 0. Não testado: duas pessoas de verdade.

## 1.25.0 (etapa 3, economia e blindagem)
- 07: itens iguais numa pilha só (`itens.js`: LIM 100/10.000/10.000/1.000), estado por unidade em `d`/`u`, escolher qual tirar, metade, tudo, dividir, Organizar.
- 02: `jogo/producao.js` (servidor) e `jogo/oficio.js` (tela): 5 desafios (seq, memo, faixa, instante, manter), lotes, reserva por lote em `p.resFab` {m, b, f}. Material sai da mochila e, no que faltar, do baú (de Soldado para cima). 8 lotes jogados no jogo com teclas de verdade em 99 s, passando pelos 5 tipos.
- 03: balcão da facção com expediente, estoque, preço, proposta e aceite; destino do dinheiro configurável pelo dono (padrão: dono). Sem vendedor não vende.
- 04: cofre da facção saiu; saldos antigos em `E.cofres`, ADM > Economia paga.
- 05/06: R$ 1.500 na virada do dia da cidade e 10% por lote; ADM muda os dois; "Meus pagamentos" no QG.
- #88: blindagem em MODS.blind (60/140/260 mil) e MODS_VIP.blind (grátis, vale enquanto for VIP); tabela `BLIND`. 400 tiros por nível: entram 100%, 52%, 26%, 8%. Tiro na lataria agora estraga o carro (campo `vl`).
- Conferido: regras 2516/0, publicos 1356/0, rede 49/0, copias 36/0, cofre 16/0, teclas 32/0. Venda entre duas pessoas só simulada.

## 1.26.0 (etapa 4, veículos e armas)
- 12: `ferramentas/patios.js` grava `jogo/patios.js` (78 pontos; 26 bases com 2 de frota e 1 pessoal). `jogo/frotas.js` (servidor), `jogo/patio.js` (tela), `jogo/veicImg.js` (fotos). Frota por organização em `FROTAS`/`FROTA_FAC`, a mesma unidade não sai duas vezes, largada volta sozinha.
- 13: pacote do iniciante (R$ 5.000 e moto, hatch ou picape) uma vez por conta (`conta.pac`).
- 17: trânsito e carros parados com os modelos de verdade (`cidade/carrosM.js`, 14 modelos em 3 níveis).
- 19: `ferramentas/cones.js` grava `jogo/conesD.js` (65 cones); `jogo/cones.js` desenha, derruba e devolve. Trânsito freia a 27 km/h e segue o desvio (`e.con` em cidade.js). Folga medida: carro 0,70 m, ônibus 0,28 m.
- 24: `jogo/carona.js`: carona de carro, moto e helicóptero mira e atira pela abertura do lugar; vidro desce para todos; tiro para dentro do carro não sai nem gasta bala; motorista não atira (servidor também recusa).
- 25: armas em `jogo/armas.js` (4 comuns e 5 VIP), luneta, aba Armas VIP, regras de VIP no servidor; quatro veículos VIP na garagem.
- Batida: `jogo/amassa.js` afunda a lataria onde pegou (servidor guarda até 8 marcas em `v.am`), quebra vidro, faísca e som ao raspar; outro carro atingido também marca. Pneu: estouro com borracha voando e puxão.
- Conferido: regras 2917/0, publicos 1356/0, rede 49/0, copias 36/0, cofre 16/0, teclas 32/0, degrau 105/0, pneus 816/0, trafego 0 erros, cidade certa, direcao 0 problemas, desenhos faltou 0 (52 programas), 24 a 45 desenhos por quadro. Segundo carona só simulado.
- ESPERA (etapa 4b): dedos da mão da frente abertos no fuzil; anel de pano no tactel sentado (etapa roupas).

## 1.27.0 (etapa 4b, animações)
- Ferramenta de conferir: /tmp/fita.js + fita.sh (tira de quadros de um roteiro, só o boneco e uma grade).
- Pulo: parado encolhe e abre os braços; correndo vira passada larga (perna da frente é a que já estava indo, braço contrário). `saltoPose` em anima.js, tabela `AR`. Descer degrau não usa a pose de pulo (`S.saltou`).
- Mira de fuzil: coronha no ombro, cotovelos para baixo, tronco de lado, rosto na arma, mão da frente fechada no guarda-mão. Coice levanta o cano.
- Recarga: tirar o pente, buscar na cintura, encaixar, puxar o ferrolho, no tempo de cada arma (`RECL`, `RECP`).
- Soco: punho fechado e reto, quadril e tronco entram junto. Agachado: braços prontos na frente.
- Andar, passo, trote, corrida, freada, virar, de lado, para trás, rolar e cair conferidos quadro a quadro e mantidos.

## 1.28.0 (etapa 5, empregos, posse e Lava Jato)
- 14: `jogo/negocios.js` (servidor) e `jogo/estab.js` (tela). Unidade = nome do lugar (`E.neg[nome]`: dono, eq, preco, disp, fac, h). Compra, convite pelo número, gerente/funcionário, expediente por unidade (`J.serv.u`), chamado de funcionário (celular > Trabalho), ADM > Estabelecimentos. Dono recebe 10% das vendas (`E.cfg.lucro`).
- Oficina e atendimento do hospital dependem de gente: `NG.humano` manda o pedido para quem está em serviço; sem ninguém responde `semFunc`. Quem está em serviço faz para si mesmo. Lojas, roupas, barbearia, concessionária, cirurgia e bomba continuam por conta do cliente.
- Todos os NPCs saíram (`MUNDO.povo` não cria mais ninguém; assentos do cassino liberados).
- 15: Lava Jato com fila, desmanche de 60 s em volta do carro (`ESTAB.guia`), peças saindo para todos (`v.dz`), dinheiro em mãos, repasse uma vez só, histórico, cancelamento sem estragar nada. Emprego oculto `lavajato`. ADM muda o valor por categoria (`E.cfg.desm`).
- FALTA (vai com a etapa do mapa): 18.1, mudar os Lava Jatos de lugar, grades e portão da facção (`NG.facDe`).

- (26/12 12:17) Pedido: voltar as marcas no chão (garagem: círculo verde com o nome; e os outros lugares) e o aviso de tecla para entrar no carro etc. "muito difícil de saber onde tá as coisas". PRIORIDADE antes do celular.
- (26/12 12:18) Pedido: refazer os 3 carros iniciais (picape tipo média moderna, não "tem nada a ver com a Amarok"): "rebaixados e mais realistas e bonitos". Depois os outros carros. Fazer logo depois das marcas no chão, antes do celular.

- (26/12 12:21) guardar carro pelas garagens. (12:24) entrar pela porta mais perto; conserto não trocava o pneu.

## 1.29.0 marcas no chão, teclas na tela, guardar, porta mais perto, pneu no conserto
- `jogo/marcas.js` (MARCAS): círculo e nome no chão, garagem verde, resto amarelo, até 10 perto. O pontinho de patio.js saiu.
- `TELA.dicas` voltou (E do lugar, F entrar/sair, U trancar, G motor, Y volante). `avisosVeic` e `portaPerto` em jogo.js.
- Garagem: seção Guardar no menu (30 m) e E dirigindo a até 26 m. Garagem da base também.
- Conserto (oficina, kit, ADM, liberação do seguro) zera `pn`.
- Celular novo (social.js, fotos.js, apps.js) já está no código, com os ícones escondidos: `APPS.PRONTO` só com `globalThis.SEMAPPS === 0`. Ligar quando terminar os testes.
- Limite de mensagem do servidor: 48 KB (fotos).
- (26/12 12:30) Pedido (voz: "maçãs" = mansões): mansões mais bonitas e coisas funcionando: sentar nas poltronas/sofás, usar a piscina (nadar), sentar na hidromassagem. Vai com a etapa do mapa/casas, mas poltronas, piscina e hidro primeiro, logo depois dos carros.

## 1.30.0 os três veículos iniciais refeitos (Amazonas V6, Gaivota GTS, Sertão 1100)
- Modelagem nova em `ferramentas/carros3d/` (Python com bpy num venv: `python3 -m venv /tmp/bl; /tmp/bl/bin/pip install bpy scikit-image`). `base.py` (superfície por função, recortes, barras, tornos, rodas), `monta.py` (partes e prévia), um arquivo por veículo, `exporta.py` grava `jogo/carrosHD.js`. `python exporta.py .0085 amazonas,gaivota,sertao` (a lista tem que ter TODOS, ele regrava o arquivo inteiro).
- `jogo/carroHD.js`: `casca` troca a lataria do modelo antigo (def com `hd:`), mantém interior e medidas; `moto` troca tudo; `leve` é a versão de longe.
- Pintura do shader com reflexo de cidade e verniz mais forte (vale para todos os carros). Vidro mais escuro de fábrica nos dois.
- Triângulos: picape 78 mil de perto e 8,6 mil de longe; hatch 60 mil / 6,6 mil; moto 58 mil / 7,8 mil. Antes 45 a 60 mil.
- Falta: passar os outros 40 veículos para esse modo.

## Pedido 26/12 13:29 (PRIORIDADE)
- "Diminui as favelas bastante... bem, bem, bem... Diminui todas." Tirar muitas casas de TODAS as favelas (mantendo campinho, festa, salão, lojas, bases, mirantes).
- "adiciona todas as barricadas em todas as entradas, igual eu falei" (MADRUGADA 18.2/18.3).

## 1.31.0 (26/12) mansões funcionando
- jogo/usos.js: sentar em cadeira, sofá, poltrona, banqueta; deitar em cama, rede, espreguiçadeira; banheira e hidro (pose 'imerso'). Vale nas casas, nas ilhas e nos prédios.
- Piscinas das ilhas e das mansões nobres (350) com água de verdade, dá para nadar e mergulhar; deck, escada e espreguiçadeira. BUG corrigido: a água das piscinas era pedida antes de existir e nunca aparecia.
- Testes: regras 3081/0, publicos 1356/0, teclas 32/0, rede 49/0, portas 810/810, 12 modelos de mansão com entrada/saída da piscina, faltou 0.
- Trânsito: carros andavam até 70 cm dentro do asfalto nas pontas da Avenida da Travessia e em cruzamentos (512 de 120000 medidas); agora as rodas seguem FISICA.via. Modelos refeitos com meshoptimizer (ferramentas/transito.js).

## Pedido 26/12 13:39
- Quem tem lockpick rouba as lojinhas/loja de variedades do mapa. Durante o roubo: aviso para a polícia com local, marcado no mapa ("roubo em andamento"), para virar ação. Fazer DEPOIS das favelas.

## Pedidos 26/12 13:47 e 13:51
- Cada facção: carro próprio, caminhão com baú grande e moto (feito em catalogo FROTA_FAC; frotas.troca). 10 facções e 9 motos comuns: a 9ª e a 5ª dividem o modelo -> criar mais uma moto quando refizer os veículos.
- Teclas: deixar a MESMA tecla em dois comandos diferentes.

## Pedidos 26/12 13:52 a 13:54
- Saiu atualização -> a cidade de cada um reinicia sozinha (feito: evento 'ver', J.reinicia). É REINICIAR, não zerar.
- Área segura (safe zone): praça, píer, delegacias, hospital, SAMU, bombeiros e parecidos. NÃO nas favelas.
- Revistar só se a pessoa estiver com a mão para cima ou algemada. Senão, não consegue.

## 1.32.0 (26/12) favelas menores
- Raio .52, altura .53 (dados.js). Área m² antes->depois: Alvorada 537.120->146.988; Ipê 279.396->78.912; Cruzeiro 252.036->68.256; Esperança 305.820->83.088; Pedra Lisa 229.140->62.748; Vigia 241.416->64.476; Santa Rita 495.972->149.616; Pescadores 262.980->72.252. Casas ~39.700 -> ~10.300. Alvorada/Céu Aberto e Santa Rita/Morro do Rio aproximados. Fotos e números em ferramentas/relatorio.
- Barricadas em todas as entradas de rua (FAVELA.barreiras), 4 modelos, duas fileiras desencontradas; trânsito passa em zigue-zague. FALTA: vielas a pé, portões gigantes (18.3), mansões das facções.
- Frota por facção (carro, caminhao_fac baú 150, moto); tecla em dois comandos; reinício automático na atualização.
- Terra liberada em volta das favelas está de mata: usar na expansão dos bairros (18.5/18.6).
- Testes: regras 3081/0, publicos 1356/0, rede 50/0, teclas 40/0, copias 36/0, cidade 45 certos 0 falhas, portas 808/808, trafego 0 em parede, faltou 0, 60 donos migrados com baú.

## Pedido 26/12 14:08
- "Falta material": bancada tem de dizer onde pegar cada material e marcar no GPS.

- 26/12 14:12: lista da frota confusa -> juntar por modelo ("3 disponíveis").

## Pedido 26/12 14:17
- Tirar TODOS os carros de enfeite: os que circulam e os parados. Só os dos jogadores (e frotas/serviço).

## Pedido 26/12 14:18
- Paraquedas (item, abrir na queda, planar, os outros veem).

## 1.33.0 (26/12) ação
- jogo/acoes.js (regras) e jogo/acao.js (tela): áreas seguras (praça, píer, marina, 5 delegacias, hospital, SAMU, bombeiros, agência), pintadas de verde nos dois mapas; roubo de mercadinho, posto e farmácia com lockpick (fechadura, 60 s na loja, R$ 2.600 a 6.400, 20 min por loja, 8 min por pessoa), polícia em serviço recebe aviso, sirene e marca vermelha.
- Revistar: só mão para cima ou algemado, para todo mundo (cidadão pega dinheiro e itens; VIP não sai).
- Bancada: "Onde pegar os materiais" com rota no GPS. Garagem da base: uma linha por modelo.
- Testes: regras 3168/0. Não testado com duas pessoas de verdade.

## Pedido 26/12 14:20
- Falar (perto e rádio) mesmo com menu, documento, mochila, celular ou mapa aberto.

## Pedido 26/12 14:24
- Oficina: a câmera fica rodando e buga ao consertar. Travar a câmera na peça que está sendo mexida.

## 1.34.0 (26/12) rua só dos jogadores
- DADOS.carros = 0: sem trânsito, sem carro parado, servidor não cria carro NPC (o.civis). Voltar: carros: 1 e civis: 60. carrosM.js (2,6 MB) ainda é carregado: tirar na otimização.
- Falar com N/K com qualquer janela aberta (teclas.js, captura), menos escrevendo.
- Oficina: jogo/olhar.js, câmera parada na peça mexida, arrastar gira. 0 vezes dentro do carro/parede em 95.040 quadros.

## Pedido 26/12 14:26 (VIP)
- Oficina: insulfilm até 100% para VIP; mais modificações só do VIP: cor da lanterna, farol personalizado, e outras.

- 26/12 14:29 URGENTE: irmão instalou o jogo; depois do vídeo fica só a vista de cima da cidade (praia), sem o menu Jogar online / sozinho. Consertar.
- 26/12 14:34 ARRANHA-CÉUS perto das favelas: embaixo tem uma base onde a pessoa aperta e é teleportada para o topo, para invadir de paraquedas. Pontos estratégicos perto de cada comunidade.
- 26/12 14:43 UM SERVIÇO POR VEZ: quem já tem emprego só entra em outro depois de se demitir.
- 1.34.1 (urgente, saída de /tmp/rel): menu de entrada sempre aparece (tenta/vigia/socorro em jogo.js), FALHAS em index.html, POST /falha e GET /falhas no servidor (motivo das falhas nos computadores dos outros). Causa exata no PC do irmão NÃO confirmada: não reproduziu aqui; ver /falhas.
- 26/12 14:48-14:53: perguntou como passar tudo para as contas do pai (GitHub, Render, Supabase) e Unity. Respondido no chat com o passo a passo. DEPOIS disse: "não precisa mexer nisso, só perguntei, mexe no jogo". NÃO mexer em hospedagem nem instalador até ele pedir.

## 1.35.0 (26/12)
- Oficina: aba VIP; insulfilm até 100% para VIP (C.MODS.vidro.vip); acab, far/farC, lant/lantC, seta, filme, luzi em C.MODS_VIP; uniformes uVip/uFar/uLan/uFil/uInt em visual.js; farC em app.js dá a cor do facho (a "Cor do farol" comum não mudava nada na luz: agora muda).
- Um serviço por vez: preso1() em nucleo.js, NG.equipes/saiTudo em negocios.js, demiteAntes() em jogo.js. Demitir sai também da equipe de estabelecimento. Dono com outro emprego precisa se demitir para trabalhar no próprio balcão.
- Provas: regras 3223/0.
- 1.35.1: CAUSA do "só aparece a cidade": som.js devolvia dois `saida` (função e nó de áudio); com saída de som escolhida no ESC, CONFIG.comeca() quebrava antes do menu. Achado por GET /falhas (RTX 3050, 14:51). Agora SOM.trocaSaida(). A opção de trocar a saída também nunca tinha funcionado; agora funciona.

## 1.36.0 (26/12)
- Arranha-céus: 8 pontos k:'torre' no fim de jogo/pontos.js (perto=favela, H=altura do terraço), lote achado em cidade.js pontos() a ~95 m da borda do morro; desenho em OBRA.torre; PLANTA T.torre: elevador (rua), elevador desce (terraço), loja 'salto'. Ação torre no nucleo. Nenhum outro lugar mudou de posição.
- Paraquedas: jogo/paraquedas.js (PARA). Item 'paraquedas' (R$ 900, 1 salto) no terraço e no Arsenal. Queda livre abaixo de −8,5 m/s com mais de 12 m; Espaço abre; W mergulha, S freia, A/D vira, X solta. Poses 'queda' e 'para' no fim de PCOD. paraAbre/paraFim no servidor (limite 32 m/s com ele aberto). Passageiro de helicóptero salta com F.
- Provas: regras 3260/0; salto das 8 torres chegou na favela (7 no telhado, Pedra Lisa passou por cima), mar, freio, mergulho, helicóptero, queda sem paraquedas derruba; outro jogador visto em queda e com velame (simulado).
- 26/12 15:25 CERCAR AS FAVELAS COM CASAS: em volta de todas as comunidades, para só dar para entrar pelas ruas. Nas mansões das facções, muros mais altos. Ninguém entra por fora das ruas.
- 26/12 15:28 LIGAR OS APPS DO CELULAR: Vitrine (OLX), Fotograma e Zap (mensagens tipo WhatsApp).
- 26/12 15:35 PAINEL SÓ DO DONO: silent, ESP e aimbot, tudo ajustável (só conta dona, conferido no servidor).

## 1.37.0 (26/12)
- Portões gigantes das 10 bases: regras em jogo/portoes.js (PORTOES), tela em jogo/portaoV.js; medida em PLANTA.PUB.quartel/mansao.portao; ponto t:'portao'. Só membro (ou base sem dono, ou ADM) abre e fecha; visita toca o interfone; não fecha em cima de gente/carro; muro na frente dos QGs; guichê de venda foi para a calçada (facVenda). Muro das mansões 5,2 m.
- Cinturão: cinturao(f) em cidade.js fecha a volta das 8 favelas com ~1.900 casas e muros; só ruas entram (51 entradas, todas com barricada). Prova: testes/cerco.js (anda de fora; e por dentro chega em campinho, mirante, loja, base).
- Decisão: ruas das favelas NÃO têm portão (moradores e lojas ficam lá dentro); o portão é só na base.
- Provas: regras 3293/0, rede 50, teclas 40, copias 36, cofre 16, portas 808/808, cidade tudo certo, faltou 0, 812 de 813 casas à venda no mesmo lugar.

## 1.38.0 (26/12)
- Painel do dono (`jogo/dono.js`): ESP, mira automática e tiro que acha o alvo, tudo ajustável, tecla Insert ou F9. Só papel 99; o servidor só entrega a vida dos outros ao dono.
- Celular: Zap (`jogo/zap.js`, telas em apps.js) no lugar de Mensagens: conversa, grupos, foto, localização, lida, bloqueio. Grupos em E.zap, conversa de dois em p.msgs. Fotograma, Vitrine e Galeria ligados (APPS.PRONTO).
- O estado do jogador não carrega mais as mensagens: manda só `zap` (quantas novas). As telas pedem zpLista e zpVe.

## 1.39.0 (26/12) casas realistas, no mesmo lugar
- `PECAS.folha`: janela e porta com fundo de verdade na parede (só de perto), peitoril, moldura. Vale para as ~10 mil casas de morro, as de bairro e as 12 mansões, porque são moldes repetidos.
- Tijolo baiano, telha, reboco e tinta gasta refeitos (texturas.js, app.js); cumeeira, calha, relógio de luz, condensador com hélice, cano, marquise, toldo.
- Mansões: camadas `fina`, `finaJan`, `finaPorta`; moldura, cunhal, faixa entre andares, rodapé de pedra, caixilho no vidro, guarda-corpo de barras, jardim com flores e luzes, muro com pedra. Colisão não mudou.
- Palmeira: folha com recorte entre os folíolos (g = 1).
- Pontos por nível de detalhe: casa de morro 1713/323/77, bairro 1924/425/41, mansão 13103/985/392.

## 1.40.0 (26/12) bairros novos, mansões de facção maiores, Lava Jatos com portão, tranca
- Pedido 16:39: portão trancado só a facção abre; destrancado, qualquer um abre e fecha; só membro tranca e destranca. `E.trancas` guarda no mundo. Tecla U (a mesma do carro). Interfone: a visita passa, o portão fecha sozinho e continua trancado. Quem está preso do lado de dentro sai a pé. Base sem líder continua livre. ADM (nível 80) sempre passa.
- 7 bairros `novo: 1` em dados.js, 2 colinas (`colinas`), rua de entrada (`entradas`). Bairros antigos são sorteados primeiro, com as vias antigas inteiras (`viasDe(0)`), e os novos depois: as 10 favelas ficaram idênticas (0 casas mudaram), pontos da cidade iguais fora a Torre Cruzeiro.
- Casas de bairro 4.781 para 6.070; mansões à venda 348 para 452 (Alto da Boa Vista 60, Colina das Águas 46); 916 imóveis à venda.
- Mansão Imperial e Mansão Dourada: terreno 46x40 (1.840 m2) para 73x62 (4.526 m2); construída 1.096 para 2.460 m2. Alas, garagem, salão de festas, pórtico. `ext` em pontos.js. Dois lotes vizinhos da Imperial saíram.
- Lava Jatos: longe das casas (mais próxima a 150 m ou mais), pátio 35x34, `dfac` = facção de fábrica, troca em ADM, Estabelecimentos.
- Migração simulada: 224 donos, 224 ficaram com casa e baú (45 na mesma, 88 na vizinha, 85 na mesma rua ou perto, 6 mais longe, máximo 276 m).

## 1.41.0 (etapa 8, roupas)
- 28 modelos novos de máscara (palhaço 3 + arlequim, 12 animais, hacker/LED/visor/geométrica/cromada/lisa, 2 caveiras, teatro 2, robô, futurista, hóquei, carnaval) = 58 peças; 9 modelos de chapéu (cartola, palheta, aba larga, chapelão, gorro de pelo, capacete de obra, tiara gato/coelho/chifre) = 27 peças. Catálogo 1.030 -> 1.115.
- `jogo/mascaras.js` (MASCDURA), regra de choque `ROUPAS.choque`/`ALTA`, aviso com escolha na loja e na mochila.
- Fotinha de cada peça: `ferramentas/minis/` gera; `jogo/minis.js` + `jogo/mini_*.jpg` (1,3 MB, baixam por categoria). Peça nova sem foto cai na bolinha de cor.
- Anel de pano na pose sentado no chão: pano agora é desenhado por dentro também (só partes 4, 5 e 16). Mãos no joelho nessa pose.
- Sem fazer: modelos novos de tronco, pernas, pés e joias nesta etapa (só máscara e chapéu). Primeira pessoa não existe no jogo.

## 1.42.0 (27/12) menos casas, praças e matas, mundo, corpo, briga e carros
- Casas: 3.882 de 18.533 saíram (20,9%), mais 197 construções pequenas. Quem sai está em `cidade/clareiras.js` (gerado por `ferramentas/clareiras.js`); no lugar entram 58 praças, 49 matas, 78 beiras, 39 largos e 60 manchas de verde no morro (`cidade/pracas.js`). Para devolver as casas do morro: `PARTE.morro = 0` em `ferramentas/clareiras.js`, gerar de novo, depois `ferramentas/lugares.js` e `ferramentas/patios.js`. O número `mapa` não mudou: nada salvo muda de lugar.
- Cidade igual em qualquer navegador: `cidade/conta.js` (contas próprias). A cidade guardada no navegador nunca era aproveitada; agora é (`testes/guarda.js`).
- Portões dos Lava Jatos Alvorada, Pescadores e da Mata e da Base do Exército: `rampaPortao` em `cidade/cidade.js` (antes nenhum veículo entrava).
- Mundo: sol e cor pela hora, chuva que molha, mar, rio e lagoa com nível (`cidade/agua.js`), detalhe do chão e grama em 3D (`cidade/grama.js`), postes e janelas. Opções novas em `jogo/video.js`: detalhe, grama, molha, contato.
- Pessoa: pé no chão, sombra nos pés (`jogo/contato.js`), ombros, mãos, peso e músculo de verdade, pele de 512 para os outros. Andar, correr, parar e virar refeitos em `jogo/anima.js`.
- Briga: `jogo/briga.js` e `testes/briga.js` (soco, golpe, queda, marca de tiro, luneta). Dano, zona segura e os 3 minutos iguais.
- Carro: câmera sem salto, barco, helicóptero, faróis e painel (`jogo/farois.js`), esteira (`jogo/esteira.js`), níveis de detalhe.
- Tecla E no portão: quem é da facção apertava E para abrir e trancava (`jogo/jogo.js`, `perto.find`). Mapa grande alinhado (era esticado para 6.000 m). Voltar ao jogo: a pessoa volta onde saiu, não na praia.
- Placas: a folha de letras tinha 64 linhas e dava a volta (o Lava Jato mostrava "SÓ LAZER"); agora tem 96 (`jogo/visual.js`).
- Ficou para depois: tela de primeiros passos, próxima tarefa com E, GPS e textos menores, cabelo e brilho da pele, vielas ainda bloqueadas (63 de 276).
- Conferido antes de soltar: regras 3716/0, briga 68/0, publicos 1406/0, contas 33/0, guarda 11/0, teclas 40/0, degrau 105/0, pneus 834/0, portas 372/0, rede 50/0, copias 36/0, cofre 16/0, trafego 0, cidade e pracas certas, desenhos faltou 0 (58 programas). No Windows, rede, copias e cofre só passam imitando o SIGTERM (o Windows mata o servidor sem deixar salvar); sem isso falham igual na 1.41.1. Troca da 1.41.1 para a 1.42.0 com a página aberta: avisou, recarregou sozinha e o personagem voltou com tudo. Não testado: duas pessoas de verdade, placa fraca, celular.

## 1.48.0 (31/12): governo municipal, donos de empresa e TV 5J
Entrou:
- Palácio Municipal por dentro (jogo/palacio.js, jogo/saloes.js; medidas em jogo/locais.js): três andares, garagem, heliponto, portas com acesso. Teste: testes/palacio.js.
- Governo (jogo/governo.js no servidor, jogo/governoV.js na tela; dados em E.gov): cofre da cidade, pedidos com aprovação do prefeito, salário de R$ 100.000 por 10 min de cargo, segurança particular, escolta, frota oficial (C.FROTAS.gov), acesso às salas. Cargo vago: decide a administração (nível 80). Teste: testes/governo.js.
- Empresas (jogo/firma.js, jogo/firmaV.js; dados em E.firma, a posse continua em E.neg e E.emp): conta própria, equipe, cargos, salários, histórico, postos com preço e estoque, caminhão-tanque, tablet, aba "Gerenciamento de Empresas e Governo". A venda entra na conta da empresa, não mais no banco do dono. Teste: testes/firma.js.
- TV 5J (jogo/emissora.js, jogo/emissoraV.js, jogo/telas.js, jogo/estudio.js; dados em E.tv): câmera, microfone, ao vivo por WebCodecs pelo mesmo WebSocket, gravação, edição, notícias, aplicativo, televisores e telões, pronunciamento. O vídeo não entra em E: fica no disco ou no Supabase e no navegador de quem gravou. Testes: testes/emissora.js, testes/estudio.js.
- jogo/tablet.js: o aparelho comum aos três. Registros USA5J (tecla E em ponto novo) e FONE5J (aplicativo no celular).
- Movimento do cofre tem número próprio (E.gov.lz): é o que impede verba repetida ao juntar cópias do mundo. Não tirar.
- jogo/desenhos.js regravado: PREPARA.R.faltou = 0 (estava em 12 na 1.47.5).

## 1.45.0 (28/12): resto da atualização geral
- Uma pessoa por lugar de sentar, decidido pelo servidor (assentos.js, usos.js, sentar.js), em todos os estabelecimentos, mirantes e ilhas. Quem chega depois vai para o lugar livre ao lado ou lê "Este lugar está ocupado".
- Mezanino com área VIP nos dois cassinos (mezanino.js): sofás, poltronas, mesas de centro, escada, vista para o salão.
- Quatro mesas de seis lugares por cassino (mesas.js no servidor, mesasV.js na tela): duas de pôquer, uma de vinte e um contra a banca, uma de vinte e um entre jogadores. CAS.mesas em planta.js diz onde ficam.
Conferido na versão junta: regras 3716/0, mesas 366/0, mesasV 64574/0, assentos 185/0, assentosTela 47/0, salao 4237/0, empresas 296/0, baus 556/0, copias 36/0, cofre 16/0, rede 50/0, publicos 1406/0. Seis pessoas (dois navegadores e quatro robôs) jogaram nas quatro mesas: 281 comparações entre as telas, 0 diferenças. FPS médio 121 antes e 122 depois (oito medidas por versão, 1280x720, gráfico alto, com outro jogo aberto no computador).
mapa e direcao acusam os mesmos defeitos antigos desde a 1.43.1. carga só roda em Linux.

## 1.44.0 (28/12): primeira parte da atualização geral
Entrou:
- Veículo ocupado não some mais para quem está de fora (o desenho parava a 230 m e nunca voltava); porta abre na tela de todos.
- Vidro comum não segura mais bala: motorista, passageiro, motociclista e garupa levam dano. Porta, motor, coluna, blindagem comprada e colete continuam protegendo.
- Ligação do celular refeita (chamadas.js no servidor, ligacao.js na tela): atender, recusar, silenciar, viva-voz, minimizar, desligar pelos dois lados, ocupado, perdidas.
- Menos árvores (cidade/raleia.js): montanhas 63%, parques 45%, periferia 46%, rodovias 41%, urbanas 31%, nobres e orla 26%.
- Baú de facção com lockpick (arromba.js, arrombaV.js) e portão trancado da base com a tecla U.
- Donos dos 2 cassinos e das 2 boates, ingresso da boate, painéis e tela de ajustes da administração (empresas.js, empresasV.js, ajustes.js, livro.js). E.emp e E.livro são os campos novos do mundo.
- Servidor recusa pedido com nome reservado do JavaScript no lugar de CPF, usuário ou item.
Ficou para a próxima (guardado fora do projeto): uma pessoa por poltrona, área VIP do cassino, mesas de pôquer e vinte e um para seis. assentos.js, mesas.js e mesasV.js estão vazios de propósito; CAS.mesas vazio.
Conferido: regras 3716/0, copias 36/0, cofre 16/0, rede 50/0, empresas 296/0, baus 556/0, portaoArromba 110/0, blindagem 334/0, chamadas 103/0, veiculos 162/0, arvores 75/0, publicos 1406/0, mirantes 1068/0; mundo da 1.43.0 abre sem perda e volta.
Não medido: FPS antes e depois. Dano por parte do corpo continua só cabeça e resto. Não existe avião no catálogo.

## 1.43.1 (28/12)
- Correção de segurança no servidor: transferência para CPF que não existe é sempre recusada, mesmo com pedido adulterado. Só jogo/nucleo.js.
- Conferido: regras 3716/0, copias 36/0, cofre 16/0, rede 50/0, contas 33/0.

## 1.43.0 (27/12) vielas abertas, GPS até a porta, mirantes, som separado e Ilha do Sol
- Vielas: `vielasDeVerdade` em `cidade/cidade.js` abre o corredor do tamanho do corpo, põe mureta onde há queda e troca a planta das casas que tinham sacada ou escadinha por cima da viela (`P.livre` em `cidade/pecas.js`); chão da escada em `cidade/fisica.js` (`lance`) e `cidade/solidos.js` (`noCorredor`, `restos`). De 4.306 caminhos medidos, 941 falhavam na 1.42.0 e agora 93 (16 deles são novos). Medida: `testes/vielas.js`.
- GPS: a pé, a rota vai pelas vielas até a porta (`jogo/gps.js`, `jogo/trilha.js`, rede a pé montada em fatias de 3 ms). Avisos por rua, "Retorne" só em meia-volta, "Pare e siga a pé", um aviso só na chegada. Opção no menu para esconder a trilha. O clique no mapa grande marcava longe do cursor em telas menores (`esc_` em `jogo/mapa.js`).
- Mirantes: um no topo de cada favela. O lugar, a laje, a escada e a poda ficam em `cidade/mirantes.js` (tabela `LUGAR`); o desenho de cada um em `cidade/mirantesTema.js` (`TEMAMIR`). As casas que saíram (12) estão em `LUGAR.sai` e entram em `cidade/clareiras.js` por `ferramentas/clareiras.js`. Para mudar um de lugar: mudar `LUGAR`, rodar `ferramentas/clareiras.js`, `lugares.js` e `patios.js`. Quem saiu do jogo no lugar onde agora há um mirante volta em cima do piso (`jogo/jogo.js`, 'inicio'). Teste: `testes/mirantes.js` (só anda; a corrida com pulo automático foi medida à parte).
- Mureta: correndo, ninguém passa por cima dela sozinho (`beirada` e `desentala` em `jogo/jogador.js`): o corpo só pula sozinho se não houver um buraco logo depois do muro. Com a tecla de pular continua passando.
- Sentar e levantar: `jogo/sentar.js` (chegar, virar, sentar, ficar, levantar) com a mesma animação para quem olha de fora. Lugares de rua ficam em `CIDADE.viario.assentos` (`['banco', x, piso, z, rumo, altura]`): basta acrescentar lá para um banco novo funcionar. Os bancos das praças da 1.42.0 continuam sendo só enfeite. Teste: `testes/sentar.js`.
- Som: 13 canais em `jogo/canais.js` (volume de 0 a 100%, guardado no navegador, chaves antigas aproveitadas); motor, marcha, escapamento e distância em `jogo/ronco.js`; aba Sons em `jogo/config.js`. Carros com 0,60 do volume da 1.42.0. Som novo: escolher o canal em `jogo/canais.js`. Teste: `testes/som.js`.
- Ilha do Sol: `cidade/ilhasol.js` tira o morro de trás da casa e faz campo, arquibancada, caminhos, largo, jardim e pergolado. Casa, piscina, heliponto, píer e as outras quatro ilhas iguais. Teste: `testes/ilha.js`.
- Desempenho contra a 1.42.0, mesmas 25 vistas: placa 121,9 para 120,8 ms na soma, processador igual, memória 360 para 371 MB, segunda abertura 5 a 7 s. A primeira abertura depois de atualizar refaz a cidade uma vez.
- Ficou para depois: 93 caminhos de viela que ainda falham no simulador, 15 dos 86 lugares dos mirantes com a câmera colada na pessoa, sofá e banco de dentro de lugar público sentam sem a animação nova, bancos das praças só de enfeite, primeira passagem dos raios de sol fora da lista de `jogo/desenhos.js` (já era assim), nome do lugar nas ilhas ("Rio da Serra", já era assim).
- Conferido antes de soltar: mirantes 1068/0, sentar 355/0, som 255/0, ilha, vielas, cidade e pracas certas, gps 9/0, regras 3716/0, briga 68/0, publicos 1406/0, contas 33/0, guarda 13/0, teclas 40/0, degrau 105/0, pneus 834/0, portas 911 de 911, cerco certo, trafego 0; `direcao` e `mapa` acusam coisas pequenas, quase todas já da 1.42.0 (novo: 5 postes que atravessam a escada). Mureta: 6.525 corridas nos 8 mirantes, 0 quedas. Mundo criado na 1.42.0 abre igual (91/0). Página da 1.42.0 aberta na troca: avisa e recarrega sozinha. `mapa` 974158230, desenhos faltou 0. Não testado: gente de verdade jogando junto, som ouvido no ouvido, voz e rádio falados, placa fraca, celular, desembarque de barco no píer da Ilha do Sol.

## 1.50 (em andamento, 01/01/2027): versão grande, 6 agentes
- Pedido: `ferramentas/pedidos/MAIOR-ATUALIZACAO.txt`. Regras: `ferramentas/pedidos/AGENTES.md`. NÃO publicar sem o dono autorizar. O reset das contas ficou suspenso (o pedido novo manda não apagar contas).
- Restauração: ramo `restauracao-1.48.4` no GitHub, tag local `ponto-1.48.4`.
- Ramo local `v150` = 1.48.4 + 23 carros esculpidos (`jogo/hd_*.js`, baixam só quando o carro aparece). Cada agente em `/home/claude/serra/agN`, ramo `v150-agN`, kit em `/home/claude/serra/kitN` (refazer com `/home/claude/serra/kit.sh N pasta`).
- Falta: juntar os ramos em `v150` (1 gráficos, 2 veículos, 3 mapa, 4 pessoas, 5 telas e som, 6 testes), regravar `jogo/desenhos.js`, rodar a auditoria, medir antes e depois, mostrar ao dono e pedir autorização.
