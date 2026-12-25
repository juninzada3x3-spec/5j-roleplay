#!/bin/bash
# Baixa as gravações livres usadas por gera.py para /tmp/anim e tira o esqueleto do jogo de jogo/corpos.js
set -e; D=/tmp/anim; R="$(cd "$(dirname "$0")/../.." && pwd)"; mkdir -p $D/bvh $D/ual1/glTF
B=https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/HEAD/data
for n in 16_15 07_01 08_01 09_01 35_22 104_37 127_06 113_01 136_09 82_08 127_25 16_05 127_24 111_05 141_12 55_02 105_24 105_26 69_44 139_02 137_28 111_32 126_10 126_03 139_16; do s=${n%%_*}; f=$D/bvh/$n.bvh; [ -s $f ] || curl -fsSL -o $f "$B/$(printf %03d $((10#$s)))/$n.bvh"; done
[ -s $D/ual1/glTF/AnimationLibrary_Godot_Standard.gltf ] || echo "Baixe a Universal Animation Library 1 (Standard, grátis) em quaternius.com e ponha AnimationLibrary_Godot_Standard.gltf e .bin em $D/ual1/glTF"
[ -s $D/ual2.glb ] || echo "Baixe a Universal Animation Library 2 (Standard, grátis) em quaternius.com e ponha UAL2_Standard.glb em $D/ual2.glb"
node -e "const fs=require('fs'),vm=require('vm'),c={};vm.createContext(c);vm.runInContext(fs.readFileSync('$R/jogo/corpos.js','utf8')+';this.X=CORPOS.esqueleto',c);const o={};for(const g of ['h','m'])o[g]=c.X[g].ossos.map(q=>[q[0],q[1],q[2]]);fs.writeFileSync('$D/esq.json',JSON.stringify(o))"
