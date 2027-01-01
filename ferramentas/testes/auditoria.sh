#!/bin/bash
# AUDITORIA (seção 22 do pedido): um comando que confere tudo o que dá para conferir sem placa de vídeo e escreve um resumo.
#   bash ferramentas/testes/auditoria.sh [--medir /pasta/da/versao/anterior] [--saida pasta]
# Faz: sintaxe de todos os arquivos, todas as suítes de testes/ (uma de cada vez, com limite de tempo; inclui
# segurança das ações e três clientes no servidor de verdade), rede com 20 jogadores e, com --medir, o desempenho
# comparado (abre a página de teste e demora bem mais). Sai com erro se houver falha que não existia antes (testes-antes.md).
RAIZ=$(cd "$(dirname "$0")/../.." && pwd); SAIDA=/tmp/auditoria; ANT=""
while [ $# -gt 0 ]; do case $1 in --medir) ANT=$2; shift 2;; --saida) SAIDA=$2; shift 2;; *) echo "não entendi: $1"; exit 2;; esac; done
mkdir -p "$SAIDA/testes"; R="$SAIDA/resumo.md"; cd "$RAIZ" || exit 2
{ echo "# Auditoria de $(git log -1 --format='%h %s' 2>/dev/null)"; echo; echo "Começou: $(date '+%d/%m %H:%M')"; echo; } > "$R"
echo "sintaxe..."; ERR=""; for f in jogo/*.js cidade/*.js servidor/*.js testes/*.js ferramentas/testes/*.js; do case $f in ferramentas/testes/custo.js|cidade/three.min.js) continue;; esac; node --check "$f" >/dev/null 2>&1 || ERR="$ERR $f"; done
if [ -n "$ERR" ]; then echo "## Sintaxe: COM ERRO em$ERR" >> "$R"; else echo "## Sintaxe: todos os arquivos certos" >> "$R"; fi
echo "suítes..."; bash ferramentas/testes/suites.sh "$RAIZ" "$SAIDA/testes"
CONHECIDAS=" $(grep -o '^- `[a-zA-Z_0-9]*`' ferramentas/relatorio/v150/testes-antes.md 2>/dev/null | tr -d '`-' | tr -s ' \n' '  ') "
N=$(wc -l < "$SAIDA/testes/resumo.txt"); F=0; NOVAS=0; { echo; echo "## Falhas"; } >> "$R"
while read -r t c s; do [ "$c" = 0 ] && continue; F=$((F+1)); q="nova"; case "$CONHECIDAS" in *" $t "*) q="já falhava antes";; *) NOVAS=$((NOVAS+1));; esac
  { echo; echo "### $t ($q, código $c$([ "$c" = 124 ] && echo ', passou do tempo'), $s)"; echo '```'; grep -E "ERRADO|FALHA|DEFEITO|FALHOU|^- |Error|errad" "$SAIDA/testes/$t.log" | head -8 | cut -c1-200; tail -3 "$SAIDA/testes/$t.log" | cut -c1-200; echo '```'; } >> "$R"; done < "$SAIDA/testes/resumo.txt"
{ echo; echo "## Suítes: $((N-F)) de $N passaram, $F falharam ($NOVAS novas)"; echo; echo "## Rede (20 jogadores simulados, 20 s)"; echo '```'; timeout 180 node testes/carga.js 20 20 "$RAIZ"; echo '```'; } >> "$R"
if [ -n "$ANT" ]; then echo "desempenho..."; timeout 3600 node ferramentas/testes/mede.js --antes "$ANT" --depois "$RAIZ" --saida "$SAIDA/medida" > "$SAIDA/medida.log" 2>&1; { echo; echo "## Desempenho"; cat "$SAIDA/medida/comparacao.md" 2>/dev/null || echo "a medida não terminou (ver medida.log)"; } >> "$R"; fi
{ echo; echo "## Não coberto por este comando"; echo "Conferência visual e FPS em placa de vídeo de verdade, áudio espacial de ouvido, escadas/elevadores andando na tela."; echo; echo "Terminou: $(date '+%d/%m %H:%M')"; } >> "$R"
echo "resumo em $R"; [ $NOVAS = 0 ] && [ -z "$ERR" ]
