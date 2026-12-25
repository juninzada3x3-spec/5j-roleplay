import numpy as np, ctypes, subprocess, os
C=r'''
#include <math.h>
#include <stdlib.h>
#include <string.h>
/* oclusão por mapa de altura girado: para cada direção, z-buffer da malha e teste por vértice */
void ao(float*P,float*N,int nv,unsigned*T,int nt,int nd,float*out){int R=700;float*Z=malloc(R*R*4);float*w=calloc(nv,4);memset(out,0,nv*4);
for(int k=0;k<nd;k++){float y=1-2*(k+.5f)/nd,r=sqrtf(1-y*y),a=k*2.399963f;float d[3]={r*cosf(a),y,r*sinf(a)};float u[3],v[3];float up[3]={fabsf(d[1])<.9f?0:1,fabsf(d[1])<.9f?1:0,0};u[0]=up[1]*d[2]-up[2]*d[1];u[1]=up[2]*d[0]-up[0]*d[2];u[2]=up[0]*d[1]-up[1]*d[0];float l=sqrtf(u[0]*u[0]+u[1]*u[1]+u[2]*u[2]);for(int e=0;e<3;e++)u[e]/=l;v[0]=d[1]*u[2]-d[2]*u[1];v[1]=d[2]*u[0]-d[0]*u[2];v[2]=d[0]*u[1]-d[1]*u[0];
for(int i=0;i<R*R;i++)Z[i]=-1e9;float c[3]={0,.9f,0},s=R/2.2f;
#define PR(p,X,Y,H) {float q[3]={p[0]-c[0],p[1]-c[1],p[2]-c[2]};X=(q[0]*u[0]+q[1]*u[1]+q[2]*u[2])*s+R/2;Y=(q[0]*v[0]+q[1]*v[1]+q[2]*v[2])*s+R/2;H=q[0]*d[0]+q[1]*d[1]+q[2]*d[2];}
for(int t=0;t<nt;t++){float x[3],yy[3],h[3];for(int e=0;e<3;e++){float*p=P+3*T[t*3+e];PR(p,x[e],yy[e],h[e])}
float D=(yy[1]-yy[2])*(x[0]-x[2])+(x[2]-x[1])*(yy[0]-yy[2]);if(fabsf(D)<1e-9f)continue;int x0=floorf(fminf(x[0],fminf(x[1],x[2]))),x1=ceilf(fmaxf(x[0],fmaxf(x[1],x[2]))),y0=floorf(fminf(yy[0],fminf(yy[1],yy[2]))),y1=ceilf(fmaxf(yy[0],fmaxf(yy[1],yy[2])));if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=R)x1=R-1;if(y1>=R)y1=R-1;
for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){float a0=((yy[1]-yy[2])*(i+.5f-x[2])+(x[2]-x[1])*(j+.5f-yy[2]))/D,a1=((yy[2]-yy[0])*(i+.5f-x[2])+(x[0]-x[2])*(j+.5f-yy[2]))/D,a2=1-a0-a1;if(a0<-.01f||a1<-.01f||a2<-.01f)continue;float z=a0*h[0]+a1*h[1]+a2*h[2];if(z>Z[j*R+i])Z[j*R+i]=z;}}
for(int i=0;i<nv;i++){float nd_=N[i*3]*d[0]+N[i*3+1]*d[1]+N[i*3+2]*d[2];if(nd_<=0.05f)continue;float q[3]={P[i*3]+N[i*3]*.004f,P[i*3+1]+N[i*3+1]*.004f,P[i*3+2]+N[i*3+2]*.004f};float X,Y,H;PR(q,X,Y,H);int a=X,b=Y;w[i]+=nd_;if(a<0||b<0||a>=R||b>=R){out[i]+=nd_;continue;}float dz=Z[b*R+a]-H;float oc=dz<.0035f?0:dz>.35f?.35f:1.f-dz*1.5f;out[i]+=nd_*(1-oc);}}
for(int i=0;i<nv;i++)out[i]=w[i]>0?out[i]/w[i]:1;free(Z);free(w);}
'''
so='/tmp/ao.so'
def lib():
    open('/tmp/ao.c','w').write(C);subprocess.run(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',so,'/tmp/ao.c','-lm'],check=True);return ctypes.CDLL(so)
def normais(P,T):
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P)
    for e in range(3): np.add.at(N,T[:,e],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def calc(P,F,nd=220):
    T=np.array([t for q in F for t in ((q[0],q[1],q[2]),(q[0],q[2],q[3]))],np.uint32);P=P.astype(np.float32).copy();N=normais(P,T).astype(np.float32);P=np.ascontiguousarray(P);o=np.zeros(len(P),np.float32);f=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t));T=np.ascontiguousarray(T);lib().ao(f(P,ctypes.c_float),f(N,ctypes.c_float),len(P),f(T,ctypes.c_uint),len(T),nd,f(o,ctypes.c_float));return np.clip(o,0,1)
