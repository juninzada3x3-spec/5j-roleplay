// FORJA: o carro esculpido é montado num ajudante, fora da tela. Montar um modelo pela primeira vez leva de 150 a 600 ms de processador;
// feito no quadro, o jogo parava quando um carro diferente aparecia. Aqui ele chega pronto e sobra só mandar para a placa.
// Se o ajudante não abrir, errar ou demorar demais, o jogo monta como antes (nunca fica carro sem aparecer).
var FORJA = (() => {
  const ARQ = ['cidade/three.min', 'cidade/texturasCasa', 'cidade/moveis', 'jogo/modelos', 'jogo/frota', 'jogo/frota2', 'jogo/carrosHD', 'jogo/carroHD', 'jogo/frota3', 'jogo/barcos', 'jogo/catalogo', 'jogo/tuning', 'jogo/forja'], ESPERA = 6000;
  const vindo = new Map(), pronto = new Map(), R = { feitos: 0, erros: 0, ultimoErro: '' }; let w = null, morto = typeof document === 'undefined' || typeof Worker === 'undefined';
  // listas de números viram blocos que mudam de dono sem cópia (64 bits: o valor sai igual ao que entrou)
  function empacota(r) { const t = [], malha = q => { if (!q) return q; const o = {}; for (const k in q) { const v = q[k]; if (Array.isArray(v) && (!v.length || typeof v[0] == 'number')) { o[k] = Float64Array.from(v); t.push(o[k].buffer); } else o[k] = v; } return o; }, par = q => q && { ...q, op: malha(q.op), vi: malha(q.vi) };
    const partes = {}; for (const k in r.partes) partes[k] = par(r.partes[k]); return [{ ...r, partes, leve: par(r.leve), ...(r.medio ? { medio: par(r.medio) } : {}) }, t]; }
  function ajudante(base, arq) { self.window = self; const tem = new Set(); let ok = true; try { for (const f of arq) importScripts(base + f + '.js'); } catch (e) { ok = String(e); }
    onmessage = ({ data: { nome, hd } }) => { try { if (ok !== true) throw Error(ok); if (!tem.has(hd)) { importScripts(base + 'jogo/hd_' + hd + '.js'); tem.add(hd); } if (!CARROS_HD[hd]) throw Error('sem o desenho ' + hd); const [r, t] = FORJA.empacota(nome.includes('~') ? TUNING.faz(nome) : CATALOGO.veiculos[nome].faz()); postMessage({ nome, r }, t); } catch (e) { postMessage({ nome, erro: String(e && e.message || e) }); } }; }
  function abre() { if (w) return w; const u = URL.createObjectURL(new Blob(['(' + ajudante + ')(' + JSON.stringify(new URL('.', location.href).href) + ',' + JSON.stringify(ARQ) + ')'], { type: 'text/javascript' })); w = new Worker(u);
    w.onmessage = ({ data: { nome, r, erro } }) => { const q = vindo.get(nome); if (!q) return; if (erro) { q.desiste = true; R.erros++; R.ultimoErro = nome + ': ' + erro; } else { pronto.set(nome, r); R.feitos++; } };
    w.onerror = () => { morto = true; }; return w; }
  // verdadeiro = ainda está sendo montado, espere mais um pouco
  function falta(nome) { const r = pronto.get(nome); if (r) { if (!VISUAL.monta(nome, r)) return true; pronto.delete(nome); vindo.delete(nome); return false; } if (morto || globalThis.VISUAL?.feito(nome)) return false; const hd = CARROHD.de(nome.split('~')[0]); if (!hd) return false; let q = vindo.get(nome);
    if (!q) { vindo.set(nome, q = { t: performance.now() }); try { abre().postMessage({ nome, hd }); } catch { morto = true; return false; } } return !q.desiste && performance.now() - q.t < ESPERA; }
  // entrega uma vez: dali em diante o desenho fica guardado no visual.js
  const tira = nome => { const r = pronto.get(nome); if (r) { pronto.delete(nome); vindo.delete(nome); } return r; };
  return { falta, tira, empacota, R };
})();
if (typeof module !== 'undefined') module.exports = FORJA;
