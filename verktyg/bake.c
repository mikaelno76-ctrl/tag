#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
typedef struct{float x,y,z;}v3;
static inline v3 V(float x,float y,float z){v3 r={x,y,z};return r;}
static inline v3 add(v3 a,v3 b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static inline v3 sub(v3 a,v3 b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline v3 mul(v3 a,float s){return V(a.x*s,a.y*s,a.z*s);} static inline float dot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline v3 cr(v3 a,v3 b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline v3 nz(v3 a){float l=sqrtf(dot(a,a));return l>1e-12f?mul(a,1/l):V(0,1,0);}
typedef struct{v3 a,e1,e2,n,alb;}Tri; typedef struct{float lo[3],hi[3];int l,n;}Node;
int NT,NV,NL;Tri*T;Node*N;int nn=0;int*idx;float*cen;
static int cax;static int cmp(const void*a,const void*b){float d=cen[*(int*)a*3+cax]-cen[*(int*)b*3+cax];return d<0?-1:d>0;}
static void bnd(Node*q,int s,int n){for(int k=0;k<3;k++)q->lo[k]=1e9,q->hi[k]=-1e9;for(int i=s;i<s+n;i++){Tri*t=&T[idx[i]];v3 p[3]={t->a,add(t->a,t->e1),add(t->a,t->e2)};for(int j=0;j<3;j++){float*f=(float*)&p[j];for(int k=0;k<3;k++){if(f[k]<q->lo[k])q->lo[k]=f[k];if(f[k]>q->hi[k])q->hi[k]=f[k];}}}}
static void bld(int me,int s,int n){Node*q=&N[me];bnd(q,s,n);if(n<=4){q->l=s;q->n=n;return;}
 float lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9};for(int i=s;i<s+n;i++)for(int k=0;k<3;k++){float c=cen[idx[i]*3+k];if(c<lo[k])lo[k]=c;if(c>hi[k])hi[k]=c;}
 int ax=0;for(int k=1;k<3;k++)if(hi[k]-lo[k]>hi[ax]-lo[ax])ax=k;
 // binnad SAH
 int best=-1;float bc=1e30,ext=hi[ax]-lo[ax];enum{BN=16};if(ext>1e-7){float bl[BN][3],bh[BN][3];int c[BN]={0};for(int b=0;b<BN;b++)for(int k=0;k<3;k++)bl[b][k]=1e9,bh[b][k]=-1e9;
  for(int i=s;i<s+n;i++){int b=(int)((cen[idx[i]*3+ax]-lo[ax])/ext*BN);if(b>=BN)b=BN-1;c[b]++;Tri*t=&T[idx[i]];v3 p[3]={t->a,add(t->a,t->e1),add(t->a,t->e2)};for(int j=0;j<3;j++){float*f=(float*)&p[j];for(int k=0;k<3;k++){if(f[k]<bl[b][k])bl[b][k]=f[k];if(f[k]>bh[b][k])bh[b][k]=f[k];}}}
  for(int m=1;m<BN;m++){float l1[3]={1e9,1e9,1e9},h1[3]={-1e9,-1e9,-1e9},l2[3]={1e9,1e9,1e9},h2[3]={-1e9,-1e9,-1e9};int a=0,b2=0;for(int b=0;b<BN;b++){float*L=b<m?l1:l2,*H=b<m?h1:h2;if(!c[b])continue;if(b<m)a+=c[b];else b2+=c[b];for(int k=0;k<3;k++){if(bl[b][k]<L[k])L[k]=bl[b][k];if(bh[b][k]>H[k])H[k]=bh[b][k];}}
   if(!a||!b2)continue;
#define AR(l,h) ((h[0]-l[0])*(h[1]-l[1])+(h[1]-l[1])*(h[2]-l[2])+(h[0]-l[0])*(h[2]-l[2]))
   float co=AR(l1,h1)*a+AR(l2,h2)*b2;if(co<bc)bc=co,best=m;}}
 int m;if(best<0){m=n/2;cax=ax;qsort(idx+s,n,4,cmp);}else{int i=s,j=s+n-1;while(i<=j){int b=(int)((cen[idx[i]*3+ax]-lo[ax])/ext*BN);if(b>=BN)b=BN-1;if(b<best)i++;else{int t=idx[i];idx[i]=idx[j];idx[j]=t;j--;}}m=i-s;if(m==0||m==n)m=n/2;}
 int l=nn;nn+=2;q=&N[me];q->l=l;q->n=0;bld(l,s,m);bld(l+1,s+m,n-m);}
static inline int trace(v3 o,v3 d,float tmax,float*th,int any){int st[64],sp=0;st[sp++]=0;float ix=1/d.x,iy=1/d.y,iz=1/d.z;int hit=-1;float t=tmax;
 while(sp){Node*q=&N[st[--sp]];float a=(q->lo[0]-o.x)*ix,b=(q->hi[0]-o.x)*ix,t0=fminf(a,b),t1=fmaxf(a,b);a=(q->lo[1]-o.y)*iy;b=(q->hi[1]-o.y)*iy;t0=fmaxf(t0,fminf(a,b));t1=fminf(t1,fmaxf(a,b));a=(q->lo[2]-o.z)*iz;b=(q->hi[2]-o.z)*iz;t0=fmaxf(t0,fminf(a,b));t1=fminf(t1,fmaxf(a,b));
  if(t1<fmaxf(t0,0)||t0>t)continue;if(q->n){for(int i=q->l;i<q->l+q->n;i++){Tri*k=&T[idx[i]];v3 p=cr(d,k->e2);float de=dot(k->e1,p);if(fabsf(de)<1e-12f)continue;float iv=1/de;v3 s=sub(o,k->a);float u=dot(s,p)*iv;if(u<0||u>1)continue;v3 qv=cr(s,k->e1);float w=dot(d,qv)*iv;if(w<0||u+w>1)continue;float tt=dot(k->e2,qv)*iv;if(tt>1e-4f&&tt<t){t=tt;hit=idx[i];if(any)return hit;}}}
  else{st[sp++]=q->l;st[sp++]=q->l+1;}}*th=t;return hit;}
static float hal(int i,int b){float f=1,r=0;while(i){f/=b;r+=f*(i%b);i/=b;}return r;}
static void fr(v3 n,v3*t,v3*b){float s=n.z>=0?1:-1,a=-1/(s+n.z),c=n.x*n.y*a;*t=V(1+s*n.x*n.x*a,s*c,-s*n.x);*b=V(c,s+n.y*n.y*a,-n.y);}
typedef struct{v3 p;float r;v3 c;float set;}Li;Li*L;
static const int PR[]={2,3,5,7,11,13,17,19,23,29,31,37};
int main(int ac,char**av){FILE*f=fopen(av[1],"rb");int NS=atoi(av[3]);int h[3];fread(h,4,3,f);NT=h[0];NV=h[1];NL=h[2];T=malloc(NT*sizeof(Tri));float*b=malloc(NT*48);fread(b,48,NT,f);cen=malloc(NT*12);idx=malloc(NT*4);
 for(int i=0;i<NT;i++){float*q=b+i*12;v3 a=V(q[0],q[1],q[2]),c=V(q[3],q[4],q[5]),d=V(q[6],q[7],q[8]);T[i].a=a;T[i].e1=sub(c,a);T[i].e2=sub(d,a);T[i].n=nz(cr(T[i].e1,T[i].e2));T[i].alb=V(q[9],q[10],q[11]);for(int k=0;k<3;k++)cen[i*3+k]=(q[k]+q[3+k]+q[6+k])/3;idx[i]=i;}
 v3*P=malloc(NV*12),*M=malloc(NV*12);fread(P,12,NV,f);fread(M,12,NV,f);L=malloc(NL*sizeof(Li));fread(L,sizeof(Li),NL,f);fclose(f);
 N=malloc(sizeof(Node)*(NT*2+4));nn=1;bld(0,0,NT);
 float*O=calloc(NV*6,4);v3 moon=nz(V(.80,.52,.22));
 float*Q=malloc(NS*12*4);for(int i=0;i<NS;i++)for(int k=0;k<12;k++)Q[i*12+k]=hal(i+17,PR[k]);
 #pragma omp parallel for schedule(dynamic,256)
 for(int v=0;v<NV;v++){v3 n=M[v],o=add(P[v],mul(n,.004f)),t,bt;fr(n,&t,&bt);float E[3]={0,0,0},E1=0,Em=0,ao=0;
  #define DIR(pt,nr,SX,SY,out0,out1,w) 
  // direkt ljus med mjuka skuggor
  for(int l=0;l<NL;l++){int K=12;for(int k=0;k<K;k++){float z=1-2*hal(k+1,2),a=6.2831853f*hal(k+1,3),r=sqrtf(1-z*z)*L[l].r;v3 lp=add(L[l].p,V(r*cosf(a),z*L[l].r,r*sinf(a)));v3 d=sub(lp,o);float d2=dot(d,d),dl=sqrtf(d2);d=mul(d,1/dl);float c=dot(n,d);if(c<=0)continue;float th;if(trace(o,d,dl-.002f,&th,1)>=0)continue;float g=c/(d2+.012f)/K/3.14159f;if(L[l].set>.5f)E1+=L[l].c.x*g;else{E[0]+=L[l].c.x*g;E[1]+=L[l].c.y*g;E[2]+=L[l].c.z*g;}}}
  {float c=dot(n,moon),th;if(c>0){for(int k=0;k<4;k++){v3 d=nz(add(moon,V((hal(k+1,2)-.5f)*.05f,(hal(k+1,3)-.5f)*.05f,0)));if(trace(o,d,1e9,&th,1)<0)Em+=c*2.2f/4;}}}
  for(int s=0;s<NS;s++){float*q=Q+s*12;v3 ro=o,rn=n,thr=V(1,1,1);v3 a=t,bb=bt;
   for(int d=0;d<3;d++){float r=sqrtf(q[d*4]),ph=6.2831853f*q[d*4+1],z=sqrtf(1-q[d*4]);v3 dir=add(add(mul(a,r*cosf(ph)),mul(bb,r*sinf(ph))),mul(rn,z));float th;int hi=trace(ro,dir,1e9,&th,0);
    if(d==0)ao+=hi<0?1:fminf(1,th/.7f);
    if(hi<0){float k=(dir.x>0?1.7f-ro.x:-1.7f-ro.x)/dir.x,zz=ro.z+dir.z*k,yy=ro.y+dir.y*k;if(fabsf(zz)<7.4f&&yy>.7f&&yy<2.1f)Em+=(.35f+.65f*fmaxf(0,dir.y))*(thr.x+thr.y+thr.z)/3/NS;break;}
    Tri*k=&T[hi];v3 hn=k->n;if(dot(hn,dir)>0)hn=mul(hn,-1);ro=add(add(ro,mul(dir,th)),mul(hn,.003f));thr=V(thr.x*k->alb.x,thr.y*k->alb.y,thr.z*k->alb.z);
    // ett ljus, viktat urval
    float w[64],tot=0;for(int l=0;l<NL;l++){v3 dd=sub(L[l].p,ro);float d2=dot(dd,dd);float c=dot(dd,hn);w[l]=c>-.05f?(L[l].c.x+L[l].c.y)/(d2+.05f):0;tot+=w[l];}
    if(tot>0){float u=q[d*4+2]*tot;int l=0;while(l<NL-1&&u>w[l]){u-=w[l];l++;}if(w[l]>0){float zz=1-2*q[d*4+3],aa=6.2831853f*fmodf(q[d*4+2]*7.13f+q[d*4+3]*3.7f,1),rr=sqrtf(1-zz*zz)*L[l].r;v3 lp=add(L[l].p,V(rr*cosf(aa),zz*L[l].r,rr*sinf(aa)));v3 dd=sub(lp,ro);float d2=dot(dd,dd),dl=sqrtf(d2);dd=mul(dd,1/dl);float c=dot(dd,hn);float t2;if(c>0&&trace(ro,dd,dl-.002f,&t2,1)<0){float g=c/(d2+.03f)/3.14159f*tot/w[l]/NS;if(L[l].set>.5f)E1+=fminf(4.f/NS*8,L[l].c.x*g*(thr.x+thr.y+thr.z)/3);else{float m=8.f/NS;E[0]+=fminf(m,L[l].c.x*g*thr.x);E[1]+=fminf(m,L[l].c.y*g*thr.y);E[2]+=fminf(m,L[l].c.z*g*thr.z);}}}}
    {float c=dot(hn,moon),t2;if(c>0&&trace(ro,moon,1e9,&t2,1)<0)Em+=c*2.2f*(thr.x+thr.y+thr.z)/3/NS;}
    rn=hn;fr(rn,&a,&bb);}}
  float*r=O+v*6;r[0]=E[0];r[1]=E[1];r[2]=E[2];r[3]=Em;r[4]=ao/NS;r[5]=E1;}
 f=fopen(av[2],"wb");fwrite(O,24,NV,f);fclose(f);double m[6]={0};float mx[6]={0};for(int i=0;i<NV;i++)for(int k=0;k<6;k++){m[k]+=O[i*6+k];if(O[i*6+k]>mx[k])mx[k]=O[i*6+k];}for(int k=0;k<6;k++)printf("%.3f/%.2f ",m[k]/NV,mx[k]);printf("\n");}
