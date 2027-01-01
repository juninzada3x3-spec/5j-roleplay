# Junta os recortes de um carro em partes prontas (corpo, portas, vidros) e mostra uma prévia
import numpy as np, sys, time, os
from base import *
class Carro:
    def __init__(s,F,lo,hi,h):
        t=time.time(); s.F=F; v,f=malha(F,lo,hi,h); v=assenta(F,v,3); s.v,s.f=v,f; s.partes={}; print('malha',len(f),round(time.time()-t,1))
    # cada pedaço: (v, f, n, material, espelho). espelho 0: um só; 1: também do outro lado; 2: peça de porta, uma para cada lado
    K=.42
    def poe(s,parte,mat,v,f,n=None,lados=0,ang=35):
        if not len(f) or parte[:5]=='porta' and parte[-1]=='D': return
        if n is None: v,f,n=nplano(v,f,ang)
        if parte[:5]=='porta' and parte[-1]=='E': parte,lados=parte[:-1],2
        s.partes.setdefault(parte,[]).append((v,f,n,mat,lados))
    def pele(s,parte,mat,v,f,alvo,fora=0.,porta=None,F=None):
        # pedaço da lataria: simplifica, volta para a superfície e tira a normal da função
        if not len(f): return
        F=F or s.F; v,f=simplifica(v,f,int(alvo*s.K)); n=normais(F,v); v=v+n*fora; s.partes.setdefault(parte,[]).append((v,f,n,mat,2 if porta else 1))
    def abre(s):
        # todas as partes já espelhadas, para a prévia
        o={}
        for k,l in s.partes.items():
            for v,f,n,mt,e in l:
                o.setdefault(k+('E' if e==2 else ''),[]).append((v,f,n,mt))
                if e: v2,f2=espelha(v,f); o.setdefault(k+('D' if e==2 else ''),[]).append((v2,f2,n*A([-1,1,1]),mt))
        return o
    def risca(s,m,phi,larg,alvo,fundo=.010,parte='corpo'):
        # fresta: linha phi=0 com largura certa, funda e escura. Devolve a malha sem ela
        a,b=corta(*m,lambda x,y,z:phi(x,y,z)+larg); t,b=corta(*b,lambda x,y,z:phi(x,y,z)-larg); s.pele(parte,'fresta',*t,alvo,fora=-fundo); return junta(a,b)
    def conta(s):
        d={}
        for k,l in s.partes.items():
            for q in l: d[(k,q[3])]=d.get((k,q[3]),0)+len(q[1])*(2 if q[4] else 1)
        return sorted(d.items(),key=lambda q:-q[1])
    def tri(s): return {k:sum(len(q[1])*(2 if q[4] else 1) for q in l) for k,l in s.partes.items()}
CORES={'pint':((.02,.09,.42),.22,.0,1),'pretob':((.006,.006,.007),.12,0,.5),'preto':((.018,.019,.021),.55,0,0),'cromo':((.75,.76,.78),.10,1,0),'aco':((.32,.33,.35),.32,1,0),'cinza':((.16,.17,.18),.30,1,0),'fresta':((.001,.001,.001),.9,0,0),'farol':((.75,.8,.85),.05,0,1),'lz':((1,1,1),.1,0,0),'lant':((.45,.006,.01),.12,0,1),'lled':((1,.03,.02),.1,0,0),'seta':((.9,.3,.03),.12,0,1),'vidro':((.01,.013,.015),.02,0,1),'pneu':((.012,.012,.013),.8,0,0),'liga':((.055,.058,.062),.28,.9,.4),'int':((.03,.032,.035),.75,0,0),'re':((.8,.8,.8),.1,0,1),'freio':((.5,.01,.01),.3,0,.6)}
def previa(partes,saida,cams,cor=None,tam=(960,540),am=14,piv=None):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=am; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.render.resolution_x,sc.render.resolution_y=tam; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.2
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground'); tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0]); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.20,.17,.14,1); e[1].position=1; e[1].color=(.16,.34,.72,1)
    for p,c in ((.03,(.25,.22,.19,1)),(.06,(.95,.93,.9,1)),(.35,(.5,.68,.95,1))): q=e.new(p); q.color=c
    out=nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(bg.outputs[0],out.inputs[0]); bg.inputs[1].default_value=.9
    sl=bpy.data.lights.new('sol','SUN'); sl.energy=3.2; sl.angle=.02; so=bpy.data.objects.new('sol',sl); so.rotation_euler=(.75,.25,.6); sc.collection.objects.link(so)
    mats={}
    for k,(c,r,m,cc) in CORES.items():
        q=bpy.data.materials.new(k); q.use_nodes=True; b=q.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*(cor if cor and k=='pint' else c),1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m if k!='pint' else .35; b.inputs['Coat Weight'].default_value=cc; b.inputs['Coat Roughness'].default_value=.03
        if k in('lz','lled'): b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=3
        if k=='vidro': b.inputs['Transmission Weight'].default_value=.75; b.inputs['Base Color'].default_value=(.05,.07,.08,1); b.inputs['IOR'].default_value=1.0
        mats[k]=q
    for pn,l in partes.items():
        for v,f,n,mt in l:
            me=bpy.data.meshes.new(pn); p=v[:,[2,0,1]]; nn=n[:,[2,0,1]]; me.from_pydata(p.tolist(),[],f.tolist()); me.validate(); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(f)); me.normals_split_custom_set_from_vertices(nn.tolist()); me.materials.append(mats[mt]); o=bpy.data.objects.new(pn,me); sc.collection.objects.link(o)
    me=bpy.data.meshes.new('ch'); me.from_pydata([(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[],[(0,1,2,3)]); q=bpy.data.materials.new('ch'); q.use_nodes=True; b=q.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.10,.10,.105,1); b.inputs['Roughness'].default_value=.7; me.materials.append(q); o=bpy.data.objects.new('ch',me); sc.collection.objects.link(o)
    from mathutils import Vector
    ca=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',ca); sc.collection.objects.link(co); sc.camera=co; ims=[]
    for i,(p,a,l) in enumerate(cams):
        co.location=(p[2],p[0],p[1]); d=Vector((a[2],a[0],a[1]))-co.location; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); ca.lens=l; sc.render.filepath=f'/tmp/_pv{os.getpid()}_{i}.png'; sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True); ims.append(sc.render.filepath)
    from PIL import Image; I=[Image.open(q).convert('RGB') for q in ims]; c=2 if len(I)>1 else 1; S=Image.new('RGB',(tam[0]*c,tam[1]*((len(I)+c-1)//c)))
    for i,m in enumerate(I): S.paste(m,((i%c)*tam[0],(i//c)*tam[1]))
    S.save(saida,quality=90)
