#!/bin/bash
# Roda todas as suítes de testes/ uma de cada vez. suites.sh [pasta] [saida] [nomes...]
P=${1:-$(cd "$(dirname "$0")/../.." && pwd)}; S=${2:-/tmp/suites}; mkdir -p "$S"; : > "$S/resumo.txt"; cd "$P" || exit 1
L=("${@:3}"); [ ${#L[@]} = 0 ] && L=($(ls testes/*.js | xargs -n1 basename | sed 's/\.js$//'))
for t in "${L[@]}"; do i=$(date +%s); nice -n ${NICE:-0} timeout ${LIMITE:-600} node testes/$t.js > "$S/$t.log" 2>&1; c=$?; echo "$t $c $(($(date +%s)-i))s" | tee -a "$S/resumo.txt"; done
