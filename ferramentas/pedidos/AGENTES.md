# 5J Roleplay, versão grande (1.50): regras comuns dos 6 agentes

Pedido completo do dono: `ferramentas/pedidos/MAIOR-ATUALIZACAO.txt` (leia inteiras as seções da sua área). Histórico: `ferramentas/ANDAMENTO.md`.

## Como o projeto é
- Jogo 3D de navegador (three.js r160, scripts clássicos, sem compilação). Cidade em `cidade/`, jogo em `jogo/`, servidor Node em `servidor/` com as regras em `jogo/nucleo.js`. Roda também no programa Electron, que se atualiza sozinho por `index.html` e `(cidade|jogo)/*.js|png|jpg` (outras extensões NÃO chegam ao jogador; `programa/` não muda).
- Metros; X leste, Z sul, Y para cima. Lote -> mundo: `[x + a·cos ry + b·sin ry, z − a·sin ry + b·cos ry]`, +z = frente.
- Módulo novo do servidor: `require` na primeira linha do `nucleo.js` E `<script>` no `index.html` antes do `nucleo.js`. Módulo de tela que usa TELA/REDE ao carregar: depois de `tela.js`/`rede.js`. `const X = (() =>` não fica em `window`.
- `REDE.pede('acao', args)`; evento do servidor `{t:…}` (nunca use campo `r`). Campo novo em personagem ou mundo precisa de valor padrão ao ler mundo antigo e entrar nas cópias (`servidor/copias.js`, `salvo`/`soEu` no nucleo): há 7 contas de verdade no ar.
- Pontos novos do mapa só no FIM de `jogo/pontos.js` (o número do ponto é salvo). Poses novas só no fim da lista PCOD de `jogador.js`.
- Mudou a cidade (casas, lotes, pontos)? Rode `ferramentas/clareiras.js` se couber, `ferramentas/lugares.js`, `ferramentas/patios.js`, `ferramentas/cones.js`, `ferramentas/podar.js` conforme o ANDAMENTO, depois `testes/cidade.js`, `testes/portas.js`, `testes/cerco.js`. Nenhum dono de casa pode perder casa nem baú.
- Mudou shader (`visual.js`, `corpo.js`, `cidade/app.js`)? NÃO regrave `jogo/desenhos.js`: a coordenação regrava no fim. Só avise no relatório.

## Regras do dono (obrigatórias)
- Não recriar do zero, não apagar função, conta, veículo, casa, economia, VIP, ADM, empregos por jogador real, 200 de vida, binds. Sem NPC no lugar de funcionário. Nada falso, nada de botão que não faz nada, nada de função vazia.
- Ele mandou TIRAR os carros de trânsito que circulavam (26/12). Não traga de volta.
- Espaço freia o carro; drift é tecla/modo próprio (1.47). Não mude essa regra.
- Só interface em português simples. Marca, modelo de carro, roupa e time reais não: nome e desenho próprios. Nada copiado de outro jogo. Som e arte feitos aqui.
- Nada de dado pessoal real. CPF é fictício.
- Leve: todo efeito caro tem nível em `jogo/video.js` e fica desligado nos níveis baixos. Meta 60 FPS numa RX 480. Não aumente o tempo de abertura.
- NÃO publicar: nada de `git push`, nada de `versao.js`, não toque em Render, Supabase, GitHub, instalador nem em segredos.
- Não invente resultado. No relatório separe: feito e testado / feito e não testado / não feito.

## Ferramentas (cada agente tem a sua cópia: N = seu número)
- Pasta de trabalho: `/home/claude/serra/agN` (git worktree, ramo `v150-agN`). Só mexa nela. Kit de teste: `/home/claude/serra/kitN` (K).
- A máquina tem 2 processadores, 8 GB e nenhuma placa de vídeo, dividida por 6 agentes. Só 2 páginas de teste ficam abertas por vez; o kit espera a vaga e fecha a página depois de 4 min parada. Abra, faça tudo de uma vez, feche com `bash $K/fecha.sh`. Nunca use `pkill` geral de chrome/python nem mexa no kit dos outros. Testes de Node primeiro; página só para conferir o que se vê.
  - `bash $K/serve.sh /home/claude/serra/agN` uma vez (porta 813N). `bash $K/reab.sh` abre o jogo do zero, entra com personagem e põe de dia (uns 60 a 200 s).
  - `bash $K/roda0.sh codigo.js [voltas de 0,2 s]` roda JS dentro do jogo; encha `r.l` (linhas impressas) e `r.im` (vai para `$K/im.json`). Ajudantes: `POE(x,z,y)`, `AVANCA(quadros,dt)`, `await esperar(ms)`, `FOTO()` (dataURL), `tecla('KeyE',1)`, `CENA`, `ATORES.EU`, `VEICULOS.L`, `REDE.nucleo` (servidor local: `.on.get('eu')`, `.E`), `DADOS.pontos`, `PLANTA.pontos(DADOS.pontos)`.
  - `bash $K/foto.sh`, `$K/fx.py lista.txt saida.jpg` (câmeras), `$K/peito.sh saida.jpg "{aparência}" angulo [altura dist]` (pessoa de perto), `$K/frota.py modelo1,modelo2 saida.jpg` (carros), `$K/tela.sh codigo.js saida.png` (tela inteira com interface). Leia o script antes de usar. Veja SEMPRE as fotos com Read antes de dizer que ficou bom.
  - Página velha ou travada: `bash $K/fecha.sh` e `reab.sh` de novo.
- Nunca use grep de padrão largo em `jogo/*.js` (linhas de milhares de letras): corte com `cut -c`.
- Testes do projeto: `node testes/regras.js`, `rede.js`, `copias.js`, `publicos.js`, `teclas.js` e os da sua área. Crie teste para o que fizer.
- Guarde com `git add -A && git -c user.name="5J Roleplay" -c user.email="5j@local" commit -qm "…"` a cada parte pronta e funcionando. Se a sessão cair, só o que está guardado se salva.

## Dono de cada arquivo (não mexa no que é de outro; precisando, gancho de 1 ou 2 linhas e avise)
1. Gráficos: `cidade/app.js`, `texturas.js`, `agua.js`, `grama.js`, `luz.js`, `pintura.js`, `jogo/visual.js`, `farois.js`, `video.js`, `contato.js`, `esteira.js`, `rastro.js`.
2. Veículos e movimento: `jogo/veiculos.js`, `direcao.js`, `pneus.js`, `amassa.js`, `modelos.js`, `frota*.js`, `carroHD.js`, `hd_*.js`, `ferramentas/carros3d/`, `jogador.js`, `anima.js`, `passos.js`, `salto.js`, `mole.js`, `camera.js`, `paraquedas.js`, `barcos.js`, `oficio.js`, `catalogo.js` (mods de carro).
3. Mapa e prédios: `cidade/` (o resto), `jogo/pontos.js`, `planta.js`, `predios.js`, `publicos.js`, `quarteis.js`, `salas.js`, `saloes.js`, `palacio.js`, `mezanino.js`, `locais.js`, `estab.js`, `portoes.js`, `portaoV.js`.
4. Pessoas: `jogo/corpo.js`, `rosto.js`, `gente.js`, `roupas.js`, `panos*.js`, `aderecos.js`, `mascaras.js`, `estampas.js`, `editor.js`, `minis.js`, `armas.js`, `balas.js`, e os novos de tatuagem.
5. Telas e som: `index.html` (estilo), `jogo/tela.js`, `hud.js`, `adm.js`, `vip.js`, `mapa.js`, `gps.js`, `inventario.js`, `apps.js`, `config.js`, `tablet.js`, `som.js`, `ronco.js`, `canais.js`, `amostras.js`, `ambiente.js`.
6. Servidor, rede, desempenho e testes: `servidor/`, `jogo/rede.js`, `cidade/malha.js`, `guarda.js`, `prepara.js`, `testes/`, `ferramentas/testes/`. Defeito achado em arquivo de outro: relate com o passo para repetir, ou corrija se for de 1 ou 2 linhas.
`nucleo.js` e `jogo.js` são de todos: só ganchos curtos, regra nova em arquivo próprio.

Combinado entre áreas: o agente 3 faz os prédios dos estúdios de tatuagem e cria os pontos com `t: 'tatuagem'`; o agente 4 faz o que o ponto abre (`ABRE`/menu) e as regras. O agente 3 marca os pisos polidos com o material que já existe para piso brilhante; o agente 1 faz o reflexo neles.

## Relatório final de cada agente (em português, curto)
Commits; arquivos mexidos; o que foi feito e testado (com número medido); feito e não testado; não feito; defeitos achados em outras áreas; se mexeu em shader.
