'use strict';
// ===== Física 3D: terreno da BR-230, motor, embreagem, câmbio, transfer, 3 diferenciais, 4 rodas independentes =====
const G=9.81,Iw=1.6,Ie=.25,RW=7; // RW = meia-largura da pista (m)
let M,Ix,Iy,Iz,R,Lr,K,Cd,FD,GR,LOW,TY,BP,FS,GRIP;
const T=['Marabá','Novo Repartimento','Anapu','Altamira','Uruará','Rurópolis','Itaituba','Jacareacanga','Apuí','Humaitá','Lábrea'];
const Z=T.length-1,ZL=800,N=Z*ZL,H=new Float32Array(N+2),ML=new Float32Array(N+2),MR=new Float32Array(N+2);
const cl=(v,a,b)=>v<a?a:v>b?b:v,sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// vetores
const A=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],B=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],sc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
 D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 Nn=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
(function(){let h=0;
 for(let i=0;i<=N+1;i++){H[i]=h;const z=Math.min(Z-1,(i/ZL)|0),lx=i%ZL;
  let s=(.035+.006*z)*(Math.sin(i/47+1)+.6*Math.sin(i/17+2)+.3*Math.sin(i/6.3));
  s+=(z%2?-.25:.3)*Math.sin(cl((lx-300)/120,0,1)*Math.PI)*(.7+.04*z);
  if(z>=5)s+=(z%2?.3:-.34)*Math.sin(cl((lx-690)/90,0,1)*Math.PI);
  s-=h*.0005;h+=cl(s,-.45,.45);
  let l=0,r=0;
  if(z==0){l=r=.5*sm((lx-560)/8)*sm((600-lx)/8)}
  else{const len=45+z*4,m=Math.min(.8,.5+.035*z)*sm((lx-480)/10)*sm((480+len-lx)/10),k=z%3;
   if(k!=1)r=m;if(k!=2)l=m;   // k=1: só faixa esquerda · k=2: só direita
   if(z>=3){const p=.55*sm((lx-150)/6)*sm((190-lx)/6);if(z%2)l=Math.max(l,p);else r=Math.max(r,p)}}
  ML[i]=l;MR[i]=r}})();
const smp=(Ar,x)=>{x=cl(x,0,N-.01);const i=x|0,f=x-i;return Ar[i]*(1-f)+Ar[i+1]*f};
const roadZ=x=>70*Math.sin(x/520)+30*Math.sin(x/173+2)+8*Math.sin(x/83);
function hgt(x,z){const xc=cl(x,0,N-.01),d=z-roadZ(xc),ad=Math.abs(d);let h=smp(H,xc);
 if(ad>RW){const t=ad-RW;h+=t*(.15+.25*sm(t/8))}
 const off=sm((ad-RW+1)/6);
 h+=off*(.35*Math.sin(x*.31+z*.17)+.6*Math.sin(x*.071-z*.093)+.3*Math.sin(x*.9+z*.7));
 h+=(1-off)*.05*Math.sin(x*1.9)*Math.sin(z*1.3);
 return h-.2*sm((ad-RW+.2)/.5)*(1-sm((ad-RW-1)/1.2))}
function mudAt(x,z){const xc=cl(x,0,N-.01),d=z-roadZ(xc),w=sm((d+1)/2);return(smp(ML,xc)*(1-w)+smp(MR,xc)*w)*sm((RW+1.2-Math.abs(d))/1.5)}
function nrmAt(x,z){const e=.35,hx=(hgt(x+e,z)-hgt(x-e,z))/(2*e),hz=(hgt(x,z+e)-hgt(x,z-e))/(2*e),l=Math.hypot(hx,1,hz);return[-hx/l,1/l,-hz/l]}
// estado
const car={p:[10,1,0],v:[0,0,0],w:[0,0,0],F:[1,0,0],U:[0,1,0],Rt:[0,0,1],steer:0,flip:0},en={w:95,on:1,lock:0};
const WL=[[-1.25,-.15,-.85],[-1.25,-.15,.85],[1.3,-.15,-.85],[1.3,-.15,.85]].map(lp=>({lp,w:0,sv:0,ang:0,dig:0,comp:0,cp:[0,0,0],mm:0,on:0})); // 0 TE,1 TD,2 DE,3 DD
const S={gear:0,tc:0,lk:[0,0,0],auto:1,gas:0,brk:0,clp:0,shT:0,cp:0,q:[],rpm:0};
const TX=[0,800,1200,1800,3000,3800,4300,4500];
function tq(r){r=Math.max(0,r);if(r>=4500)return 0;let i=1;while(TX[i]<r)i++;return TY[i-1]+(TY[i]-TY[i-1])*(r-TX[i-1])/(TX[i]-TX[i-1])}
const VEH=[
{n:'Troller T4',cyl:2.5,M:1900,Ix:1300,Iy:3600,Iz:3400,R:.4,Lr:.55,FD:3.9,GR:{1:4.2,2:2.4,3:1.5,4:1,5:.79,'-1':-4.1},LOW:2.6,TY:[120,180,300,420,420,330,150,0],X:[-1.25,1.3],Y:.85,FS:.5,GRIP:1,STEER:.55,lf:1,
 BP:[[2.15,-.25,.9],[2.15,-.25,-.9],[-2.15,-.25,.9],[-2.15,-.25,-.9],[.7,1.15,.8],[.7,1.15,-.8],[-1.2,1.15,.8],[-1.2,1.15,-.8],[0,-.62,0]]},
{n:'L200 Triton',cyl:2,M:2050,Ix:1450,Iy:5200,Iz:5000,R:.38,Lr:.6,FD:3.9,GR:{1:4.7,2:2.6,3:1.55,4:1,5:.78,'-1':-4.2},LOW:2.5,TY:[130,200,340,430,430,330,150,0],X:[-1.45,1.55],Y:.9,FS:.4,GRIP:.94,STEER:.5,lf:0,
 BP:[[2.7,-.25,.9],[2.7,-.25,-.9],[-2.7,-.25,.9],[-2.7,-.25,-.9],[.6,1.2,.8],[.6,1.2,-.8],[-.7,1.2,.8],[-.7,1.2,-.8],[0,-.62,0]]}];
function setVeh(i){const v=VEH[i];S.veh=i;M=v.M;Ix=v.Ix;Iy=v.Iy;Iz=v.Iz;R=v.R;Lr=v.Lr;FD=v.FD;GR=v.GR;LOW=v.LOW;TY=v.TY;BP=v.BP;FS=v.FS;GRIP=v.GRIP;K=M*24.2;Cd=M*2.74;
 WL[0].lp=[v.X[0],-.15,-v.Y];WL[1].lp=[v.X[0],-.15,v.Y];WL[2].lp=[v.X[1],-.15,-v.Y];WL[3].lp=[v.X[1],-.15,v.Y];if(!v.lf)S.lk[1]=0}
S.veh=0;setVeh(0);
function respawn(){const c=car,x=S.cp*ZL+10,z=roadZ(x),y=hgt(x,z);
 c.p=[x,y+1.2,z];c.v=[0,0,0];c.w=[0,0,0];c.flip=0;c.steer=0;
 const F=Nn([1,hgt(x+1,roadZ(x+1))-y,roadZ(x+1)-z]);c.Rt=Nn(X(F,[0,1,0]));c.U=X(c.Rt,F);c.F=F;
 en.w=95;en.on=1;en.lock=0;WL.forEach(w=>{w.dig=0;w.w=0});S.gear=0;S.q.push('knob0')}
function step(dt){
 const c=car,F=c.F,U=c.U,Rt=c.Rt,rpm=Math.max(0,en.w*9.549);S.rpm=rpm;
 const ratio=(S.gear?GR[S.gear]:0)*FD*(S.tc==2?LOW:1),tc4=S.tc>0,nd=tc4?4:2,dv=tc4?[1,1,1,1]:[1,1,0,0];
 let wa=0;for(let i=0;i<4;i++)if(dv[i])wa+=WL[i].w;const wi=ratio*wa/nd;
 S.shT=Math.max(0,S.shT-dt);
 const e=S.auto?(S.shT>0?0:cl((Math.max(rpm,Math.abs(wi)*9.549)-800)/300+S.gas*1.2,0,1)):1-S.clp;
 const cap=1600*cl((e-.08)/.5,0,1);
 let Te;if(en.on){Te=S.gas*tq(rpm)+Math.max(0,(950-rpm)*.4)-(1-S.gas)*(35+rpm*.018);if(rpm>4400)Te=-80}else Te=-(35+rpm*.018);
 let Tw=0;
 if(!ratio)en.w=Math.max(0,en.w+dt*Te/Ie);
 else if(en.lock)Tw=Te*ratio*.92;
 else{const sl=en.w-wi,Ir=1/(1/Ie+ratio*ratio/(nd*2)),Tc=Math.sign(sl)*Math.min(cap,Math.abs(sl)*Ir/dt*.9);en.w=Math.max(0,en.w+dt*(Te-Tc)/Ie);Tw=Tc*ratio*.92}
 const sp=Math.hypot(...c.v);
 let Fv=[-1.5*c.v[0]*sp,-M*G-1.5*c.v[1]*sp,-1.5*c.v[2]*sp],Tv=sc(c.w,-400);
 for(let i=0;i<4;i++){
  const wl=WL[i],lp=wl.lp,front=i>1;
  const m=A(c.p,A(sc(F,lp[0]),A(sc(U,lp[1]),sc(Rt,lp[2]))));
  const mud=mudAt(m[0],m[2]),n=nrmAt(m[0],m[2]),gy=hgt(m[0],m[2])-(mud>.05?mud*.1+wl.dig:0),un=D(U,n);
  let Fn=0,comp=0,L=Lr;
  if(un>.45){L=(D(B(m,[m[0],gy,m[2]]),n)-R)/un;comp=Lr-L}
  const cp=B(B(m,sc(U,L)),sc(n,R)),rp=B(cp,c.p),vc=A(c.v,X(c.w,rp));
  if(comp>0)Fn=cl(K*cl(comp,0,.7)-Cd*D(vc,n)+(comp>.5?K*8*(Math.min(comp,.7)-.5):0),0,M*G*.9);
  wl.comp=cl(comp,0,.8);wl.cp=cp;wl.mm=mud;wl.on=Fn>0;
  const dl=front?c.steer:0,Fw=A(sc(F,Math.cos(dl)),sc(Rt,Math.sin(dl))),t=Nn(B(Fw,sc(n,D(Fw,n)))),s=X(t,n),vt=D(vc,t),vs=D(vc,s);
  const mu=(.85-.68*mud)*(1-.3*Math.min(1,wl.dig/.3))*GRIP,I=Iw+(en.lock&&dv[i]?Ie*ratio*ratio/nd:0);
  let Td=Tw*(tc4?((i>1?FS:1-FS)/2):(i<2?.5:0));
  const tb=Math.min(S.brk*1800,Math.abs(wl.w)*I/dt);Td-=Math.sign(wl.w)*tb;
  let Ft=0,Fs=0;
  if(Fn>0){const Fm=Fn*mu,Kt=Fm/(.3+.08*Math.abs(vt));
   let w2=(I*wl.w/dt+Td+R*Kt*vt)/(I/dt+R*R*Kt);Ft=Kt*(w2*R-vt);
   if(Math.abs(Ft)>Fm){Ft=Math.sign(Ft)*Fm;w2=wl.w+dt*(Td-Ft*R)/I}
   wl.w=w2;wl.sv=w2*R-vt;
   const lm=Math.max(.2*Fm,Math.sqrt(Math.max(0,Fm*Fm-Ft*Ft)));
   Fs=-Math.sign(vs)*Math.min(lm,Math.abs(vs)*Fm/(.4+.05*Math.abs(vt)),Math.abs(vs)*M*.12/dt)}
  else{wl.w+=dt*Td/I;wl.w*=1-dt*.3;wl.sv=0}
  const rr=Fn*(.02+.15*mud+.2*wl.dig)*Math.tanh(vt*2)+Fn*mud*.02*vt;
  const f=A(A(sc(n,Fn),sc(t,Ft-rr)),sc(s,Fs));Fv=A(Fv,f);Tv=A(Tv,X(rp,f));
  wl.dig=Fn>0&&mud>.05?cl(wl.dig+dt*(mud*Math.min(Math.abs(wl.sv),6)*.02-.02-.04*Math.abs(vt)),0,.3):Math.max(0,wl.dig-dt*.3);
 }
 let roof=0,touch=0;
 BP.forEach((p,k)=>{const q=A(c.p,A(sc(F,p[0]),A(sc(U,p[1]),sc(Rt,p[2]))));const pen=hgt(q[0],q[2])-q[1];if(pen<=0)return;touch=1;
  const n=nrmAt(q[0],q[2]),rp=B(q,c.p),vq=A(c.v,X(c.w,rp)),vn=D(vq,n),Fk=Math.min(M*G*3,Math.max(0,1.6e5*Math.min(pen,.4)-4000*vn)),vtn=B(vq,sc(n,vn)),
   fr=sc(vtn,-Math.min(800,Fk*.6/(Math.hypot(...vtn)+1e-3))),f=A(sc(n,Fk),fr);Fv=A(Fv,f);Tv=A(Tv,X(rp,f));if(k>3&&k<8&&pen>.05)roof=1});
 if(touch)Tv=A(Tv,sc(c.w,-1500));
 c.flip=(roof||c.U[1]<.3)?c.flip+dt:0;
 c.v=A(c.v,sc(Fv,dt/M));
 const Tb=[D(Tv,F)/Ix,D(Tv,U)/Iy,D(Tv,Rt)/Iz];
 c.w=A(c.w,sc(A(sc(F,Tb[0]),A(sc(U,Tb[1]),sc(Rt,Tb[2]))),dt));
 c.p=A(c.p,sc(c.v,dt));
 c.F=Nn(A(F,sc(X(c.w,F),dt)));const u2=A(U,sc(X(c.w,U),dt));c.Rt=Nn(X(c.F,u2));c.U=X(c.Rt,c.F);
 for(const w of WL)w.ang+=w.w*dt;
 const av=(i,j)=>(WL[i].w+WL[j].w)/2;
 if(S.lk[2]){const m=av(0,1);WL[0].w=WL[1].w=m}
 if(S.lk[1]){const m=av(2,3);WL[2].w=WL[3].w=m}
 if(S.lk[0]&&tc4){const r=av(0,1),f=av(2,3),m=(r+f)/2;WL[0].w+=m-r;WL[1].w+=m-r;WL[2].w+=m-f;WL[3].w+=m-f}
 let wb=0;for(let i=0;i<4;i++)if(dv[i])wb+=WL[i].w;const wi2=ratio*wb/nd;
 if(ratio){if(en.lock){const nw=Math.max(0,wi2),Tc=Te-Ie*(nw-en.w)/dt;en.w=nw;if(Math.abs(Tc)>cap||wi2<=0)en.lock=0}
  else if(Math.abs(en.w-wi2)<3&&wi2>0)en.lock=1}
 if(en.on&&en.w*9.549<300){en.on=0;S.q.push('Motor apagou! Aperte E / Ligar')}
 if(c.flip>2.5||c.p[1]<hgt(c.p[0],c.p[2])-30){S.q.push('Capotou! Voltando ao último ponto');respawn()}
}
