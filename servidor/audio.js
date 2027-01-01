// Som temporário. Somente uma sessão do jogo autorizada pode reservar um envio.
// A URL de leitura é aleatória e deixa de funcionar quando a faixa sai da fila.
module.exports = async function audio(q,r,mesa) {
  const origem=q.headers.origin;
  if(origem==='app5j://jogo') r.setHeader('Access-Control-Allow-Origin',origem);
  else if(origem && origem!=='https://'+q.headers.host && origem!=='http://'+q.headers.host) {
    r.writeHead(403); return r.end();
  }
  r.setHeader('Vary','Origin');
  r.setHeader('Cache-Control','private, no-store');
  r.setHeader('X-Content-Type-Options','nosniff');
  r.setHeader('Content-Security-Policy',"default-src 'none'; sandbox");
  const fim=(n)=>{ r.writeHead(n); r.end(); };
  const k=q.url.slice('/som5j/'.length);
  if(!/^[a-f0-9]{48}$/.test(k)) return fim(404);
  if(q.method==='OPTIONS') {
    r.setHeader('Access-Control-Allow-Methods','POST, GET, HEAD');
    r.setHeader('Access-Control-Allow-Headers','Content-Type, Range');
    return fim(204);
  }
  if(q.method==='POST') {
    const n=mesa.reserva(k);
    if(!n) return fim(403);
    if(Number(q.headers['content-length'])!==n) { mesa.recebe(k,null); return fim(400); }
    const prazo=setTimeout(()=>q.destroy(),90000);
    let i=0;
    try {
      const b=Buffer.alloc(n);
      for await(const pedaco of q) {
        if(i+pedaco.length>n) throw Error('Limite de envio');
        i+=pedaco.copy(b,i);
      }
      const resp=mesa.recebe(k,i===n?b:null);
      r.writeHead(resp.ok?200:400,{'Content-Type':'application/json'});
      r.end(JSON.stringify(resp));
    } catch {
      mesa.recebe(k,null);
      if(!r.destroyed && !r.headersSent) fim(400);
    } finally { clearTimeout(prazo); }
    return;
  }
  if(!['GET','HEAD'].includes(q.method)) return fim(405);
  const f=mesa.arquivo(k);
  if(!f) return fim(404);
  const n=f.bytes, faixa=q.headers.range;
  let a=0, b=n-1;
  if(faixa) {
    const m=/^bytes=(\d*)-(\d*)$/.exec(faixa);
    if(!m || !m[1]&&!m[2]) return fim(416);
    if(!m[1]) a=Math.max(0,n-Number(m[2]));
    else { a=Number(m[1]); if(m[2]) b=Math.min(b,Number(m[2])); }
    if(a>b) { r.setHeader('Content-Range','bytes */'+n); return fim(416); }
    r.setHeader('Content-Range','bytes '+a+'-'+b+'/'+n);
  }
  r.writeHead(faixa?206:200,{'Content-Type':f.tipo,'Content-Length':b-a+1,'Accept-Ranges':'bytes'});
  r.end(q.method==='HEAD'?undefined:f.dados.subarray(a,b+1));
};
