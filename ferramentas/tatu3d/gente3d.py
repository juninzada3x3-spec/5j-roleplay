# Monta gente do MakeHuman (CC0) com pose e expressão, e põe no Blender, para virar tatuagem realista. Rostos inventados aqui: não são de ninguém.
import sys, os, json, math, numpy as np
AQ=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQ+'/../gente')
import importlib.util, types
sys.modules.setdefault('cv2',types.ModuleType('cv2'))
from mh import *; from proxy import mhclo, poe
import bpy
E='/home/claude/mh/deb/d/usr/share/makehuman/data/'
BL=lambda P: np.stack([P[:,0],-P[:,2],P[:,1]],1)
W=pesos['weights']; OS=skel['bones']; NV=len(V0)
def junta(V,n): return V[skel['joints'][n]].mean(0)
def rot(e,a):
    e=np.array(e,float);e/=np.linalg.norm(e);a=math.radians(a);K=np.array([[0,-e[2],e[1]],[e[2],0,-e[0]],[-e[1],e[0],0]]);return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def posa(V,giros):
    """giros: {osso: [(eixo, graus), ...]}, eixos no corpo parado"""
    M={}
    def m(b):
        if b in M: return M[b]
        o=OS[b]; P=m(o['parent']) if o['parent'] else np.eye(4); L=np.eye(4)
        for e,a in giros.get(b,[]):
            h=junta(V,o['head']);R=rot(e,a);T=np.eye(4);T[:3,:3]=R;T[:3,3]=h-R@h;L=T@L
        M[b]=P@L;return M[b]
    A=np.zeros((NV,4,4));S=np.zeros(NV)
    for b in OS:
        if b in W and W[b]:
            i=np.array([q[0] for q in W[b]]);w=np.array([q[1] for q in W[b]]);A[i]+=w[:,None,None]*m(b);S[i]+=w
    z=S<1e-6;A[z]=np.eye(4);S[z]=1;A/=S[:,None,None]
    return np.einsum('nij,nj->ni',A,np.c_[V,np.ones(NV)])[:,:3], m
def malha(nome,P,F,mat,T=None,FT=None,sub=0,solid=0):
    me=bpy.data.meshes.new(nome);me.from_pydata(BL(P).tolist(),[],[list(map(int,f)) for f in F]);
    if T is not None:
        u=me.uv_layers.new();k=0
        for f in FT:
            for j in f: u.data[k].uv=T[j][:2] if j>=0 else (0,0);k+=1
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(nome,me);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
    if solid:
        s=o.modifiers.new('e','SOLIDIFY');s.thickness=solid
    if sub:
        s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    return o
def mat(nome,cor=.5,rug=.5,img=None,metal=0,alfa=False,escala=1,relevo=0,ruido=0):
    m=bpy.data.materials.new(nome);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];c=cor if isinstance(cor,tuple) else (cor,cor,cor);b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rug;b.inputs['Metallic'].default_value=metal
    if img:
        t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img);h=n.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=0;h.inputs['Value'].default_value=escala;l.new(t.outputs['Color'],h.inputs['Color']);l.new(h.outputs['Color'],b.inputs['Base Color'])
        if alfa:l.new(t.outputs['Alpha'],b.inputs['Alpha'])
        if relevo:
            q=n.new('ShaderNodeBump');q.inputs['Strength'].default_value=relevo;q.inputs['Distance'].default_value=.03;l.new(t.outputs['Color'],q.inputs['Height']);l.new(q.outputs['Normal'],b.inputs['Normal'])
    if ruido:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=ruido;t.inputs['Detail'].default_value=8;q=n.new('ShaderNodeBump');q.inputs['Strength'].default_value=.35;q.inputs['Distance'].default_value=.05;l.new(t.outputs[0],q.inputs['Height']);l.new(q.outputs['Normal'],b.inputs['Normal'])
    return m
def textura(d):
    for a in os.listdir(d):
        if a.endswith('.mhmat'):
            for l in open(d+a):
                if l.startswith('diffuseTexture'):
                    q=os.path.normpath(d+l.split()[1])
                    if os.path.exists(q):return q
    g=[a for a in os.listdir(d) if a.endswith('.png')];return d+g[0] if g else None
def _c(p):
    c=mhclo(p);return c
def pessoa(formas,giros,roupa=(),cabelo=None,pele='middleage_caucasian_male',sobr='eyebrow010',dentes=True,nome='p',so_pele=None,corta=None,esc_pele=1.1,cor_roupa=None):
    V=soma(V0,formas);V,M=posa(V,giros)
    c=[i for i,g in enumerate(G0) if g=='body'];F=[F0[i] for i in c];FT=[FT0[i] for i in c]
    if so_pele:
        Rk=soma(V0,formas);mk=np.zeros(NV)
        for b in OS:
            if b in W and (b.startswith(('wrist','finger','metacarpal')) ):
                for i,w in W[b]:mk[i]+=w
        y=junta(Rk,OS['neck01']['head'])[1]+so_pele;ok=(mk>.35)|((Rk[:,1]>y)&(abs(Rk[:,0])<1.1))
        q=[i for i,f in enumerate(F) if all(ok[j] for j in f)];F=[F[i] for i in q];FT=[FT[i] for i in q]
    import glob
    sk=open(f'{E}skins/{pele}/{pele}.mhmat').read();tx=[l.split()[1] for l in sk.split('\n') if l.startswith('diffuseTexture')][0];tx=os.path.normpath(f'{E}skins/{pele}/{tx}')
    O=[malha(nome,V,F,mat(nome+'pele',.5,.42,tx,escala=esc_pele,relevo=.5),T0,FT,sub=2)]
    def px(pasta,arq,m,sub=1,solid=0,lim=None):
        k=_c(f'{E}{pasta}/{arq}.mhclo' if '/' in arq else f'{E}{pasta}/{arq}/{arq}.mhclo');Q=poe(k,V);fs=k['f'];ft=k['ft']
        if lim is not None:
            H=(M('head')@np.r_[junta(soma(V0,formas),OS['head']['head']),1])[:3];R=M('head')[:3,:3];L=(Q-H)@R;q=[i for i,f in enumerate(fs) if max(L[j,1] for j in f)<lim];fs=[fs[i] for i in q];ft=[ft[i] for i in q]
        o=malha(nome+arq,Q,fs,m,k['t'],ft,sub=sub,solid=solid);O.append(o);return o
    px('eyes','high-poly',mat(nome+'olho',.6,.08,glob.glob(E+'eyes/materials/brown_eye.png')[0],escala=2.2,alfa=True),sub=1)
    px('eyebrows',sobr,mat(nome+'sob',.02,.8,f'{E}eyebrows/{sobr}/{sobr}_diffuse.png' if os.path.exists(f'{E}eyebrows/{sobr}/{sobr}_diffuse.png') else glob.glob(f'{E}eyebrows/{sobr}/*.png')[0],alfa=True,escala=.25),sub=0)
    if dentes:px('teeth','teeth_base',mat(nome+'dente',.8,.2,glob.glob(E+'teeth/materials/teeth.png')[0],escala=1.5),sub=1)
    for r,e in roupa:px('clothes',r,mat(nome+r,.2,.75,textura(f'{E}clothes/'+r.split('/')[0]+'/') if '/' not in r else None,escala=e,alfa=True),sub=1,solid=.06 if 'fedora' in r else 0)
    if cabelo:
        h,e=cabelo;px('hair',h,mat(nome+h,.1,.4,textura(f'{E}hair/{h}/'),escala=e,alfa=True),sub=0,lim=corta)
    return V,O,M
def luz(nome,pos,alvo,forca,tam):
    d=bpy.data.lights.new(nome,'AREA');d.energy=forca;d.size=tam;o=bpy.data.objects.new(nome,d);bpy.context.collection.objects.link(o);import mathutils;o.location=pos;o.rotation_euler=(mathutils.Vector(alvo)-mathutils.Vector(pos)).to_track_quat('-Z','Y').to_euler();return o
def camera(pos,alvo,lente,w,h,am=48):
    import mathutils;s=bpy.context.scene;c=bpy.data.cameras.new('c');c.lens=lente;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=pos;o.rotation_euler=(mathutils.Vector(alvo)-mathutils.Vector(pos)).to_track_quat('-Z','Y').to_euler();s.camera=o
    s.render.engine='CYCLES';s.cycles.samples=am;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.cycles.transparent_max_bounces=24;s.render.film_transparent=True;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_settings.view_transform='Standard';s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.02,.02,.02,1);return o
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def grava(p): bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True)
def expr(l,raca='caucasian'): return [(f'expression/units/{raca}/{k}',v) for k,v in l]

def objeto(me_fn,m,pos=(0,0,0),rotz=(0,0,0),esc=(1,1,1),liso=True,bisel=0):
    me_fn();o=bpy.context.object;o.location=pos;o.rotation_euler=[math.radians(a) for a in rotz];o.scale=esc;o.data.materials.clear();o.data.materials.append(m)
    if liso:
        for p in o.data.polygons:p.use_smooth=True
    if bisel:
        b=o.modifiers.new('b','BEVEL');b.width=bisel;b.segments=4
    return o
def tubo(a,b,r,m,r2=None,seg=32):
    import mathutils;a=mathutils.Vector(a);b=mathutils.Vector(b);d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=seg,radius1=r,radius2=r if r2 is None else r2,depth=d.length);o=bpy.context.object;o.location=(a+b)/2;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=len(p.vertices)<5
    return o
def roleta(centro,raio,inc=(78,0,0)):
    """roda de roleta inclinada para quem olha"""
    pai=bpy.data.objects.new('roleta',None);bpy.context.collection.objects.link(pai);X=[]
    mad=mat('madeira',.10,.18);ouro=mat('ouro',.75,.22,metal=1);pr=mat('preto',.02,.35);cl=mat('claro',.62,.4);br=mat('branco',.9,.4)
    def t(R,r,z,m,e=1):
        bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=96,minor_segments=16,location=(0,0,z));o=bpy.context.object;o.scale[2]=e;o.data.materials.append(m);[setattr(p,'use_smooth',True) for p in o.data.polygons];X.append(o)
    t(1,.10,0,mad,1.5);t(.905,.018,.03,ouro);t(.72,.012,.0,ouro);t(.50,.016,-.05,ouro)
    def anel(r0,r1,z0,z1,fm,n=37):
        for k in range(n):
            V=[];
            for i in range(5):
                a=(k+i/4)/n*2*math.pi
                V+=[(r0*math.cos(a),r0*math.sin(a),z0),(r1*math.cos(a),r1*math.sin(a),z1)]
            me=bpy.data.meshes.new('s');me.from_pydata(V,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(4)]);o=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(o);me.materials.append(fm(k));X.append(o)
    anel(.72,.895,-.0,.03,lambda k:mad,37);anel(.60,.72,-.03,.0,lambda k:br if k==0 else (pr if k%2 else cl));anel(.50,.60,-.07,-.05,lambda k:pr if k%2 else cl);anel(.0,.50,.06,-.05,lambda k:mad)
    for k in range(37):
        a=k/37*2*math.pi;X.append(tubo((.50*math.cos(a),.50*math.sin(a),-.035),(.60*math.cos(a),.60*math.sin(a),-.035),.006,ouro,seg=6))
    # números, um por casa
    N=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
    for k,n in enumerate(N):
        a=(k+.5)/37*2*math.pi;cu=bpy.data.curves.new('n','FONT');cu.body=str(n);cu.size=.085;cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=.001;o=bpy.data.objects.new('n',cu);bpy.context.collection.objects.link(o);o.location=(.66*math.cos(a),.66*math.sin(a),-.008);o.rotation_euler=(0,0,a-math.pi/2);cu.materials.append(br if k%2 else pr);X.append(o)
    for k in range(8):
        a=(k+.3)/8*2*math.pi;X.append(tubo((.80*math.cos(a),.80*math.sin(a),.022),(.85*math.cos(a),.85*math.sin(a),.035),.014,ouro,.004,8))
    for z,r,h in ((.05,.10,.10),(.14,.06,.10),(.24,.035,.08)):X.append(tubo((0,0,z),(0,0,z+h),r,ouro,r*.8))
    for k in range(4):
        a=(k/4+.06)*2*math.pi;X.append(tubo((0,0,.17),(.26*math.cos(a),.26*math.sin(a),.13),.018,ouro,.012,12));bpy.ops.mesh.primitive_uv_sphere_add(radius=.034,location=(.27*math.cos(a),.27*math.sin(a),.13));o=bpy.context.object;o.data.materials.append(ouro);[setattr(p,'use_smooth',True) for p in o.data.polygons];X.append(o)
    a=1.9;bpy.ops.mesh.primitive_uv_sphere_add(radius=.026,location=(.55*math.cos(a),.55*math.sin(a),-.03));o=bpy.context.object;o.data.materials.append(br);X.append(o)
    for o in X:o.parent=pai
    pai.location=centro;pai.scale=(raio,)*3;pai.rotation_euler=[math.radians(a) for a in inc];return pai
def carta(v,naipe,pos,rot,tam=1.15):
    from PIL import Image,ImageDraw,ImageFont
    p=f'/tmp/tt/carta{v}{naipe}.png';im=Image.new('RGB',(500,700),(244,)*3);d=ImageDraw.Draw(im);fo='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf';f=ImageFont.truetype(fo,110);g=ImageFont.truetype(fo.replace('Serif','Sans'),120);h=ImageFont.truetype(fo.replace('Serif','Sans'),330);s={'e':'\u2660','c':'\u2665','o':'\u2666','p':'\u2663'}[naipe];cor=(20,)*3 if naipe in 'ep' else (95,)*3
    d.rounded_rectangle((8,8,492,692),40,outline=(60,)*3,width=6);d.text((34,20),v,font=f,fill=cor);d.text((34,125),s,font=g,fill=cor);d.text((250,370),s,font=h,fill=cor,anchor='mm');t=im.crop((20,20,160,270)).rotate(180);im.paste(t,(340,430));im.save(p)
    m=mat('carta'+v+naipe,.9,.35,p,escala=.95);bpy.ops.mesh.primitive_plane_add(size=1);o=bpy.context.object;o.scale=(tam,tam*1.4,1);o.location=pos;o.rotation_euler=[math.radians(a) for a in rot];o.data.materials.append(m);s=o.modifiers.new('e','SOLIDIFY');s.thickness=.02;return o
def dado(pos,rot,t=.62):
    br=mat('dado',.85,.2);pr=mat('ponto',.01,.4);bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;b=o.modifiers.new('b','BEVEL');b.width=.12;b.segments=6;o.data.materials.append(br);[setattr(p,'use_smooth',True) for p in o.data.polygons]
    L={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,1),(-1,1),(1,-1)],5:[(-1,-1),(1,1),(-1,1),(1,-1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}
    for n,f in ((5,lambda a,b:(a,-.5,b)),(6,lambda a,b:(a,b,.5)),(3,lambda a,b:(.5,a,b)),(4,lambda a,b:(-.5,a,b))):
        for a,b_ in L[n]:
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.1,location=f(a*.25,b_*.25));q=bpy.context.object;q.data.materials.append(pr);q.parent=o
    o.location=pos;o.scale=(t,)*3;o.rotation_euler=[math.radians(a) for a in rot];return o
