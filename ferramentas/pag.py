# pag.py: deixa uma página de teste aberta. pedido em /tmp/pg/p.json: {"js":código,"saida":arquivo}
import json,time,os,base64,sys
from playwright.sync_api import sync_playwright
D=sys.argv[3] if len(sys.argv)>3 else '/tmp/pg';os.makedirs(D,exist_ok=True)
# mouse preso de mentira: sem tela de verdade, o navegador de teste entra num laço de 40 mil movimentos por segundo quando o jogo prende o mouse (come um processador inteiro e enche a memória)
TRAVA="(()=>{let e=null;const f=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);Object.defineProperty(document,'pointerLockElement',{get:()=>e});Element.prototype.requestPointerLock=function(){e=this;f();return Promise.resolve()};document.exitPointerLock=()=>{if(e){e=null;f()}}})()"
with sync_playwright() as p:
    ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--max-old-space-size=1100 --expose-gc']+(['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required'] if os.environ.get('MIC') else []);PERFIL=os.environ.get('PERFIL') # com PERFIL o navegador guarda a cidade montada de uma abertura para a outra
    b=p.chromium.launch_persistent_context(PERFIL,args=ARGS) if PERFIL else p.chromium.launch(args=ARGS);W,H=(int(v) for v in sys.argv[2].split('x'));pg=b.new_page() if PERFIL else b.new_page(viewport={'width':W,'height':H});pg.set_viewport_size({'width':W,'height':H});pg.add_init_script(os.environ.get('INIT','0'));pg.add_init_script('0' if os.environ.get('TRAVA') else TRAVA);log=open(D+'/log','a',buffering=1)
    pg.on('console',lambda m:log.write('C '+m.type+' '+m.text[:1500]+'\n') if m.type in('error','warning') and 'GPU stall' not in m.text and 'ERR_FAILED' not in m.text else None);pg.on('pageerror',lambda e:log.write('ERR '+str(e)[:900]+'\n'));pg.route('**fonts.g**',lambda r:r.abort());pg.goto(os.environ.get('BASE','http://localhost:8125/')+sys.argv[1]);log.write('aberta\n')
    ocio=time.time();LIM=float(os.environ.get('OCIOSO','0')) # com OCIOSO a página se fecha sozinha depois desse tempo parada (s)
    while True:
        f=D+'/p.json'
        if not os.path.exists(f):
            if LIM and time.time()-ocio>LIM: break
            time.sleep(.1);continue
        ocio=time.time()
        time.sleep(.05);q=json.load(open(f));os.remove(f)
        if q=='fim':break
        try:
            if q.get('tam'): W,H=(int(v) for v in q['tam'].split('x'));pg.set_viewport_size({'width':W,'height':H});pg.wait_for_timeout(250)
            if q.get('perfil'):
                cd=pg.context.new_cdp_session(pg);cd.send('Profiler.enable');cd.send('Profiler.setSamplingInterval',{'interval':200});cd.send('Profiler.start');v=pg.evaluate(q['js']);pr=cd.send('Profiler.stop')['profile'];cd.detach();no={n['id']:n for n in pr['nodes']};se={}
                for i,dt in zip(pr['samples'],pr['timeDeltas']): c=no[i]['callFrame'];k=(c['functionName'] or '?')+' '+c['url'].split('/')[-1][:14]+':'+str(c['lineNumber']+1)+':'+str(c['columnNumber']);se[k]=se.get(k,0)+dt
                tot=sum(se.values());v=[v,round(tot/1000),[f'{k} {x/tot*100:.1f}%' for k,x in sorted(se.items(),key=lambda z:-z[1])[:int(q['perfil'])]]]
            elif q.get('lentos'): # travadas: o código devolve {marco, trava:[[início,fim]]}; aqui sai quais funções gastaram o tempo de cada uma
                cd=pg.context.new_cdp_session(pg);cd.send('Profiler.enable');cd.send('Profiler.setSamplingInterval',{'interval':250});cd.send('Profiler.start');v=pg.evaluate("async()=>{function MARCO5J(){const t=performance.now();while(performance.now()-t<40);return t}const marco=MARCO5J();const r=await ("+q['js']+");return {...r,marco}}");pr=cd.send('Profiler.stop')['profile'];cd.detach();no={n['id']:n for n in pr['nodes']};pai={f:n['id'] for n in pr['nodes'] for f in n.get('children',[])}
                nm=lambda i:(no[i]['callFrame']['functionName'] or '?')+' '+no[i]['callFrame']['url'].split('/')[-1][:14]+':'+str(no[i]['callFrame']['lineNumber']+1)+':'+str(no[i]['callFrame']['columnNumber'])
                T=[];t=pr['startTime']
                for dt in pr['timeDeltas']: t+=dt;T.append(t)
                k0=next(i for i,x in enumerate(pr['samples']) if 'MARCO5J' in nm(x));des=T[k0]/1000-v['marco'];sai=[]
                import bisect
                Tm=[x/1000-des for x in T]
                for a0,b0 in sorted(v['trava'],key=lambda x:x[0]-x[1])[:int(q['lentos'])]:
                    se={};ra={};i0=bisect.bisect_left(Tm,a0);i1=bisect.bisect_right(Tm,b0)
                    for i in range(i0,i1):
                        x=pr['samples'][i];d=pr['timeDeltas'][i]/1000;se[nm(x)]=se.get(nm(x),0)+d;y=x;vis=set()
                        while y in pai:
                            n=nm(y)
                            if n not in vis and no[y]['callFrame']['url']: vis.add(n);ra[n]=ra.get(n,0)+d
                            y=pai[y]
                    tp=lambda D,m:[f'{k} {x:.0f}' for k,x in sorted(D.items(),key=lambda z:-z[1])[:m]]
                    sai.append([round(a0-v['marco']),round(b0-a0),tp(se,5),tp(ra,9)])
                v=[{k:x for k,x in v.items() if k!='trava'},len(v['trava']),sai]
            elif q.get('aloc'): # quem está criando lixo de memória: amostra de alocação por função
                cd=pg.context.new_cdp_session(pg);cd.send('HeapProfiler.enable');cd.send('HeapProfiler.startSampling',{'samplingInterval':131072,'includeObjectsCollectedByMajorGC':True,'includeObjectsCollectedByMinorGC':True});v=pg.evaluate(q['js']);pr=cd.send('HeapProfiler.stopSampling')['profile'];cd.detach();se={}
                def anda(n):
                    c=n['callFrame'];k=(c['functionName'] or '?')+' '+c['url'].split('/')[-1][:14]+':'+str(c['lineNumber']+1)+':'+str(c['columnNumber']);se[k]=se.get(k,0)+n['selfSize']
                    for f in n['children']: anda(f)
                anda(pr['head']);tot=sum(se.values());v=[v,round(tot/1048576,2),[f'{k} {x/1048576:.2f} MB' for k,x in sorted(se.items(),key=lambda z:-z[1])[:int(q['aloc'])]]]
            elif q.get('rastro'): # quem conversa com o processo principal do navegador: conta as mensagens por nome durante alguns segundos
                cd=b.new_browser_cdp_session();ev=[];fim=[];cd.on('Tracing.dataCollected',lambda m:ev.extend(m['value']));cd.on('Tracing.tracingComplete',lambda m:fim.append(1));cd.send('Tracing.start',{'categories':'toplevel,mojom,ipc,toplevel.flow,__metadata','transferMode':'ReportEvents'});v=pg.evaluate(q['js']);cd.send('Tracing.end')
                for _ in range(200):
                    if fim: break
                    pg.wait_for_timeout(100)
                cd.detach();json.dump(ev,open(D+'/rastro.json','w'));v=[v,len(ev)]
            elif q.get('mem'):
                cd=pg.context.new_cdp_session(pg);v0=pg.evaluate(q['js']);cd.send('HeapProfiler.enable');cd.send('HeapProfiler.collectGarbage');cd.send('HeapProfiler.collectGarbage');u=cd.send('Runtime.getHeapUsage');cd.detach();v=[v0,{k:round(x/1048576) for k,x in u.items()}]
            else: v=pg.evaluate(q['js'])
            if q.get('saida') and isinstance(v,str) and v.startswith('data:'): open(q['saida'],'wb').write(base64.b64decode(v.split(',')[1]));v='imagem'
            if q.get('tela'): pg.screenshot(path=q['tela'],timeout=120000)
            json.dump(v,open(D+'/r.json','w'))
        except Exception as e: json.dump('FALHA '+str(e)[:1500],open(D+'/r.json','w'))
        open(D+'/ok','w').write('1')
    b.close()
