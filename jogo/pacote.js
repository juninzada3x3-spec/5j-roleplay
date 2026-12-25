// Pacotinho de posições: 25 bytes por pessoa e uns 35 por veículo, no lugar de 70 e 170 em texto. Usado pelo servidor (fecha) e pelo jogo (abre).
var PACOTE = (() => {
  const PI2 = Math.PI * 2, lim = (v, a, b) => v < a ? a : v > b ? b : v, i16 = v => lim(Math.round(v), -32768, 32767), u8 = v => lim(Math.round(v), 0, 255), num = v => +v || 0;
  let buf = new Uint8Array(4096), dv = new DataView(buf.buffer), n = 0;
  const cabe = k => { if (n + k <= buf.length) return; const b = new Uint8Array(buf.length * 2 + k); b.set(buf); buf = b; dv = new DataView(buf.buffer); };
  const U8 = v => { buf[n++] = v; }, U16 = v => { dv.setUint16(n, v); n += 2; }, I16 = v => { dv.setInt16(n, i16(v)); n += 2; };
  // x e z: meio milímetro em 3 bytes (de -1000 a 7388 m). y: 1,5 cm em 2 bytes (de -60 a 964 m)
  const X = v => { const k = lim(Math.round((num(v) + 1000) * 2000), 0, 16777215); buf[n++] = k >> 16; buf[n++] = k >> 8; buf[n++] = k; }, Y = v => U16(lim(Math.round((num(v) + 60) * 64), 0, 65535)), G = v => { let a = num(v) % PI2; if (a < 0) a += PI2; U16(Math.round(a / PI2 * 65536) & 65535); };
  // js: [[sid, x, y, z, yaw, vx, vz, an]]; vs: [[placa, estado]]
  function fecha(js, vs) { n = 0; cabe(4); U8(2); U8(js.length >> 8); U8(js.length & 255);
    for (const q of js) { const a = Array.isArray(q[7]) ? q[7] : [0, 0, 2, 0, 0, 0], s = Array.isArray(a[6]) ? a[6] : []; cabe(26 + s.length * 4); U16(q[0]); X(q[1]); Y(q[2]); X(q[3]); G(q[4]); I16(num(q[5]) * 100); I16(num(q[6]) * 100); U8(u8(num(a[0]))); U8(u8(num(a[1]))); U8(num(a[2]) & 255); I16(num(a[3]) * 1000); I16(num(a[4]) * 1000); U8(u8(num(a[5]))); U8(s.length); for (const v of s) { dv.setFloat32(n, num(v)); n += 4; } }
    for (const [p, e] of vs) { cabe(40 + p.length); U8(p.length); for (let i = 0; i < p.length; i++) U8(p.charCodeAt(i) & 127); X(e.x); Y(e.y); X(e.z); G(e.yaw); I16(num(e.p) * 5000); I16(num(e.r) * 5000); I16(num(e.l) * 5000); I16(num(e.v) * 100); I16(num(e.e) * 10000); buf[n++] = lim(Math.round(num(e.g) * 100), -127, 127) & 255; U8(u8(num(e.n) * 200)); U8(u8(num(e.h) * 200)); I16(num(e.vx) * 100); I16(num(e.vz) * 100); U8(num(e.f) & 255); }
    return buf.slice(0, n); }
  function abre(b) { const d = new DataView(b.buffer, b.byteOffset, b.length); let i = 3; const js = [], vs = [], x = () => { const v = (b[i] << 16 | b[i + 1] << 8 | b[i + 2]) / 2000 - 1000; i += 3; return v; }, y = () => { const v = d.getUint16(i) / 64 - 60; i += 2; return v; }, g = () => { let v = d.getUint16(i) / 65536 * PI2; i += 2; return v > Math.PI ? v - PI2 : v; }, s = k => { const v = d.getInt16(i) / k; i += 2; return v; };
    for (let k = b[1] << 8 | b[2]; k--;) { const q = [d.getUint16(i)]; i += 2; q.push(x(), y(), x(), g(), s(100), s(100)); const a = [b[i++], b[i++], b[i++], s(1000), s(1000), b[i++]], m = b[i++]; if (m) { const l = []; for (let j = 0; j < m; j++, i += 4) l.push(d.getFloat32(i)); a.push(l); } q.push(a); js.push(q); }
    while (i < b.length) { let p = ''; for (let k = b[i++]; k--;) p += String.fromCharCode(b[i++]); const e = { x: x(), y: y(), z: x(), yaw: g(), p: s(5000), r: s(5000), l: s(5000), v: s(100), e: s(10000) }; e.g = d.getInt8(i++) / 100; e.n = b[i++] / 200; e.h = b[i++] / 200; e.vx = s(100); e.vz = s(100); e.f = b[i++]; vs.push([p, e]); }
    return { js, vs }; }
  return { fecha, abre };
})();
if (typeof module !== 'undefined') module.exports = PACOTE;
