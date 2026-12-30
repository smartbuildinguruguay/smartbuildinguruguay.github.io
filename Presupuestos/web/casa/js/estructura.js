// Acero estructural de la casa: marcos de caño, vigas de cumbrera y de borde, postes y tirantes de perfil C.
// Predimensionado para ver y cotizar. Las secciones las calcula y firma el ingeniero.
import {alto,aguas,HA,PRET} from './plano.js';
import {portico} from './calculo.js';
export const CARGA={peso:.4,uso:1,viento:1.18,cv:1.2,adm:140,E:210000}; // kN/m2; viento qc = v2/16,3 con 43,9 m/s; tensiones en MPa
const tub=(b,h,t)=>{const A=(b*h-(b-2*t)*(h-2*t)),I=(b*h**3-(b-2*t)*(h-2*t)**3)/12,J=(h*b**3-(h-2*t)*(b-2*t)**3)/12;return{n:`Caño ${b}x${h}x${String(t).replace('.',',')}`,b,h,A,I,W:I/h*2,r:Math.sqrt(Math.min(I,J)/A),kg:A*.00785}};
const pnc=(h,b,I,W,kg)=>({n:`2 PNC ${h/10}`,b:2*b,h,A:2*kg/.00785,I:2*I*1e4,W:2*W*1e3,r:h*.2,kg:2*kg});
const pni=(h,b,I,W,iy,kg)=>({n:`PNI ${h/10}`,b,h,A:kg/.00785,I:I*1e4,W:W*1e3,r:h*.4,ry:iy*10,kg});
const pgc=(h,b,t)=>{const d=17,A=t*(h+2*b+2*d),I=t*h**3/12+2*b*t*(h/2)**2+2*(d*t*(h/2-d/2)**2);return{n:`PGC ${h}x${String(t).replace('.',',')}`,b,h,A,I,W:I/h*2,r:h*.38,kg:A*.00785}};
// ordenados por peso: se toma el primero que cumple resistencia y flecha
export const VIGAS=[tub(50,100,3.2),tub(100,100,3.2),tub(100,150,3.2),tub(100,150,4.75),tub(100,200,4.75),tub(100,200,6.35),tub(150,200,6.35),pni(140,66,573,81.9,1.4,14.3),pni(160,74,935,117,1.55,17.9),pni(180,82,1450,161,1.71,21.9),pni(200,90,2140,214,1.87,26.2),pni(220,98,3060,278,2.02,31.1),pnc(200,75,1910,191,25.3),pnc(220,80,2690,245,29.4)].sort((a,b)=>a.kg-b.kg);
// postes de galería: gruesos, a la vista. Los que van adentro del muro no pasan de 10 cm de espesor mientras se pueda
export const POSG=[tub(150,150,4.75),tub(150,150,6.35),tub(200,200,6.35),tub(200,200,9.5)],POSM=[tub(100,100,3.2),tub(100,100,4.75),tub(100,150,4.75),tub(100,200,4.75),tub(100,200,6.35),tub(150,200,6.35),tub(200,200,6.35),tub(200,200,9.5)],
 // vigas que quedan escondidas en el espesor del techo: hasta 16 cm de alto; si la luz pide más, sigue la lista
 VIGO=[tub(100,150,3.2),tub(100,150,4.75),tub(150,150,4.75),tub(150,150,6.35),pni(140,66,573,81.9,1.4,14.3),pni(160,74,935,117,1.55,17.9),pnc(160,65,925,116,18.8)].sort((a,b)=>a.kg-b.kg),VIGX=[...VIGO,tub(100,200,4.75),tub(100,200,6.35),pni(180,82,1450,161,1.71,21.9),pni(200,90,2140,214,1.87,26.2),pnc(200,75,1910,191,25.3),pni(240,106,4250,354,2.2,36.2)];
export const TIRANTES=[pgc(100,40,.9),pgc(150,40,.9),pgc(150,40,1.25),pgc(200,40,1.25),pgc(200,40,1.6),pgc(200,50,2)];
const Q=Math.max(CARGA.peso+CARGA.uso,CARGA.viento*CARGA.cv-.9*CARGA.peso);
const elige=(L,M,w,l,lim=300,hmin=0)=>{let r;for(const s of L){const I=w?5*w*(l*1000)**4/(384*CARGA.E*(l*1000/lim)):0,u=Math.max(M*1e6/s.W/CARGA.adm,I/s.I);r={s,u};if(u<=1&&s.h>=hmin)break}return r}; // w en kN/m (= N/mm), l en m
const viga=(w,l,L=VIGAS,h=0)=>elige(L,w*l*l/8,w,l,300,h);
const poste=(N,h,M=0,L)=>{let r;for(const s of (L||VIGAS.filter(s=>s.b>=100&&!/PN/.test(s.n)))){const la=h*1000/s.r,pc=Math.min(CARGA.adm,Math.PI**2*CARGA.E/la/la/2),u=N*1000/s.A/pc+M*1e6/s.W/CARGA.adm;r={s,u,N};if(u<=1)break}return r};
// dónde hay muro y dónde abertura a lo largo de cada nave
function ejes(p,n){const X=n.eje==='x',hw=n.hw;
  let v0=n.v0,v1=n.v1;for(const[a,b]of n.mar){v0=Math.min(v0,a);v1=Math.max(v1,b)}
  // aberturas en los muros largos y en los muros que cruzan
  const lar=[[],[]],cru=[];for(const w of p.M){if(w.band)continue;const [a,b]=X?[w.z1-n.c,w.z2-n.c]:[w.x1-n.c,w.x2-n.c],[d,e]=X?[w.x1,w.x2]:[w.z1,w.z2];
   if(Math.abs(a-b)<.05){const k=Math.abs(a-hw)<.25?1:Math.abs(a+hw)<.25?0:-1;if(k>=0)for(const o of w.ops)lar[k].push(d<e?[d+o.s,d+o.s+o.w]:[d-o.s-o.w,d-o.s])}
   else if(Math.abs(d-e)<.05&&Math.min(a,b)<-hw+.4&&Math.max(a,b)>hw-.4&&d>n.v0-.3&&d<n.v1+.3)cru.push({v:d,ab:!!w.fronton||w.ops.some(o=>{const s=a<b?-a:a;return o.s<s+.1&&o.s+o.w>s-.1})})}
  return{v0,v1,lar,cru,lib:(v,g=.055)=>!lar.some(l=>l.some(([a,b])=>v>a-g&&v<b+g)),abto:v=>n.abi.some(([a,b])=>v>a+.05&&v<b-.05)}}
// en cuántos tramos parten los postes a una viga de punta
const tramos=(p,a,b,x,d,l)=>1+p.co.filter(([u,w])=>{const t=((u-a)*(x-a)+(w-b)*(d-b))/l/l;return t>.2&&t<.8&&Math.abs((x-a)*(w-b)-(d-b)*(u-a))/l<.2}).length;
export function acero(p,c){
 const B=[],pon=(nom,r,a,b,luz,x={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(l>.05)B.push({nom,sec:r.s.n,b:r.s.b/1000,h:r.s.h/1000,a,z:b,l,luz:luz||l,uso:r.u,kg:l*r.s.kg,...(r.N?{Nk:r.N,Tk:r.T??r.N*.75}:{}),...x})};p.CAL=[];
 for(const n of p.N){const H=alto(n),hw=n.hw,X=n.eje==='x',dos=n.tipo==='dosaguas',cu=n.tipo==='cuatro',P=(u,y,v)=>X?[v,y,n.c+u]:[n.c+u,y,v],T=.14; // T: eje de las vigas, dentro del espesor del techo
  const{v0,v1,lar,cru,lib,abto}=ejes(p,n);
  // tramos con el techo a la vista: ahí no puede haber cerchas
  let Z=[...n.est.map(q=>[...q]),...n.abi.map(q=>[q[0],q[1]]),...n.mar.map(q=>[q[0],q[1]])].sort((a,b)=>a[0]-b[0]);{const o=[];for(const q of Z){const u=o[o.length-1];if(u&&q[0]<u[1]+.3)u[1]=Math.max(u[1],q[1]);else o.push(q)}Z=o}
  if(cu)Z=[[v0,v1]];n.vis=Z;
  for(const[a,b]of Z){
   const linea=[],pl=(v,t)=>{if(!linea.some(q=>Math.abs(q.v-v)<.35))linea.push({v,t})};
   if(cu){const m=Math.min(hw,(n.v1-n.v0)/2);for(const v of[n.v0+m,n.v1-m])linea.some(q=>Math.abs(q.v-v)<.35)||linea.push({v,t:'marco',ap:1})}
   for(const q of cru)if(q.v>a-.3&&q.v<b+.3)pl(Math.min(b-.08,Math.max(a+.08,q.v)),q.ab?'marco':'poste');
   for(const[v]of[[a+.08],[b-.08]]){const punta=Math.abs(v-n.v0)<.2||Math.abs(v-n.v1)<.2||Math.abs(v-v0)<.2||Math.abs(v-v1)<.2;pl(v,punta?'marco':'cercha')}
   linea.sort((x,y)=>x.v-y.v);
   // marcos intermedios: la cumbrera no pasa de 4,6 m y los postes caen donde hay muro
   for(let i=0;i+1<linea.length;i++){const s=linea[i],e=linea[i+1],L=e.v-s.v;if(L<=4.65||n.abi.some(([x,y])=>s.v>x-.3&&e.v<y+.3))continue;let me=null;for(const g of[.2,.055])for(let v=s.v+1;v<e.v-.9&&(g>.1||!me);v+=.02)if(lib(v,g)&&!abto(v)){const m=Math.max(v-s.v,e.v-v);if(!me||m<me.m-1e-6)me={m,v}}if(me&&me.m<L-.9){linea.splice(i+1,0,{v:me.v,t:'marco'});i--}}
   const yc=v=>cu?n.h+Math.min(hw,v-n.v0,n.v1-v)*n.pend:H(0);
   const tr=i=>((linea[i+1]?linea[i+1].v:linea[i].v)-(linea[i-1]?linea[i-1].v:linea[i].v))/2;
   if(!(n.tipo==='plano'||n.tipo==='inclinado')||2*hw>6.2){ // viga cumbrera (o central)
    const r0=cu?Math.max(a,n.v0+Math.min(hw,(n.v1-n.v0)/2)):a,r1=cu?Math.min(b,n.v1-Math.min(hw,(n.v1-n.v0)/2)):b,cor=[r0,...linea.map(q=>q.v).filter(v=>v>r0+.15&&v<r1-.15),r1];
    for(let i=0;i+1<cor.length;i++){const l=cor[i+1]-cor[i];if(l>.1)pon(dos||cu?'Viga cumbrera':'Viga central',viga(Q*hw,l,VIGAS,150),P(0,H(0)+T,cor[i]),P(0,H(0)+T,cor[i+1]),l)}}
   linea.forEach((q,i)=>{const R=Q*hw*Math.max(.5,tr(i)),cen=!(n.tipo==='plano'||n.tipo==='inclinado')||2*hw>6.2,ue=hw-.1,y0=n.h,tapa=cu&&!q.ap&&Math.min(q.v-n.v0,n.v1-q.v)<hw*.5;
    if(q.t==='poste'&&cen&&!tapa){const r=poste(R,yc(q.v));pon('Poste de cumbrera',r,P(0,0,q.v),P(0,yc(q.v)+T-.1,q.v))}
    else if(q.t==='marco'){ // marco soldado: postes y vigas inclinadas de la misma sección, sin tensor a la vista
     const ab=n.abi.some(([x,y])=>Math.abs(q.v-x)<.15||Math.abs(q.v-y)<.15)&&(Math.abs(q.v-n.v0)<.2||Math.abs(q.v-n.v1)<.2),vi=ab&&!n.mar.length?{va:1,gal:1}:{},d_=cu?Math.min(hw,q.v-n.v0,n.v1-q.v):0,pun=Math.min(q.v-v0,v1-q.v)<.2,OP_={a:ue,h1:H(-ue)+T,h2:H(ue)+T,f:dos?H(0)-H(ue):cu?Math.max(0,d_)*n.pend:0,tr:Math.max(.9,tr(i)+(pun?Math.min(n.al,.55):0)),cen:cen&&!tapa,bor:ab?hw/2+(cu||dos?.6:.3):0,abierto:ab,apo:(n.apo||[]).find(e=>Math.abs(e[0]-q.v)<.25)?.[1]||1,PO:vi.gal?POSG:POSM,VI:VIGO},W0=portico(OP_),W=W0.ok?W0:portico({...OP_,VI:VIGX}),r={s:W.po,u:W.uP,N:W.N,T:W.T},rv={s:W.vi,u:W.uV},pon0=pon;p.CAL.push({v:q.v,luz:2*ue/OP_.apo,gal:!!vi.gal,abierto:ab,...W});{const pon=(...a)=>pon0(...a.slice(0,4),a[4]||0,{...a[5],...vi});const mG=W.po.b/2000+.015,uG=vi.gal?hw-mG:ue,vG=vi.gal?(q.v-v0<v1-q.v?Math.max(q.v,v0+mG):Math.min(q.v,v1-mG)):q.v;
     for(const k of[-1,1])if(!q.ap||!lar[k<0?0:1].some(([a,b])=>q.v>a-.06&&q.v<b+.06))pon('Poste del marco',r,P(k*uG,ab?-.04:0,vG),P(k*uG,H(k*uG)+T-.05,vG),0,vi);
     if(dos)for(const k of[-1,1])pon('Viga del marco',rv,P(k*uG,H(k*uG)+T,vG),P(0,H(0)+T,vG));
     else if(cu){const d=Math.min(hw,q.v-n.v0,n.v1-vG),u=Math.max(0,hw-d);for(const k of[-1,1])pon('Viga del marco',rv,P(k*uG,H(k*uG)+T,vG),P(k*Math.min(u,ue),n.h+Math.max(0,d)*n.pend+T,vG));if(u>.1)pon('Viga del marco',rv,P(-Math.min(u,ue),n.h+Math.max(0,d)*n.pend+T,vG),P(Math.min(u,ue),n.h+Math.max(0,d)*n.pend+T,vG))}
     else pon('Viga del marco',rv,P(-uG,H(-uG)+T,vG),P(uG,H(uG)+T,vG))}}});
   // vigas de borde donde no hay muro que reciba los tirantes
   for(const[x,y,cb]of n.abi)if(y>a&&x<b)for(const k of cb?[1]:[-1,1]){const nt=cb&&n.abi.find(e=>e[0]===x)[3]||1,lt=(y-x)/nt,e=viga(Q*(hw/2+1),lt,VIGX),yb=H(k*hw)+T;for(let i=0;i<nt;i++)pon('Viga de borde',e,P(k*(hw-.1),yb,x+lt*i),P(k*(hw-.1),yb,x+lt*(i+1)),lt,{gal:1})}
   if(cu){const m=Math.min(hw,(n.v1-n.v0)/2),L2=n.v1-n.v0,s=hw-m,l=Math.hypot(m,m,m*n.pend),r=viga(Q*m/2,l*.62,VIGAS,150);for(const k of[-1,1])for(const e of[0,1])pon('Limatesa',r,P(k*hw*.985,n.h+T,e?n.v1-.08:n.v0+.08),P(k*s,n.h+m*n.pend+T,e?n.v1-m:n.v0+m),l);if(L2<2*hw)pon('Viga cumbrera',viga(Q*m,2*s,VIGAS,150),P(-s,n.h+m*n.pend+T,n.v0+m),P(s,n.h+m*n.pend+T,n.v0+m))}
   // tirantes de perfil C cada 60 cm, colgados de las vigas, sin nada que cruce el ambiente
   const al=n.al<.1&&n.tipo!=='plano'?-.03:Math.min(n.al,.55),lt=dos||cu?hw:2*hw>6.2?hw:2*hw,rt=elige(TIRANTES,Q*.6*lt*lt/8,Q*.6,lt,250),X0=linea.map(q=>q.v);
   if(cu)for(const pa of aguas(n,al)){const D=pa.v?1:0;let a0=1e9,b0=-1e9;for(const q of pa.p){a0=Math.min(a0,q[1-D]);b0=Math.max(b0,q[1-D])}for(let q=a0+.12;q<b0-.05;q+=.6){if(!pa.v&&X0.some(v=>Math.abs(v-q)<.13))continue;const s=corte(pa.p,1-D,q);if(!s)continue;const A=pa.v?[q,s[0]]:[s[0],q],Z_=pa.v?[q,s[1]]:[s[1],q];if(Math.abs(s[1]-s[0])>.25)pon('Tirante',rt,P(A[0],pa.h(...A)+T,A[1]),P(Z_[0],pa.h(...Z_)+T,Z_[1]),0,{t:1})}}
   else{const N=Math.max(1,Math.round((b-a)/.6));for(let i=0;i<=N;i++){const v=a+.05+(b-a-.1)*i/N;if(X0.some(q=>Math.abs(q-v)<.12)&&!(n.tipo==='plano'))continue;const y=u=>n.h+(dos?(hw-Math.abs(u))*n.pend:n.tipo==='plano'?0:(u*n.sg+hw)*n.pend)+T;
    if(dos)for(const k of[-1,1])pon('Tirante',rt,P(k*(hw+al),y(hw+al),v),P(0,y(0),v),lt,{t:1});else{const e=n.tipo==='plano'?-.1:Math.min(al,.3);pon('Tirante',rt,P(-hw-e,y(-hw-e),v),P(hw+e,y(hw+e),v),lt,{t:1})}}}
  }}
 // galerías bajas: vigas sobre los postes y tirantes de punta
 // en acero las vigas suben al espesor del techo: a la vista quedan solo los postes
 const su=.13;for(const[a,b,x,d,h0,h9]of p.V){const h=h0+su,h2=h9===undefined?h9:h9+su,l=Math.hypot(x-a,d-b);if(h2!==undefined)pon('Viga de punta',viga(Q*.8,l/tramos(p,a,b,x,d,l),VIGX),[a,h,b],[x,h2,d],l/tramos(p,a,b,x,d,l),{va:1,gal:1});else{const k=p.co.filter(([u,w])=>Math.abs((x-a)*(w-b)-(d-b)*(u-a))/l<.3).map(([u,w])=>((u-a)*(x-a)+(w-b)*(d-b))/l/l).filter(t=>t>.03&&t<.97).sort((u,w)=>u-w),t=[0,...k.filter((v,i)=>!i||v-k[i-1]>.05),1];for(let i=0;i+1<t.length;i++)pon('Viga de galería',viga(Q*2,l*(t[i+1]-t[i]),VIGX),[a+(x-a)*t[i],h,b+(d-b)*t[i]],[a+(x-a)*t[i+1],h,b+(d-b)*t[i+1]],0,{va:1,gal:1})}}
 for(const[x,z,h]of p.co)pon('Poste de galería',poste(Q*2*3.2,h,0,POSG),[x,-.04,z],[x,h+su,z],0,{va:1,gal:1});
 return B}
// la galería puede ir en el material de la casa o en el otro: se cambian sus postes, vigas y cerchas completos
function armado(p,c){const wd=c.sis==='wood',mg=(c.gmat||'madera')==='madera';if(mg===wd)return wd?madera(p,c):acero(p,c);const O=(wd?acero:madera)(p,c),B=(wd?madera:acero)(p,c),deW=q=>/galería/.test(q.nom)&&!q.gmar;
 // galería con marco y caños: la cercha de madera no va, los hierros quedan escondidos adentro del marco
 const enM=q=>p.N.some(n=>(n.mar||[]).some(([a,b])=>n.abi.some(([x,y])=>x<b-.1&&y>a+.1&&[q.a,q.z].every(e=>{const v=n.eje==='x'?e[0]:e[2],u=(n.eje==='x'?e[2]:e[0])-n.c;return v>x-.05&&v<y+.05&&Math.abs(u)<n.hw+.3}))));
 return[...B.filter(q=>wd?!deW(q)&&!(q.gmar&&enM(q)):!q.gal||enM(q)),...O.filter(q=>wd?q.gal||/ del marco$/.test(q.nom)&&enM(q):deW(q)&&!enM(q))]}
// el poste de la galería llega siempre hasta la cara de abajo de la viga que recibe
export function llega(B){for(const q of B){if(!/^Poste de galería/.test(q.nom))continue;const i=q.a[1]>q.z[1]?'a':'z',[x,y,z]=q[i];let t=null;for(const v of B){if(!/^(Viga|Cordón|Tirante de cercha).*/.test(v.nom)||v===q||Math.hypot(v.a[0]-v.z[0],v.a[2]-v.z[2])<.3)continue;const dx=v.z[0]-v.a[0],dz=v.z[2]-v.a[2],l=Math.hypot(dx,dz),s=((x-v.a[0])*dx+(z-v.a[2])*dz)/l,d=Math.abs((x-v.a[0])*dz-(z-v.a[2])*dx)/l;if(d>.12||s<-.12||s>l+.12)continue;const g=(v.z[1]-v.a[1])/l,b=v.a[1]+g*Math.max(0,Math.min(l,s))-v.h/2+Math.abs(g)*q.b/2;if(b>y-.02&&b<y+.3)t=t===null?b:Math.max(t,b)}
  if(t!==null){const d=t+.015-y;if(d>.002){q[i][1]+=d;q.l+=d;if(q.luz)q.luz+=d;if(q.m3)q.m3*=q.l/(q.l-d);if(q.kg)q.kg*=q.l/(q.l-d)}}}return B}
export function estructura(p,c){return columnas(p,c,armado(p,c))}
// ninguna viga queda en el aire: cada punta llega a una columna o a otra viga que llega a una. Donde cae sobre un muro se agrega la columna adentro del muro; si abajo hay una abertura, van un dintel y una columna a cada lado
const dist=(e,q)=>{const d=q.z.map((v,i)=>v-q.a[i]),L=d.reduce((s,v)=>s+v*v,0),t=Math.max(0,Math.min(1,d.reduce((s,v,i)=>s+v*(e[i]-q.a[i]),0)/L));return Math.hypot(...e.map((v,i)=>v-q.a[i]-d[i]*t))};
export function enAire(B,tol=.33){const pie=q=>Math.abs(q.a[0]-q.z[0])+Math.abs(q.a[2]-q.z[2])<.05,C=B.filter(q=>!q.t&&pie(q)&&Math.min(q.a[1],q.z[1])<.2),W=B.filter(q=>!q.t&&!pie(q)&&/^(Viga|Limatesa|Dintel|Tijera|Par )/.test(q.nom)),ok=new Set(),par=/marco|Tijera|Par /;
 // apoyada en una columna: justo abajo de la punta, o un poco antes si la viga sigue como alero
 const co=(e,w,o)=>C.some(c=>{const T=Math.max(c.a[1],c.z[1]);if(Math.hypot(c.a[0]-e[0],c.a[2]-e[2])<.22)return e[1]-T<.45&&e[1]-T>-.6;const l=Math.hypot(o[0]-e[0],o[2]-e[2]),u=((c.a[0]-e[0])*(o[0]-e[0])+(c.a[2]-e[2])*(o[2]-e[2]))/l/l;if(u<0||u*l>.7||l<1.4)return false;return Math.hypot(c.a[0]-e[0]-(o[0]-e[0])*u,c.a[2]-e[2]-(o[2]-e[2])*u)<.2&&Math.abs(e[1]+(o[1]-e[1])*u-T)<.5}),ap=(e,w,o)=>co(e,w,o)||[...ok].some(q=>(/^Dintel/.test(q.nom)?dist(e,q)<.62&&dist([e[0],0,e[2]],{a:[q.a[0],0,q.a[2]],z:[q.z[0],0,q.z[2]]})<.2:dist(e,q)<tol));
 for(let ch=1;ch;){ch=0;for(const w of W)if(!ok.has(w)&&ap(w.a,w,w.z)&&ap(w.z,w,w.a)){ok.add(w);ch=1}if(!ch)for(const w of W)if(!ok.has(w)&&par.test(w.nom))for(const u of W)if(u!==w&&!ok.has(w)&&!ok.has(u)&&par.test(u.nom))for(const[e,f]of[[w.a,w.z],[w.z,w.a]])for(const[g,h]of[[u.a,u.z],[u.z,u.a]])if(!ok.has(w)&&dist(e,{a:g,z:g.map(v=>v+1e-4)})<.3&&ap(f,w,e)&&ap(h,u,g)){ok.add(w);ok.add(u);ch=1}
  if(!ch){const T=W.filter(w=>!ok.has(w)&&/del marco/.test(w.nom));for(const t of T){if(ok.has(t))continue;const L=T.filter(u=>u!==t&&!ok.has(u)),i=L.find(u=>dist(t.a,u)<.3),j=L.find(u=>u!==i&&dist(t.z,u)<.3);if(i&&j&&[i,j].every(u=>ap(u.a,u,u.z)||ap(u.z,u,u.a))){ok.add(t);ok.add(i);ok.add(j);ch=1}}}}
 const F=[];for(const w of W)if(!ok.has(w))for(const[e,o]of[[w.a,w.z],[w.z,w.a]])if(!ap(e,w,o))F.push([w,e]);return F}
function columnas(p,c,B){const wd=c.sis==='wood',no=new Set(),ya=new Map();for(let g=0;g<160;g++){const F=enAire(B,.2).filter(([w,e])=>!no.has(w.nom+e.join()));if(!F.length)break;const[w,e]=F[0];let me=null;
  const ky=w.nom+e.join(),us=ya.get(ky)||[];ya.set(ky,us);for(const m of p.M){if(m.band||us.includes(m))continue;const l=Math.hypot(m.x2-m.x1,m.z2-m.z1),dx=(m.x2-m.x1)/l,dz=(m.z2-m.z1)/l,s=(e[0]-m.x1)*dx+(e[2]-m.z1)*dz,d=Math.abs((e[0]-m.x1)*dz-(e[2]-m.z1)*dx);if(d>.4||s<-.3||s>l+.3)continue;const S=Math.max(.05,Math.min(l-.05,s)),q=d+Math.abs(S-s)+(m.ops.some(o=>S>o.s-.05&&S<o.s+o.w+.05)?.2:0);if(!me||q<me.q)me={q,m,l,dx,dz,S}}
  if(!me){no.add(w.nom+e.join());continue}
  us.push(me.m);const{m,l,dx,dz,S}=me,N=Q*3*Math.max(2,w.luz)/2,o=m.ops.find(o=>S>o.s-.05&&S<o.s+o.w+.05),at=(s,y)=>[m.x1+dx*s,y,m.z1+dz*s],pon=(nom,r,a,b)=>{const L=Math.hypot(...a.map((v,i)=>v-b[i]));B.push(r.s.m?{nom,sec:r.s.n,m:r.s.m,k:r.s.k,b:r.s.b/1000,h:r.s.h/1000,a,z:b,l:L,luz:L,uso:r.u,m3:L*r.s.A/1e6,kg:L*r.s.A/1e6*600,mu:1}:{nom,sec:r.s.n,b:r.s.b/1000,h:r.s.h/1000,a,z:b,l:L,luz:L,uso:r.u,kg:L*r.s.kg,mu:1,...(r.N?{Nk:r.N,Tk:r.N*.75}:{})})},
   T=e[1]-.1,col=(s,y,n)=>pon(wd?'Refuerzo en el muro, bajo la viga':'Poste en el muro',wd?{s:R3,u:n*1000/R3.A/4}:poste(n,y),at(s,0),at(s,y));
  if(!o)col(S,T,N);else{const a=Math.max(.03,o.s-.08),b=Math.min(l-.03,o.s+o.w+.08),L=b-a,r=wd?eligeM(VIGM,N*L/4,0,L):elige(VIGAS,N*L/4,0,L,300,150),y=T-.02-r.s.h/2000;pon('Dintel bajo la viga',r,at(a,y),at(b,y));for(const s of[a,b])col(s,y-r.s.h/2000,N/2);pon(wd?'Refuerzo en el muro, bajo la viga':'Poste en el muro',wd?{s:R3,u:.3}:poste(N,1),at(S,y),at(S,T))}
  }
 // cuando dos vigas del techo caen sobre el mismo dintel, el dintel se calcula para las dos y cada una tiene su columna corta
 if(!wd)for(const d of B.filter(q=>q.nom==='Dintel bajo la viga')){const L=d.l,g=q=>[q[0],0,q[2]],caen=B.filter(q=>/^Viga del marco/.test(q.nom)&&q.a[1]<q.z[1]-.05&&q.a[1]-d.a[1]<.62&&dist(g(q.a),{a:g(d.a),z:g(d.z)})<.2);
  const falta=caen.filter(q=>!B.some(k=>/^Poste/.test(k.nom)&&Math.hypot(k.a[0]-q.a[0],k.a[2]-q.a[2])<.2));if(!falta.length)continue;
  const N=Q*3*Math.max(2,...caen.map(q=>q.luz||0))/2*caen.length,s=elige(VIGAS,N*L/4,0,L,300,150),T=Math.max(d.a[1]+d.h/2+.02),y=T-.02-s.s.h/2000;
  d.sec=s.s.n;d.b=s.s.b/1000;d.h=s.s.h/1000;d.uso=s.u;d.kg=L*s.s.kg;d.a[1]=d.z[1]=y;
  for(const k of B)if(k.nom==='Poste en el muro'&&k.a[1]<.1&&[d.a,d.z].some(e=>Math.hypot(k.a[0]-e[0],k.a[2]-e[2])<.05)){const r=poste(N/2,y);k.sec=r.s.n;k.b=r.s.b/1000;k.h=r.s.h/1000;k.uso=r.u;k.z[1]=y-s.s.h/2000;k.l=k.luz=k.z[1]-k.a[1];k.kg=k.l*r.s.kg;if(r.N){k.Nk=r.N;k.Tk=r.N*.75}}
  for(const q of falta){const r=poste(N/caen.length,1),l=q.a[1]-.1-y;B.push({nom:'Poste en el muro',sec:r.s.n,b:r.s.b/1000,h:r.s.h/1000,a:[q.a[0],y,q.a[2]],z:[q.a[0],q.a[1]-.1,q.a[2]],l,luz:l,uso:r.u,kg:l*r.s.kg,mu:1})}}
 return B}
// corta un polígono convexo con la recta coordenada[i] = q y devuelve el tramo en la otra coordenada
export function corte(p,i,q){let m=1e9,M=-1e9;for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length];if((a[i]-q)*(b[i]-q)<=0&&Math.abs(a[i]-b[i])>1e-9){const t=(q-a[i])/(b[i]-a[i]),w=a[1-i]+(b[1-i]-a[1-i])*t;m=Math.min(m,w);M=Math.max(M,w)}}return M>m+1e-6?[m,M]:null}
export const resumen=B=>{const M=new Map();for(const q of B){const k=q.nom+'|'+q.sec,g=M.get(k)||{nom:q.nom,sec:q.sec,n:0,ml:0,luz:0,uso:0,kg:0,t:q.t};g.n++;g.ml+=q.l;g.kg+=q.kg;g.luz=Math.max(g.luz,q.luz);g.uso=Math.max(g.uso,q.uso);M.set(k,g)}return[...M.values()]};

// ---------- lo que queda tapado por el cielorraso y los faldones laterales: igual se corta y se cotiza ----------
export function tapado(p,c){const L=[],ste=c.sis==='steel',P90={n:'PGC 90',b:50,h:90},P50={n:'PGC 90, alma',b:50,h:50},ty=ste?{n:'PGC 150x0,9',b:50,h:150}:{n:'2x8',b:45,h:190},pon=(nom,q,a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(l>.05)L.push({nom,sec:q.n,b:q.b/1000,h:q.h/1000,a,z:b,l,t:1})};
 if(ste)for(const n of p.N){if(n.tipo==='cuatro')continue;const H=alto(n),X=n.eje==='x',hw=n.hw,P=(u,y,v)=>X?[v,y,n.c+u]:[n.c+u,y,v],Ln=n.v1-n.v0,N=Math.round(Ln/.6),al=Math.min(n.al,.55);
  for(let i=0;i<=N;i++){const v=n.v0+.2+(Ln-.4)*i/N;if((n.vis||[]).some(q=>v>q[0]-.05&&v<q[1]+.05))continue;const y=u=>H(u)+.13,yb=n.h+.04;
   if(n.tipo==='dosaguas'){pon('Cordón inferior de cercha',P90,P(-hw,yb,v),P(hw,yb,v));for(const k of[-1,1]){pon('Cordón superior de cercha',P90,P(k*(hw+al),n.h+.13-al*n.pend,v),P(0,y(0),v));const a=hw*.36,b=hw*.68;pon('Diagonal de cercha',P50,P(0,yb,v),P(k*a,y(a),v));pon('Diagonal de cercha',P50,P(k*a,y(a),v),P(k*b*.98,yb,v));pon('Diagonal de cercha',P50,P(k*b*.98,yb,v),P(k*b,y(b),v))}pon('Pendolón de cercha',P50,P(0,yb,v),P(0,y(0),v))}
   else{const u=hw+Math.min(n.al,.3),f=u=>n.h+(n.tipo==='plano'?0:(u*n.sg+hw)*n.pend)+.1;pon('Tirante',{n:'PGC 200x1,25',b:50,h:200},P(-u,f(-u),v),P(u,f(u),v))}}}
 const TV=p.B.filter(q=>/^(Tirante|Par|Viga del marco|Tijera)/.test(q.nom)).map(q=>q.a);
 for(const t of p.Y){const X=t.eje==='x',vs=[...new Set(TV.filter(a=>Math.abs((X?a[0]:a[2])-t.a)<1.2).map(a=>+(X?a[2]:a[0]).toFixed(2)))];for(let w=t.c0+.05;w<=t.c1;w+=.6){let v=w;for(const d of[0,.1,-.1,.15,-.15])if(!vs.some(e=>Math.abs(e-w-d)<.09)&&w+d<t.c1&&w+d>t.c0){v=w+d;break}pon('Tirante de faldón',ty,X?[t.a+Math.sign(t.b-t.a)*.06,t.ha-.04,v]:[v,t.ha-.04,t.a+Math.sign(t.b-t.a)*.06],X?[t.b,t.hb-.04,v]:[v,t.hb-.04,t.b])}}
 // pretil: bastidor apoyado sobre los tirantes, en todo el perímetro
 for(const n of p.N)if(n.tipo==='plano'){const X=n.eje==='x',hw=n.hw,P=(u,y,v)=>X?[v,y,n.c+u]:[n.c+u,y,v],q=ste?{n:'PGC 90',b:50,h:90}:{n:'2x4',b:45,h:90},y0=n.h+.285,y1=n.h+PRET-.03,ue=hw-.1,a=n.v0+.1,b=n.v1-.1;
  for(const y of[y0,y1]){for(const k of[-1,1])pon('Solera del pretil',q,P(k*ue,y,n.v0+.05),P(k*ue,y,n.v1-.05));for(const v of[a,b])pon('Solera del pretil',q,P(-hw+.16,y,v),P(hw-.16,y,v))}
  const N=Math.ceil((b-a)/.6),M=Math.ceil((2*hw-.6)/.6);for(let i=0;i<=N;i++)for(const k of[-1,1])pon('Montante del pretil',q,P(k*ue,y0+.03,a+(b-a)*i/N),P(k*ue,y1-.03,a+(b-a)*i/N));for(let i=0;i<=M;i++)for(const v of[a,b])pon('Montante del pretil',q,P(-hw+.3+(2*hw-.6)*i/M,y0+.03,v),P(-hw+.3+(2*hw-.6)*i/M,y1-.03,v))}
 for(const w of p.prt||[]){const l=Math.hypot(w.x2-w.x1,w.z2-w.z1),dx=(w.x2-w.x1)/l,dz=(w.z2-w.z1)/l,q=ste?{n:'PGC 90',b:50,h:90}:{n:'2x4',b:45,h:90},y0=(w.hb??HA)+.07,y1=w.y1-.03,A=(s,y)=>[w.x1+dx*s,y,w.z1+dz*s];for(const y of[y0,y1])pon('Solera del pretil',q,A(.05,y),A(l-.05,y));const N=Math.ceil((l-.2)/.6);for(let i=0;i<=N;i++)pon('Montante del pretil',q,A(.1+(l-.2)*i/N,y0+.03),A(.1+(l-.2)*i/N,y1-.03))}
 // costados del marco: la punta la lleva la columna; los montantes solo reciben el revestimiento
 for(const n of p.N){const H=alto(n),X=n.eje==='x',P=(u,y,v)=>X?[v,y,n.c+u]:[n.c+u,y,v],q=ste?{n:'PGC 90',b:50,h:90}:{n:'2x4',b:45,h:90};for(const[a,b,d]of n.mar)for(const k of[-1,1]){const y=H(k*n.hw)-.02,u=k*(n.hw-.1),v0=d>0?a:b;for(const f of[.12,.5])pon('Montante del marco',q,P(u,.04,v0+d*f*(b-a)),P(u,y,v0+d*f*(b-a)));for(const h of[.02,y])pon('Solera del marco',q,P(u,h,v0+d*.02),P(u,h,v0+d*(b-a-.16)))}}
 return L}
// ---------- wood frame: tirantes a la vista, viga cumbrera y cerchas solo donde la cumbrera no llega ----------
// Eucalipto o pino estructural: tensión admisible 10 MPa, E 10.000 MPa. Predimensionado: lo confirma el ingeniero.
const FM=10,EM=10000,pza=(k,m,b,h)=>({n:(k>1?k+' de ':'')+m,k,m,b:k*b,h,A:k*b*h,W:k*b*h*h/6,I:k*b*h**3/12});
export const TIRM=[pza(1,'2x6',45,140),pza(1,'2x8',45,190),pza(1,'2x10',45,240)],VIGM=[pza(2,'2x8',45,190),pza(2,'2x10',45,240),pza(2,'2x12',45,290),pza(3,'2x12',45,290)],MAEM=[pza(3,'2x12',45,290),pza(1,'laminada 14x35',140,350),pza(1,'laminada 14x45',140,450),pza(1,'laminada 16x55',160,550)],S66=pza(1,'6x6',140,140),S64=pza(1,'4x4',90,90),R3=pza(3,'2x4',45,90);R3.b=135;R3.h=90;
const eligeM=(L,M,w,l,lim=300)=>{let r;for(const s of L){const I=w?5*w*(l*1000)**4/(384*EM*(l*1000/lim)):0,u=Math.max(M*1e6/s.W/FM,I/s.I);r={s,u};if(u<=1)break}return r};
export const LUZC=4.25; // luz mayor de la viga cumbrera antes de pedir una cercha
export function madera(p,c){const B=[],ponB=(...a)=>pon(...a),pon=(nom,r,a,b,luz,x={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(l>.05){const s=r.s;B.push({nom,sec:s.n,m:s.m,k:s.k,b:s.b/1000,h:s.h/1000,a,z:b,l,luz:luz||l,uso:r.u,m3:l*s.A/1e6,kg:l*s.A/1e6*600,...x})}};
 for(const n of p.N){const flu=n.al<.1&&n.tipo!=='plano',H=alto(n),hw=n.hw,X=n.eje==='x',dos=n.tipo==='dosaguas',cu=n.tipo==='cuatro',P=(u,y,v)=>X?[v,y,n.c+u]:[n.c+u,y,v],T=.14,{v0,v1,lar,cru,lib,abto}=ejes(p,n),est=v=>n.est.some(([a,b])=>v>a+.05&&v<b-.05);
  const m=cu?Math.min(hw,(n.v1-n.v0)/2):0,pq=n.tipo==='plano'?.1:0,r0=cu?n.v0+m:v0+pq,r1=cu?Math.max(r0,n.v1-m):v1-pq,L=[],pl=(v,t,x={})=>{if(!L.some(q=>Math.abs(q.v-v)<.35))L.push({v,t,...x})};
  for(const[v,col]of n.cer)pl(v,'cercha',{gal:1,col});
  if(cu)for(const v of[r0,r1])pl(v,'cercha');
  for(const q of cru)if(q.v>r0-.3&&q.v<r1+.3)pl(q.v,q.ab?'hastial':'poste');
  for(const[a,b,d]of n.mar)if(n.abi.some(q=>Math.abs((d>0?q[1]:q[0])-(d>0?b:a))<.1))pl(d>0?b-.3:a+.3,'cercha',{gal:1});
  L.sort((a,b)=>a.v-b.v);
  for(let i=0,g=0;i+1<L.length&&g<40;i++,g++){const s=L[i],e=L[i+1],l=e.v-s.v;if(l<=LUZC)continue;let me=null;const k=Math.ceil(l/LUZC),ob=s.v+l/k;for(let v=s.v+1;v<e.v-.9;v+=.02)if(!abto(v)){const d=Math.abs(v-ob)+(v-s.v>LUZC?9:0)+(lib(v,.1)?0:.7)+(e.v-v>LUZC*(k-1)+.01?9:0);if(!me||d<me.d-1e-6)me={d,v}}if(me){L.splice(i+1,0,{v:me.v,t:'cercha'})}}
  n.lin=L;const lt=dos||cu?hw:hw,w1=Q*.6,rt=eligeM(TIRM,w1*(lt*Math.hypot(1,n.pend))**2/8,w1,lt*Math.hypot(1,n.pend),250),cen=dos||cu||2*hw>4.4;
  const yc=v=>H(0)+T,tr=i=>((L[i+1]?L[i+1].v:L[i].v)-(L[i-1]?L[i-1].v:L[i].v))/2,ue=hw-.1;
  if(cen&&r1-r0>.1){const co=[r0,...L.map(q=>q.v).filter(v=>v>r0+.1&&v<r1-.1),r1];for(let i=0;i+1<co.length;i++){const l=co[i+1]-co[i],w=Q*hw;pon(dos||cu?'Viga cumbrera':'Viga central',eligeM(VIGM,w*l*l/8,w,l),P(0,yc(),co[i]),P(0,yc(),co[i+1]),l,{vis:1})}}
  L.forEach((q,i)=>{const pon=(n_,r_,a_,b_,l_=0,x_={})=>ponB(n_,r_,a_,b_,l_,q.gal&&!q.col?{...x_,gmar:1}:x_);const R=Q*hw*Math.max(.6,tr(i)),v=q.v,vis=q.gal||q.t==='cercha'&&est(v)?1:0,nm=q.gal?' de galería':q.t==='hastial'?' en el muro':'',S=q.gal?pza(1,'6x6',140,140):S66;
   const ref=()=>{if(q.col){for(const k of[-1,1])pon('Poste de galería',{s:pza(1,'8x8',180,180),u:.3},P(k*ue,-.04,v),P(k*ue,n.h+(dos||cu?-.15:H(k*ue)-n.h)+.05,v),0,{vis:1,Nk:R/2+Q*hw/2*1.5,Tk:(R/2+Q*hw/2*1.5)*.75})}else for(const k of[-1,1]){const y=(dos||cu?n.h-.15:H(k*ue))-.05,ab=lar[k<0?0:1].find(([a,b])=>v>a-.1&&v<b+.1),u=R/2*1000/R3.A/4; // si abajo hay una abertura, la carga baja por los costados
    if(!ab)pon('Refuerzo en el muro, bajo la cercha',{s:R3,u},P(k*ue,.05,v),P(k*ue,y,v));else{const l=ab[1]-ab[0]+.2,d=eligeM(VIGM,R/2*l/4,0,l);pon('Dintel bajo la cercha',d,P(k*ue,y-.02-d.s.h/2000,ab[0]-.1),P(k*ue,y-.02-d.s.h/2000,ab[1]+.1),l);for(const q of[ab[0]-.07,ab[1]+.07])pon('Refuerzo en el muro, bajo la cercha',{s:R3,u:u/2},P(k*ue,.05,q),P(k*ue,y-.03-d.s.h/1000,q))}}};
   if(q.t==='poste'){if(cen)pon('Poste de cumbrera, dentro del muro',{s:R3,u:R*1000/R3.A/4},P(0,.05,v),P(0,yc()-.12,v));return}
   const ap=q.col&&(n.apo||[]).find(e=>Math.abs(e[0]-v)<.25)?.[1]||1,lu=2*hw/ap;if(cu&&q.gal){const w=Q*(hw/2+.6),r=eligeM(ap>1?VIGM:MAEM,w*lu*lu/8,w,lu),y=n.h+T-rt.s.h/2000-r.s.h/2000;pon('Viga maestra de galería',r,P(-hw+.02,y,v),P(hw-.02,y,v),lu,{vis:1});ref();return}
   if(dos||cu){const cj=q.t==='hastial'?0:-.15,th=Math.atan(n.pend),N=R/2/Math.sin(th),u=N*1000/S.A/5;
    for(const k of[-1,1])pon('Par'+(q.gal?' de cercha':' de cercha')+nm,{s:S,u},P(k*(q.gal&&!flu?hw+Math.min(n.al,.45):q.t==='hastial'||flu&&q.gal?ue:hw-.04),n.h+(q.gal&&!flu?-Math.min(n.al,.45)*n.pend:q.t==='hastial'||flu&&q.gal?.1*n.pend:.04*n.pend)+T-.04+cj,v),P(0,yc()-.04+cj,v),0,{vis});
    if(q.t==='hastial'){pon('Dintel y tensor del hastial',eligeM(VIGM,0,0,1),P(-ue,2.59,v),P(ue,2.59,v),0,{vis:0})}
    else{pon('Tensor de cercha'+nm,{s:S,u:N*Math.cos(th)*1000/S.A/6},P(-hw+(q.gal&&!flu?-.06:.04),n.h+(cu&&q.gal?-.04:.07)+cj,v),P(hw-(q.gal&&!flu?-.06:.04),n.h+(cu&&q.gal?-.04:.07)+cj,v),0,{vis});pon('Pendolón de cercha'+nm,{s:S,u:.2},P(0,n.h+.07+cj,v),P(0,yc()-.05+cj,v),0,{vis});for(const k of[-1,1])pon('Jabalcón de cercha'+nm,{s:S64,u:.4},P(0,n.h+.17+cj,v),P(k*hw*.5,n.h+hw*.5*n.pend+T-.04+cj,v),0,{vis})}ref()}
   else if(q.t!=='hastial'){const M=R*lu/4+(ap>1?Q*Math.max(.6,tr(i))*lu*lu/8:0),r=eligeM(ap>1?VIGM:MAEM,cen?M:Q*Math.max(.6,tr(i))*lu*lu/8,0,1);const ym=T+rt.s.h/2000-r.s.h/2000,um=q.gal?hw-.02:hw-.15;pon('Viga maestra'+nm,r,P(-um,H(-um)+ym,v),P(um,H(um)+ym,v),lu,{vis});ref()}});
  // marco sin galería: columnas y pares de madera en la punta
  if(dos)for(const[a,b,d]of n.mar){const v=d>0?b-.08:a+.08;if(n.abi.some(q=>Math.abs((d>0?q[1]:q[0])-(d>0?b:a))<.1)){for(const k of[-1,1])pon('Poste del marco',{s:S66,u:.3},P(k*ue,0,v),P(k*ue,n.h+.07,v),0,{vis:0});continue}for(const k of[-1,1]){pon('Par del marco',{s:S66,u:.3},P(k*ue,n.h+.1*n.pend+T-.04,v),P(0,yc()-.04,v),0,{vis:0});pon('Poste del marco',{s:S66,u:.3},P(k*ue,0,v),P(k*ue,n.h+.07,v),0,{vis:0})}}
  if(n.tipo==='inclinado')for(const[a,b,d]of n.mar){const v=d>0?b-.08:a+.08;if(n.abi.some(q=>Math.abs((d>0?q[1]:q[0])-(d>0?b:a))<.1))continue;const e=eligeM(MAEM,Q*.6*4*hw*hw/8,Q*.6,2*hw);pon('Viga del marco',e,P(-ue,H(-ue)+T-.04,v),P(ue,H(ue)+T-.04,v),0,{vis:0});for(const k of[-1,1])pon('Poste del marco',{s:S66,u:.3},P(k*ue,0,v),P(k*ue,H(k*ue)+.07,v),0,{vis:0})}
  // vigas de borde en las galerías bajo el techo principal
  for(const[a,b,cb,nt=1]of n.abi){const l=(b-a)/nt,e=eligeM(VIGM,Q*(hw/2+.6)*l*l/8,Q*(hw/2+.6),l);for(const k of cb?[1]:[-1,1]){const yb=H(k*hw)+T-(rt.s.h/2+e.s.h/2)/1000-.005;pon('Viga de borde de galería',e,P(k*ue,yb,a+(Math.abs(a-n.v0)<.05?.05:.02)),P(k*ue,yb,b-(Math.abs(b-n.v1)<.05?.05:.02)),l,{vis:1})}}
  const al=flu?-.03:Math.min(n.al,.55);
  if(cu){const s=hw-m,l=Math.hypot(m,m,m*n.pend);for(const k of[-1,1])for(const e of[0,1])pon('Limatesa',eligeM(VIGM,Q*m*l*l/18,Q*m/2,l*.6),P(k*hw*.985,n.h+T,e?n.v1-.08:n.v0+.08),P(k*s,n.h+m*n.pend+T,e?n.v1-m:n.v0+m),l,{vis:1});if(n.v1-n.v0<2*hw)pon('Viga cumbrera',eligeM(VIGM,Q*m*s*s/2,Q*m,2*s),P(-s,n.h+m*n.pend+T,n.v0+m),P(s,n.h+m*n.pend+T,n.v0+m),0,{vis:1});
   for(const pa of aguas(n,al)){const D=pa.v?1:0;let a0=1e9,b0=-1e9;for(const q of pa.p){a0=Math.min(a0,q[1-D]);b0=Math.max(b0,q[1-D])}for(let q=a0+.12;q<b0-.05;q+=.6){if(!pa.v&&L.some(e=>e.t==='cercha'&&Math.abs(e.v-q)<.13))continue;const z=corte(pa.p,1-D,q);if(!z||Math.abs(z[1]-z[0])<.25)continue;const A=pa.v?[q,z[0]]:[z[0],q],Z=pa.v?[q,z[1]]:[z[1],q];pon('Tirante',rt,P(A[0],pa.h(...A)+T,A[1]),P(Z[0],pa.h(...Z)+T,Z[1]),0,{t:1,vis:1})}}}
  else{const N=Math.max(1,Math.round((v1-v0)/.6)),y=u=>n.h+(dos?(hw-Math.abs(u))*n.pend:n.tipo==='plano'?0:(u*n.sg+hw)*n.pend)+T;for(let i=0;i<=N;i++){const v=v0+.05+(v1-v0-.1)*i/N;if(L.some(q=>q.t!=='poste'&&(dos||q.t==='cercha')&&Math.abs(q.v-v)<.12))continue;
    if(dos)for(const k of[-1,1])pon('Tirante',rt,P(k*(hw+al),y(hw+al),v),P(k*.05,y(.05),v),lt,{t:1,vis:1});else{const e=n.tipo==='plano'?-.1:Math.min(al,.3);if(cen)for(const k of[-1,1])pon('Tirante',rt,P(k*(hw+e),y(k*(hw+e)),v),P(k*.05,y(k*.05),v),lt,{t:1,vis:1});else pon('Tirante',eligeM(TIRM,w1*4*hw*hw/8,w1,2*hw,250),P(-hw-e,y(-hw-e),v),P(hw+e,y(hw+e),v),2*hw,{t:1,vis:1})}}}
 }
 for(const[a,b,x,d,h,h2]of p.V){const l=Math.hypot(x-a,d-b);if(h2!==undefined){const l2=l/tramos(p,a,b,x,d,l);pon('Viga de punta de galería',eligeM(VIGM,Q*.8*l2*l2/8,Q*.8,l2),[a,h,b],[x,h2,d],l2,{vis:1})}else{const k=p.co.filter(([u,w])=>Math.abs((x-a)*(w-b)-(d-b)*(u-a))/l<.3).map(([u,w])=>((u-a)*(x-a)+(w-b)*(d-b))/l/l).filter(t=>t>.03&&t<.97).sort((u,w)=>u-w),t=[0,...k.filter((v,i)=>!i||v-k[i-1]>.05),1];for(let i=0;i+1<t.length;i++){const e=l*(t[i+1]-t[i]);pon('Viga de galería',eligeM(VIGM,Q*2*e*e/8,Q*2,e),[a+(x-a)*t[i],h,b+(d-b)*t[i]],[a+(x-a)*t[i+1],h,b+(d-b)*t[i+1]],e,{vis:1})}}}
 for(const[x,z,h]of p.co)pon('Poste de galería',{s:pza(1,'8x8',180,180),u:.3},[x,-.04,z],[x,h,z],0,{vis:1,Nk:Q*6.4,Tk:Q*4.8});
 return B}

// ---------- encuentros: cada pieza se corta contra la que pasa de largo, así el largo de la lista es el real ----------
const RG=[/^Viga cumbrera/,/^Limatesa/,/^(Viga maestra|Viga del marco|Tijera|Par )/,/^Viga central/,/^(Tensor|Cordón superior)/,/^(Cordón inferior|Viga de (borde|galería))/,/^Viga de punta/,/^Poste (del marco|de galería|de cumbrera$)/,/^Tirante/,/^Pendolón/,/^(Jabalcón|Diagonal)/],rango=q=>{const i=RG.findIndex(e=>e.test(q.nom));return i<0?-1:i};
const NO=(a,b)=>/^Tensor/.test(a.nom)&&/^(Par|Tijera)/.test(b.nom)||/^Cordón inferior/.test(a.nom)&&/^Cordón sup/.test(b.nom)||/^Par/.test(a.nom)&&/^Limatesa/.test(b.nom);
export function ajusta(L){const M=L.map(q=>{const d=q.z.map((v,i)=>v-q.a[i]),l=Math.hypot(...d),u=d.map(v=>v/l);let s=Math.abs(u[1])>.99?[1,0,0]:[-u[2],0,u[0]];const n=Math.hypot(...s);s=s.map(v=>v/n);const w=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]];return{q,r:rango(q),l,u,s,w,a:[...q.a],lo:q.a.map((v,i)=>Math.min(v,q.z[i])-.3),hi:q.a.map((v,i)=>Math.max(v,q.z[i])+.3)}}),P=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2];
 for(const A of M){if(A.r<0)continue;let t0=0,t1=A.l;const med=q=>q.h/2;for(const B of M){if(B===A||B.r<0||B.r>=A.r||NO(A.q,B.q)||[0,1,2].some(i=>A.lo[i]>B.hi[i]||B.lo[i]>A.hi[i]))continue;if(Math.abs(P(A.u,B.u))>.995)continue;
   const o=A.a.map((v,i)=>v-B.a[i]);let i0=-1e9,i1=1e9;for(const[e,m,c]of[[B.u,B.l/2,B.l/2],[B.w,B.q.h/2,0],[B.s,B.q.b/2,0]]){const f=P(A.u,e),g=P(o,e)-c;if(Math.abs(f)<1e-6){if(Math.abs(g)>m){i0=1;i1=0;break}continue}let x=(-m-g)/f,y=(m-g)/f;if(x>y)[x,y]=[y,x];i0=Math.max(i0,x);i1=Math.min(i1,y)}
   if(i1-i0<.002||i1<t0||i0>t1)continue;if(i0<.3+0&&i1<A.l*.5)t0=Math.max(t0,i1);else if(i1>A.l-.3&&i0>A.l*.5)t1=Math.min(t1,i0)}
  if(t1-t0>.05&&(t0>0||t1<A.l)){const q=A.q,a=A.a.map((v,i)=>v+A.u[i]*t0),z=A.a.map((v,i)=>v+A.u[i]*t1),k=(t1-t0)/A.l;q.a=a;q.z=z;q.l=t1-t0;if(q.kg)q.kg*=k;if(q.m3)q.m3*=k}}
 return L}
