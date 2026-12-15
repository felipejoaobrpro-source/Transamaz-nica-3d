'use strict';
const DUM={classList:{toggle(){},add(){},remove(){}},style:{},addEventListener(){},getBoundingClientRect:()=>({left:0,top:0,width:1,height:1}),setPointerCapture(){},offsetHeight:1,textContent:''};
const $=id=>$.c[id]||($.c[id]=document.getElementById(id)||{...DUM,classList:DUM.classList});$.c={};
if(typeof THREE==='undefined'){document.body.innerHTML='<p style="padding:20px">Não foi possível carregar o three.js. Conecte-se à internet na primeira abertura.</p>'}
const rend=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
const hc=$('hud'),hx=hc.getContext('2d'),shc=$('sh'),sx=shc.getContext('2d');
const HOR=0xeabf8c,scene=new THREE.Scene();scene.fog=new THREE.Fog(HOR,60,190);
const cam=new THREE.PerspectiveCamera(62,1,.3,900);
let W_,H_,note={t:'',l:0},camMode=0,au=null;
function rs(){const d=Math.min(devicePixelRatio||1,2);W_=innerWidth;H_=innerHeight;rend.setPixelRatio(d);rend.setSize(W_,H_,false);hc.width=W_*d;hc.height=H_*d;hx.setTransform(d,0,0,d,0,0);cam.aspect=W_/H_;cam.updateProjectionMatrix()}
addEventListener('resize',rs);rs();
const msg=t=>{note.t=t;note.l=3};
try{S.cp=Math.min(Z-1,+localStorage.tz_cp||0)}catch(e){}
// luz e céu
scene.add(new THREE.HemisphereLight(0xcfe2ff,0x5a3a22,.85));const sun=new THREE.DirectionalLight(0xfff0d0,.9);sun.position.set(-.5,.8,.35);scene.add(sun);
const sky=new THREE.Mesh(new THREE.SphereGeometry(700,16,12),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));
{const p=sky.geometry.attributes.position,c=[],a=new THREE.Color(0x2a6a9a),b=new THREE.Color(HOR);for(let i=0;i<p.count;i++){const t=cl(p.getY(i)/700*2.2,0,1);const k=b.clone().lerp(a,t);c.push(k.r,k.g,k.b)}sky.geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}
sky.renderOrder=-1;scene.add(sky);
// terreno (malha que acompanha o carro)
const NX=96,CELL=2,SNAP=CELL*3,tg=new THREE.BufferGeometry(),NV=(NX+1)*(NX+1),pos=new Float32Array(NV*3),col=new Float32Array(NV*3);
{const idx=[];for(let j=0;j<NX;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx.push(a,c,b,b,c,d)}tg.setIndex(idx)}
tg.setAttribute('position',new THREE.BufferAttribute(pos,3));tg.setAttribute('color',new THREE.BufferAttribute(col,3));
const terr=new THREE.Mesh(tg,new THREE.MeshLambertMaterial({vertexColors:true}));terr.frustumCulled=false;scene.add(terr);
const hs=n=>{n=Math.sin(n*127.1+311.7)*43758.5;return n-Math.floor(n)};
const cRoad=new THREE.Color(.55,.29,.16),cJung=new THREE.Color(.13,.26,.1),cMud=new THREE.Color(.17,.09,.06),tmp=new THREE.Color();
let gx=1e9,gz=1e9;
function updTerrain(){let k=0;for(let j=0;j<=NX;j++)for(let i=0;i<=NX;i++){const x=gx+(i-NX/2)*CELL,z=gz+(j-NX/2)*CELL,y=hgt(x,z),xc=cl(x,0,N),ad=Math.abs(z-roadZ(xc)),m=mudAt(x,z),v=.9+.2*hs(x*7.1+z*3.3);
  pos[k*3]=x;pos[k*3+1]=y-(m>.05?m*.1:0);pos[k*3+2]=z;
  tmp.copy(cRoad).lerp(cJung,sm((ad-RW+.5)/2.5)).lerp(cMud,Math.min(.92,m*1.1)).multiplyScalar(v);col[k*3]=tmp.r;col[k*3+1]=tmp.g;col[k*3+2]=tmp.b;k++}
 tg.attributes.position.needsUpdate=tg.attributes.color.needsUpdate=true;tg.computeVertexNormals();updTrees()}
// árvores
const NT=520,trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.55,7,5).translate(0,3.5,0),new THREE.MeshLambertMaterial({color:0x4a3320}),NT),
 crown=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(3.6,0).scale(1,1.15,1).translate(0,8.5,0),new THREE.MeshLambertMaterial({color:0x1f5a2a}),NT);
trunk.frustumCulled=crown.frustumCulled=false;scene.add(trunk,crown);
const dm=new THREE.Object3D();
function updTrees(){let n=0;const S8=8,cx=Math.round(gx/S8),cz=Math.round(gz/S8);
 for(let j=-11;j<=11&&n<NT;j++)for(let i=-11;i<=11&&n<NT;i++){const ix=cx+i,iz=cz+j,x=ix*S8+(hs(ix*1.7+iz*9.1)-.5)*6,z=iz*S8+(hs(ix*5.3+iz*2.9)-.5)*6;
  if(Math.abs(z-roadZ(cl(x,0,N)))<RW+5||x<-20||x>N+50||hs(ix*3.1+iz*7.7)<.2)continue;
  const s=.7+hs(ix+iz*13.3)*1.1;dm.position.set(x,hgt(x,z)-.3,z);dm.rotation.y=hs(ix*2.2+iz)*6;dm.scale.set(s,s*(.9+hs(ix)*.5),s);dm.updateMatrix();trunk.setMatrixAt(n,dm.matrix);crown.setMatrixAt(n,dm.matrix);n++}
 trunk.count=crown.count=n;trunk.instanceMatrix.needsUpdate=crown.instanceMatrix.needsUpdate=true}
// placas das cidades
for(let k=0;k<=Z;k++){const x=k*ZL+4,z=roadZ(x)+RW+3,cv=document.createElement('canvas');cv.width=256;cv.height=128;const g=cv.getContext('2d');
 g.fillStyle='#f4c430';g.fillRect(0,0,256,128);g.strokeStyle='#000';g.lineWidth=6;g.strokeRect(3,3,250,122);g.fillStyle='#000';g.textAlign='center';g.font='700 30px sans-serif';g.fillText(T[k],128,60,230);g.font='600 22px sans-serif';g.fillText('BR-230 · km '+(k*ZL/100*10|0),128,100);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));m.position.set(x,hgt(x,z)+3.6,z);m.rotation.y=-Math.PI/2;scene.add(m);
 for(const dz of[-1.6,1.6]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,3.6),new THREE.MeshLambertMaterial({color:0x333333}));p.position.set(x,hgt(x,z+dz)+1.8,z+dz);scene.add(p)}}
// carro (construído conforme o veículo escolhido)
const car3=new THREE.Group();car3.matrixAutoUpdate=false;scene.add(car3);
let wh=[];let sv0=0;try{sv0=+localStorage.tz_car||0}catch(e){}
const LM=c=>new THREE.MeshLambertMaterial({color:c});
function buildCar(i){
 while(car3.children.length)car3.remove(car3.children[0]);
 const box=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),LM(c));m.position.set(x,y,z);car3.add(m)};
 if(i==0){box(4.3,.8,1.85,0xd9631e,0,0,0);box(2.1,.75,1.7,0xd9631e,-.55,.78,0);box(2.12,.38,1.72,0x1d3140,-.55,.86,0);box(.15,.5,1.7,0x222222,2.2,-.15,0);
  box(.06,.18,.3,0xffe28a,2.17,.15,.6);box(.06,.18,.3,0xffe28a,2.17,.15,-.6);box(1.7,.06,1.5,0x222222,-.55,1.2,0);box(.5,.5,.08,0x111111,-1.4,.3,0);
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.3,14).rotateZ(Math.PI/2),LM(0x151515));sp.position.set(-2.4,.15,0);car3.add(sp)}
 else{box(5.3,.8,1.85,0xe8eaec,0,0,0);                       // chassi + capô
  box(2.0,.78,1.78,0xe8eaec,.35,.79,0);box(2.02,.4,1.8,0x1d3140,.35,.88,0); // cabine dupla
  box(2.3,.5,.08,0xe8eaec,-1.45,.62,.9);box(2.3,.5,.08,0xe8eaec,-1.45,.62,-.9);box(.08,.5,1.8,0xe8eaec,-2.62,.62,0); // caçamba
  box(2.2,.05,1.7,0x222222,-1.45,.42,0);box(.1,.55,1.6,0x222222,-.55,.8,0);   // forro e santantônio
  box(.14,.5,1.7,0x2a2a2a,2.7,-.15,0);box(.06,.2,.32,0xffe28a,2.67,.12,.62);box(.06,.2,.32,0xffe28a,2.67,.12,-.62)}
 const v=VEH[i],rg=new THREE.CylinderGeometry(R,R,.34,12).rotateX(Math.PI/2),ri=new THREE.CylinderGeometry(R*.6,R*.6,.36,10).rotateX(Math.PI/2),bg=new THREE.BoxGeometry(R*1.15,.07,.4),
  wm=new THREE.MeshLambertMaterial({color:0x161616,flatShading:true}),rm=LM(i?0xdddddd:0xaaaaaa);
 wh=WL.map(()=>{const sg=new THREE.Group(),m=new THREE.Group();m.add(new THREE.Mesh(rg,wm),new THREE.Mesh(ri,rm),new THREE.Mesh(bg,rm));sg.add(m);car3.add(sg);return{sg,m}})}
setVeh(sv0);buildCar(S.veh);
function pickCar(i){setVeh(i);buildCar(i);respawn();ui();try{localStorage.tz_car=i}catch(e){}msg(VEH[i].n)}
const shadow=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.3).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}));scene.add(shadow);
// partículas de lama/poeira
const NP=300,pp=new Float32Array(NP*3).fill(-999),pc=new Float32Array(NP*3),pv=new Float32Array(NP*3),pl=new Float32Array(NP);let pi=0;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.45,vertexColors:true,transparent:true,opacity:.9}));pts.frustumCulled=false;scene.add(pts);
function spawn(wl,d){const k=pi++%NP,F=car.F;pp.set(wl.cp,k*3);const m=wl.mm>.1;pc.set(m?[.2,.11,.06]:[.75,.6,.4],k*3);
 pv[k*3]=car.v[0]-d*F[0]*(1+Math.random()*4)+(Math.random()-.5)*2;pv[k*3+1]=2+Math.random()*4;pv[k*3+2]=car.v[2]-d*F[2]*(1+Math.random()*4)+(Math.random()-.5)*2;pl[k]=.9}
function parts(dt){WL.forEach(w=>{if(w.on&&Math.abs(w.sv)>2.5&&Math.random()<.7)spawn(w,Math.sign(w.sv))});
 for(let k=0;k<NP;k++){if(pl[k]<=0){pp[k*3+1]=-999;continue}pl[k]-=dt;pv[k*3+1]-=9*dt;pp[k*3]+=pv[k*3]*dt;pp[k*3+1]+=pv[k*3+1]*dt;pp[k*3+2]+=pv[k*3+2]*dt}
 pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true}
// ---------- Câmbio H ----------
const CX=.6,RY=.62;let kx=0,ky=0,drag=0;
const GP={1:[-CX,-RY],2:[-CX,RY],3:[0,-RY],4:[0,RY],5:[CX,-RY],'-1':[CX,RY],0:[0,0]};
const canShift=()=>S.auto||S.clp>.5;
function setGear(g){if(g!==S.gear){S.gear=g;en.lock=0;S.shT=.35}}
function setKnob(g){kx=GP[g][0];ky=GP[g][1]}
const gearAt=(x,y)=>{const t=y<0;return x<-CX/2?(t?1:2):x>CX/2?(t?5:-1):(t?3:4)};
function shMove(px,py){const col=Math.abs(px)<CX/2?0:Math.sign(px)*CX;let nx,ny;
 if(Math.abs(ky)>.2){nx=kx;ny=cl(py,-RY,RY)}
 else{nx=cl(px,-CX,CX);ny=cl(py,-.2,.2);if(Math.abs(py)>.2&&Math.abs(px-col)<.28){nx=col;ny=cl(py,-RY,RY)}}
 if(!canShift()&&Math.abs(ny)>.5){ny=Math.sign(ny)*.5;msg('Pise na embreagem para trocar (Shift / botão)')}
 kx=nx;ky=ny;setGear(Math.abs(ny)>=RY*.92?gearAt(nx,ny):0)}
const shPos=e=>{const r=shc.getBoundingClientRect();return[((e.clientX-r.left)/r.width*2-1)*1.1,((e.clientY-r.top)/r.height*2-1)*1.1]};
shc.onpointerdown=e=>{aud();drag=1;shc.setPointerCapture(e.pointerId);shMove(...shPos(e))};
shc.onpointermove=e=>{if(drag)shMove(...shPos(e))};shc.onpointerup=shc.onpointercancel=()=>drag=0;
function kbGear(g){if(g&&!canShift()){msg('Pise na embreagem para trocar (Shift)');return}setGear(g);setKnob(g)}
function drawSh(){const w=300;sx.clearRect(0,0,w,w);sx.fillStyle='#000b';sx.beginPath();sx.roundRect(0,0,w,w,26);sx.fill();
 const P=(x,y)=>[150+x*135,150+y*135];sx.strokeStyle='#777';sx.lineWidth=16;sx.lineCap='round';sx.beginPath();
 for(const c of[-CX,0,CX]){sx.moveTo(...P(c,-RY));sx.lineTo(...P(c,RY))}sx.moveTo(...P(-CX,0));sx.lineTo(...P(CX,0));sx.stroke();
 sx.fillStyle='#fff9';sx.font='700 26px system-ui';sx.textAlign='center';
 [['1',-CX,-RY-.2],['2',-CX,RY+.28],['3',0,-RY-.2],['4',0,RY+.28],['5',CX,-RY-.2],['R',CX,RY+.28]].forEach(a=>sx.fillText(a[0],...P(a[1],a[2])));
 const[a,b]=P(kx,ky);sx.fillStyle=!canShift()&&Math.abs(ky)>.2&&Math.abs(ky)<.6?'#d33':'#e8a317';sx.beginPath();sx.arc(a,b,36,0,7);sx.fill();
 sx.fillStyle='#000';sx.font='700 34px system-ui';sx.fillText(S.gear==0?'N':S.gear<0?'R':S.gear,a,b+12)}
// ---------- Controles ----------
const KEY={},pad={g:0,b:0,c:0,l:0,r:0};
function pedal(id,k,mod){const el=$(id);const set=e=>{pad[k]=mod?1-.85*cl((e.clientY-el.getBoundingClientRect().top)/el.offsetHeight,0,1):1;el.classList.add('d')};
 el.onpointerdown=e=>{aud();el.setPointerCapture(e.pointerId);set(e)};el.onpointermove=e=>{if(pad[k]&&mod)set(e)};
 el.onpointerup=el.onpointercancel=()=>{pad[k]=0;el.classList.remove('d')}}
pedal('pg','g',1);pedal('pb','b');pedal('pc','c');pedal('sl','l');pedal('sr','r');
function cycleTC(){const n=(S.tc+1)%3;if((n==2||S.tc==2)&&S.gear!=0){msg('Coloque em neutro (N) para mexer na reduzida');return}S.tc=n;if(!n)S.lk[0]=0;ui()}
function lock(i){if(i==1&&!VEH[S.veh].lf){msg(VEH[S.veh].n+' não tem trava dianteira');return}if(i==0&&!S.tc){msg('Trava do centro só em 4H/4L');return}S.lk[i]^=1;ui()}
function start(){en.on=1;en.lock=0;en.w=Math.max(en.w,100);aud()}
function ui(){$('b4').textContent=['2H','4H','4L'][S.tc];$('b4').classList.toggle('on',S.tc>0);
 $('bc').classList.toggle('on',!!S.lk[0]);$('bf').classList.toggle('on',!!S.lk[1]);$('bf').style.opacity=VEH[S.veh].lf?1:.4;$('bm').textContent=VEH[S.veh].n;$('br').classList.toggle('on',!!S.lk[2]);$('ba').classList.toggle('on',!!S.auto);$('be').classList.toggle('on',!en.on)}
$('b4').onclick=cycleTC;$('bc').onclick=()=>lock(0);$('bf').onclick=()=>lock(1);$('br').onclick=()=>lock(2);
$('ba').onclick=()=>{S.auto^=1;ui()};$('be').onclick=start;$('bv').onclick=()=>{camMode^=1};$('bm').onclick=()=>pickCar((S.veh+1)%VEH.length);$('bs').onclick=()=>{muted^=1;$('bs').classList.toggle('on',!muted);$('bs').textContent=muted?'Som: off':'Som: on';aud()};$('bx').onclick=()=>{respawn();ui()};
addEventListener('keydown',e=>{if(e.repeat)return;KEY[e.code]=1;aud();const c=e.code;
 if(/^Digit[1-5]$/.test(c))kbGear(+c[5]);else if(c=='KeyR')kbGear(-1);else if(c=='KeyN'||c=='Digit0')kbGear(0);
 else if(c=='KeyT')cycleTC();else if(c=='KeyC')lock(0);else if(c=='KeyF')lock(1);else if(c=='KeyV')lock(2);else if(c=='KeyK')camMode^=1;else if(c=='KeyB')pickCar((S.veh+1)%VEH.length);
 else if(c=='KeyQ'){S.auto^=1;ui()}else if(c=='KeyE')start();else if(c=='KeyX'){respawn();ui()}
 if(c.startsWith('Arrow')||c=='Space')e.preventDefault()});
addEventListener('keyup',e=>KEY[e.code]=0);document.addEventListener('contextmenu',e=>e.preventDefault());
// ---------- Som do motor (síntese: pulsos de combustão + estrondo + turbo + terra) ----------
let muted=0;
function aud(){if(au){if(au.A.state!=='running')au.A.resume();return}
 try{const A_=new(window.AudioContext||webkitAudioContext)(),mk=(t,f)=>{const o=A_.createOscillator();if(t)o.type=t;if(f)o.frequency.value=f;return o},gn=v=>{const g=A_.createGain();g.gain.value=v;return g};
  const out=gn(.6),cmp=A_.createDynamicsCompressor();out.connect(cmp);cmp.connect(A_.destination);
  const sh=A_.createWaveShaper(),cv=new Float32Array(512);for(let i=0;i<512;i++){const x=i/256-1;cv[i]=Math.tanh(x*3)}sh.curve=cv;sh.oversample='2x';
  const lp=A_.createBiquadFilter();lp.type='lowpass';lp.Q.value=1.4;const vol=gn(0),lump=gn(1);sh.connect(lp);lp.connect(lump);lump.connect(vol);vol.connect(out);
  const re=new Float32Array(24),im=new Float32Array(24);for(let n=1;n<24;n++)im[n]=Math.pow(1/n,.7)*(n%2?1:.85);const wave=A_.createPeriodicWave(re,im);
  const o1=mk(),o2=mk(),sub=mk('triangle');o1.setPeriodicWave(wave);o2.setPeriodicWave(wave);
  [[o1,.5],[o2,.4],[sub,.7]].forEach(([o,v])=>{const g=gn(v);o.connect(g);g.connect(sh);o.start()});
  const nb=A_.createBuffer(1,A_.sampleRate*2,A_.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const nz=(type,f,q)=>{const s_=A_.createBufferSource();s_.buffer=nb;s_.loop=true;const b=A_.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=gn(0);s_.connect(b);b.connect(g);s_.start();return{b,g}};
  const kn=nz('bandpass',800,.9);kn.g.connect(lp);          // "batida" do diesel
  const dr=nz('bandpass',500,.6);dr.g.connect(out);          // terra/lama e pedra
  const lfo=mk('sine',15),lg=gn(0);lfo.connect(lg);lg.connect(lump.gain);lfo.start();   // marcha lenta "irregular"
  const tb=mk('sine',3000),tg=gn(0);tb.connect(tg);tg.connect(out);tb.start();          // turbina
  au={A:A_,o1,o2,sub,lp,vol,lfo,lg,kn,dr,tb,tg,out}}catch(e){}}
function audUpd(){if(!au)return;const A_=au.A,t=A_.currentTime,rpm=Math.max(0,S.rpm),on=en.on&&!muted,ld=S.gas,cy=VEH[S.veh].cyl,f=Math.max(6,rpm/60*cy),set=(p,v,k)=>p.setTargetAtTime(v,t,k||.05);
 set(au.o1.frequency,f);set(au.o2.frequency,f*1.006);set(au.sub.frequency,f/2);
 set(au.lp.frequency,260+ld*1100+rpm*.3);
 set(au.vol.gain,on?.32+.4*ld+rpm/12000:0,.08);
 set(au.lfo.frequency,Math.max(3,rpm/60));set(au.lg.gain,on?.3*(1-cl((rpm-800)/2200,0,1)):0);
 set(au.kn.g.gain,on?.04+.14*ld*(1-cl(rpm/6000,0,1)):0);set(au.kn.b.frequency,600+rpm*.35);
 set(au.tb.frequency,2500+ld*rpm*.9);set(au.tg.gain,on?.012*ld*cl((rpm-1400)/2000,0,1):0);
 let sp=0;WL.forEach(w=>{if(w.on)sp=Math.max(sp,Math.abs(w.sv))});const mud=Math.max(...WL.map(w=>w.mm));
 set(au.dr.g.gain,muted?0:cl(sp/9,0,1)*(.1+.1*mud),.08);set(au.dr.b.frequency,mud>.1?350:900)}
// ---------- HUD ----------
const rr=(x,y,w,h,r)=>{hx.beginPath();hx.roundRect(x,y,w,h,r);hx.fill()};
function hud(){const c=car,sp=D(c.v,c.F)*3.6,rpm=en.w*9.549;hx.clearRect(0,0,W_,H_);hx.textAlign='left';
 hx.fillStyle='#000a';rr(10,10,188,132,12);hx.fillStyle='#fff';hx.font='700 30px system-ui';hx.fillText(Math.abs(sp).toFixed(0),20,46);hx.font='600 12px system-ui';hx.fillText('km/h',66+(Math.abs(sp)>=10?14:0),46);
 hx.fillStyle='#444';rr(20,56,112,8,4);hx.fillStyle=rpm>4000?'#d33':'#e8a317';rr(20,56,112*cl(rpm/4500,0,1),8,4);
 hx.fillStyle='#fff';hx.font='600 12px system-ui';hx.fillText(rpm.toFixed(0)+' rpm'+(en.on?'':' (desligado)'),20,82);
 hx.fillText('Marcha '+(S.gear==0?'N':S.gear<0?'R':S.gear)+' · '+['2H','4H','4L'][S.tc],20,102);
 hx.fillText(VEH[S.veh].n,110,46);hx.fillText('Pitch '+(Math.asin(c.F[1])*57.3).toFixed(0)+'° · Roll '+(Math.asin(c.Rt[1])*57.3).toFixed(0)+'°',20,122);
 const wp=[[150,106],[182,106],[150,34],[182,34]];
 hx.lineWidth=2;hx.strokeStyle='#bbb';hx.beginPath();hx.moveTo(166,34);hx.lineTo(166,106);hx.stroke();
 hx.lineWidth=S.lk[0]&&S.tc?7:2;hx.strokeStyle=S.lk[0]&&S.tc?'#e8a317':'#666';hx.beginPath();hx.moveTo(166,40);hx.lineTo(166,100);hx.stroke();
 [[34,1],[106,2]].forEach(([y,k])=>{hx.lineWidth=S.lk[k]?7:2;hx.strokeStyle=S.lk[k]?'#e8a317':'#666';hx.beginPath();hx.moveTo(150,y);hx.lineTo(182,y);hx.stroke()});
 WL.forEach((w,i)=>{const s=Math.abs(w.sv);hx.fillStyle=!w.on?'#58f':s<1.5?'#3c3':s<4?'#fa0':'#e33';hx.beginPath();hx.arc(wp[i][0],wp[i][1],9,0,7);hx.fill()});
 const bw=Math.min(300,W_*.33),bx=W_/2-bw/2;hx.fillStyle='#000a';rr(bx-6,8,bw+12,40,10);hx.fillStyle='#555';hx.fillRect(bx,18,bw,4);
 for(let i=0;i<=Z;i++){hx.fillStyle=i<=S.cp?'#e8a317':'#999';hx.fillRect(bx+bw*i/Z-1,14,2,12)}
 hx.fillStyle='#fff';hx.beginPath();hx.arc(bx+bw*cl(c.p[0]/N,0,1),20,5,0,7);hx.fill();hx.textAlign='center';hx.font='600 11px system-ui';
 hx.fillText(T[Math.min(Z-1,S.cp)]+' → '+T[Math.min(Z,S.cp+1)]+' · '+Math.max(0,(S.cp+1)*ZL-c.p[0]|0)+' m',W_/2,42);
 if(note.l>0){hx.globalAlpha=Math.min(1,note.l);hx.font='700 18px system-ui';hx.fillStyle='#000a';const w=hx.measureText(note.t).width+28;rr(W_/2-w/2,64,w,34,10);hx.fillStyle='#fff';hx.fillText(note.t,W_/2,87);hx.globalAlpha=1}}
// ---------- Loop ----------
let last=0,acc=0,camP=new THREE.Vector3(),camOK=0;const v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.033,(t-last)/1000||0);last=t;const c=car;
 const tg_=(KEY.ArrowUp||KEY.KeyW)?1:pad.g,tb=(KEY.ArrowDown||KEY.KeyS||pad.b)?1:0,tcl=(KEY.ShiftLeft||KEY.ShiftRight||KEY.Space||KEY.KeyZ||pad.c)?1:0;
 const st=((KEY.ArrowRight||KEY.KeyD||pad.r)?1:0)-((KEY.ArrowLeft||KEY.KeyA||pad.l)?1:0),spd=Math.abs(D(c.v,c.F));
 S.gas+=(tg_-S.gas)*Math.min(1,dt*(tg_>S.gas?6:10));S.brk+=(tb-S.brk)*Math.min(1,dt*12);S.clp+=(tcl-S.clp)*Math.min(1,dt*(tcl?14:4));
 c.steer+=(st*VEH[S.veh].STEER/(1+spd/7)-c.steer)*Math.min(1,dt*6);
 acc+=dt;while(acc>=1/240){step(1/240);acc-=1/240}
 while(S.q.length){const q=S.q.shift();if(q=='knob0')setKnob(0);else{msg(q);ui()}}
 const nc=Math.min(Z,Math.floor(c.p[0]/ZL));if(nc>S.cp){S.cp=nc;try{localStorage.tz_cp=Math.min(Z-1,nc)}catch(e){}msg(nc>=Z?'Lábrea! Você completou a Transamazônica!':'Chegou em '+T[nc]+' — checkpoint salvo');if(nc>=Z)S.cp=Z-1}
 note.l-=dt;
 if(Math.abs(c.p[0]-gx)>=SNAP||Math.abs(c.p[2]-gz)>=SNAP){gx=Math.round(c.p[0]/SNAP)*SNAP;gz=Math.round(c.p[2]/SNAP)*SNAP;updTerrain()}
 // modelo
 v1.set(...c.F);v2.set(...c.U);v3.set(...c.Rt);car3.matrix.makeBasis(v1,v2,v3).setPosition(c.p[0],c.p[1],c.p[2]);car3.matrixWorldNeedsUpdate=true;
 WL.forEach((w,i)=>{const o=wh[i];o.sg.position.set(w.lp[0],w.lp[1]-(Lr-w.comp),w.lp[2]);o.sg.rotation.y=i>1?-c.steer:0;o.m.rotation.z=-w.ang;if(w.lp[2]<0)o.sg.scale.z=1});
 const gy=hgt(c.p[0],c.p[2]),n=nrmAt(c.p[0],c.p[2]);shadow.position.set(c.p[0],gy+.06,c.p[2]);shadow.quaternion.setFromUnitVectors(up,new THREE.Vector3(...n));shadow.rotateY(Math.atan2(-c.F[2],c.F[0]));
 // câmera
 const fl=Math.hypot(c.F[0],c.F[2])||1,fx=c.F[0]/fl,fz=c.F[2]/fl;
 if(camMode==0){const tx=c.p[0]-fx*7.5,tz=c.p[2]-fz*7.5,ty=Math.max(c.p[1]+3,hgt(tx,tz)+1.5);
  if(!camOK){camP.set(tx,ty,tz);camOK=1}camP.lerp(v1.set(tx,ty,tz),1-Math.exp(-dt*4));cam.position.copy(camP);cam.up.set(0,1,0);cam.fov=62;cam.lookAt(c.p[0]+fx*5,c.p[1]+1.1,c.p[2]+fz*5)}
 else{const e=A(c.p,A(sc(c.F,.2),A(sc(c.U,.75),sc(c.Rt,-.35))));cam.position.set(...e);cam.up.set(...c.U);cam.fov=72;cam.lookAt(e[0]+c.F[0]*10,e[1]+c.F[1]*10,e[2]+c.F[2]*10)}
 cam.updateProjectionMatrix();sky.position.copy(cam.position);
 parts(dt);rend.render(scene,cam);hud();drawSh();
 audUpd();
 $('be').classList.toggle('on',!en.on);$('ba').classList.toggle('on',!!S.auto)}
respawn();ui();requestAnimationFrame(frame);
if('serviceWorker'in navigator)addEventListener('load',()=>(()=>{const had=navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!window._rl){window._rl=1;location.reload()}});return navigator.serviceWorker.register('sw.js',{updateViaCache:'none'})})().catch(()=>{}));
