// Veículos que não são comprados: a frota de cada organização, a garagem VIP e o pacote do iniciante. Só regras do servidor.
var FROTAS = (() => {
  const { hypot, min, max, round } = Math;
  function monta(x) { const { E, C, PT, pts, ok, no, perto, avisa, log, agora, rs, fazVeic, naRua, guarda, mudaV, vagaDe, ehVip, facMembro, porCpf, ganha, prog } = x, V = E.veic, A = {};
    const fac = o => o.startsWith('fac:') ? +o.slice(4) : -1, nome = o => fac(o) >= 0 ? E.fac[fac(o)].n : C.FROTAS[o].n;
    // quem usa a frota: membro da facção, ou quem está em serviço na organização. Roupa não conta
    const pode = (J, o) => { const f = fac(o); if (f >= 0) return facMembro(J.p) && J.p.fac === f; const c = C.FROTAS[o]; return !!c.tb && J.p.emp == c.tb || !!J.serv && J.serv.emp == c.emp && (!c.forca || J.p.forca == c.forca); };
    // unidades compradas com aprovação do governo somam na frota de fábrica
    const mais = o => { const e = globalThis.GOVERNO?.extra?.(E, o) || {}; return C.FROTAS[o].l.map(([m, q]) => [m, q + (e[m] || 0)]); };
    const ficha = o => fac(o) >= 0 ? C.FROTA_FAC[fac(o) % C.FROTA_FAC.length].map(([m, q]) => [m, q, { pint: E.fac[fac(o)].cor, seg: '#17181b' }]) : mais(o).map(([m, q]) => [m, q, {}]);
    const orgs = () => [...Object.keys(C.FROTAS), ...E.fac.map(f => 'fac:' + f.i)];
    // cada unidade é um veículo de verdade, com placa, tanque, dano e porta-malas próprios
    // troca de modelo: a unidade antiga que está guardada sai da frota e o que havia no porta-malas dela vai para o caminhão da mesma facção
    function troca() { for (const o of orgs()) { if (fac(o) < 0) continue; const vale = new Set(ficha(o).map(q => q[0])); for (const v of unidades(o)) { if (vale.has(v.m) || v.local == 'rua') continue; const c = unidades(o).find(k => k.m == 'caminhao_fac'); if (v.mala?.length) { if (!c || c.mala.length + v.mala.length > C.veiculos.caminhao_fac.mala) continue; c.mala.push(...v.mala.splice(0)); } delete V[v.placa]; } } }
    function prepara() { cria(); troca(); }
    function cria() { const tem = {}; for (const v of Object.values(V)) if (v.org) { const k = v.org + '|' + v.m; tem[k] = (tem[k] || 0) + 1; } for (const o of orgs()) for (const [m, q, c] of ficha(o)) for (let i = tem[o + '|' + m] || 0; i < q; i++) { const v = fazVeic(m, 'org:' + o, { pint: c.pint, serv: C.veiculos[m].serv || '' }); v.org = o; if (c.seg) v.cor.seg = c.seg; } }
    const unidades = o => Object.values(V).filter(v => v.org == o), livre = v => v.local == 'garagem' && !(v.rep > agora());
    const ptOrg = (J, a) => { const q = pts.get(a.pt); return q && q.org && /^patio$|(Patio|Heli)$/.test(q.t) && perto(J, q, 6) ? q : null; };
    // ponto só de helicóptero ou só de veículo de rua (palácio e emissora); as bases antigas não têm essa marca
    const serveNo = (q, m) => !q.so || (C.veiculos[m].classe == 'heli') == (q.so == 'heli');
    A.frota = (J, a) => { const q = ptOrg(J, a); if (!q) return no('Chegue perto do ponto.'); return ok('', { org: q.org, n: nome(q.org), pode: pode(J, q.org) ? 1 : 0, l: unidades(q.org).filter(v => serveNo(q, v.m)).map(v => [v.placa, v.m, livre(v) ? 'livre' : v.local == 'rua' ? 'rua' : 'rep', v.quem ? E.pers[v.quem]?.nome || '' : '', round(v.comb), round(v.dano), v.pn ? 1 : 0]) }); };
    function tira(J, q, v) { if (!pode(J, v.org)) return no(fac(v.org) >= 0 ? 'Só quem é da facção usa esta frota.' : 'Entre em serviço para usar a frota.'); if (v.local == 'rua') return no('Esse já está em uso' + (v.quem && E.pers[v.quem] ? ' por ' + E.pers[v.quem].nome : '') + '.'); if (!livre(v)) return no('Esse está em reposição. Volte daqui a pouco.'); const s = vagaDe(q, C.veiculos[v.m]); if (!s) return no('As vagas estão ocupadas. O veículo continua guardado.'); for (const k of Object.values(V)) if (k.org && k != v && k.quem == J.p.cpf && k.local == 'rua' && !Object.keys(k.oc).length) { guarda(k); k.quem = ''; } /* um por pessoa: o anterior volta para a base */ naRua(v, s); v.tr = 0; v.quem = J.p.cpf; J.sujo = 1; log('frota', `tirou ${v.placa} de ${nome(v.org)}`, J); return ok(`${C.veiculos[v.m].nome} na vaga.`, { placa: v.placa }); }
    A.frotaTira = (J, a) => { const q = ptOrg(J, a), v = V[a.placa]; if (!q || !v || v.org != q.org || !serveNo(q, v.m)) return no('Chegue perto do ponto.'); return tira(J, q, v); };
    A.frotaGuarda = (J, a) => { const q = ptOrg(J, a), v = V[a.placa || J.vei]; if (!q) return no('Chegue perto do ponto.'); if (!v || v.local != 'rua') return no('Traga o veículo até aqui.'); if (v.org != q.org) return no('Esse veículo não é desta frota.'); if (!pode(J, q.org) && v.quem != J.p.cpf) return no('Esse veículo não é seu para guardar.'); if (hypot(v.x - q.x, v.z - q.z) > 34) return no('O veículo está longe.'); if (Object.values(v.oc).some(s => s != J.sid)) return no('Tem mais gente dentro do veículo.'); guarda(v); v.quem = ''; J.sujo = 1; return ok('Veículo de volta na frota.'); };
    A.frotaRevisa = (J, a) => { const q = ptOrg(J, a), v = V[a.placa]; if (!q || !v || v.org != q.org || !pode(J, q.org)) return no('Chegue perto do ponto.'); if (!livre(v)) return no('Guarde o veículo primeiro.'); prog(J, 'Revisando o veículo', 10, () => { if (!livre(v)) return; v.comb = C.veiculos[v.m].tanque; v.dano = 0; v.dm = 0; v.am = null; v.pn = 0; v.estepe = 1; avisa(J, v.placa + ' abastecido e consertado.', 'bom'); }, 'martelo'); return ok('', { anim: 'martelo', seg: 10 }); };
    // veículo de serviço pedido no balcão: sai da mesma frota
    const doBalcao = (J, q, o, m) => { const l = unidades(o).filter(v => v.m == m), v = l.find(livre); if (!l.length) return no('Nenhum veículo cadastrado para esta frota.'); if (!v) return no('Todos esses veículos estão em uso.'); return tira(J, q, v); };
    // ---------- garagem VIP: um de cada por conta, o mesmo em qualquer garagem ----------
    const vipDe = c => Object.values(V).filter(v => v.bvip == c);
    A.vipGaragem = (J, a) => { const q = pts.get(a.pt); if (!q || q.t != 'garagem' || !perto(J, q, 14)) return no('Vá até a garagem.'); if (!ehVip(J.p)) return no('Isso é só para VIP.'); const c = J.p.conta || J.p.cpf, l = vipDe(c); for (const m of C.VIP_GARAGEM) if (!l.some(v => v.m == m)) { const v = fazVeic(m, J.p.cpf, {}); v.bvip = c; l.push(v); } for (const v of l) if (v.dono != J.p.cpf && v.local != 'rua') { v.dono = J.p.cpf; v.chaves = []; } J.sujo = 1; return ok('', { l: l.map(v => [v.placa, v.m, v.local, round(v.comb), round(v.dano)]) }); };
    // ---------- pacote do iniciante: um por conta ----------
    const deve = c => c && !c.pac; A.pacotes = (J, a) => { const c = E.contas[J.conta]; if (!c) return no(''); const p = E.pers[a.cpf]; if (!p || p.conta != J.conta) return no('Personagem não encontrado.'); return ok('', { deve: deve(c) ? 1 : 0, l: C.PACOTES, din: C.PACOTE_DIN }); };
    A.pacote = (J, a) => { const c = E.contas[J.conta], p = E.pers[a.cpf], q = C.PACOTES[a.k]; if (!c || !p || p.conta != J.conta) return no('Personagem não encontrado.'); if (!deve(c)) return no('Você já escolheu o seu primeiro veículo.', { pac: c.pac }); if (!Number.isInteger(a.k) || !q) return no('Escolha um dos três.'); const v = fazVeic(q.m, p.cpf, { pint: q.cor }); Object.assign(v.mods, q.mods || {}); v.tr = 1; v.hist.push([agora(), 'Primeiro veículo', p.cpf]); c.pac = { k: a.k, placa: v.placa, cpf: p.cpf, t: agora() }; ganha(p, C.PACOTE_DIN, 'banco'); x.suja(); log('pacote', `${p.nome} escolheu ${C.veiculos[q.m].nome} ${v.placa} e recebeu ${rs(C.PACOTE_DIN)}`); return ok('', { placa: v.placa, m: q.m, din: C.PACOTE_DIN }); };
    // ---------- cuidado ----------
    // O núcleo recolhe a frota por inatividade. Aqui só tratamos o fim do VIP.
    function tique() {
      for (const v of Object.values(V)) {
        if (!v.bvip || v.local != 'rua' || Object.keys(v.oc).length || ehVip(E.pers[v.dono])) continue;
        guarda(v);
        const K = porCpf(v.dono);
        if (K) avisa(K, 'O VIP acabou. O ' + C.veiculos[v.m].nome + ' foi guardado.');
      }
    }
    // quem sai do serviço devolve o que ficou parado
    const largou = p => { for (const v of Object.values(V)) if (v.org && v.quem == p.cpf && v.local == 'rua' && !Object.keys(v.oc).length && fac(v.org) < 0) { guarda(v); v.quem = ''; } };
    return { acoes: A, prepara, pode, tique, largou, doBalcao, orgDe: p => Object.keys(C.FROTAS).find(o => C.FROTAS[o].emp == p.emp && (!C.FROTAS[o].forca || C.FROTAS[o].forca == p.forca)) }; }
  return { monta };
})();
if (typeof module !== 'undefined') module.exports = FROTAS;
