// Cálculo de pórticos planos por rigidez (barras con esfuerzo normal y flexión) y dimensionado de dados.
// Unidades: kN y m. Sirve para predimensionar y cotizar: lo revisa y firma el ingeniero.
const E=210e6; // kN/m²
// N: nudos [x,y,fijo x,fijo y,fijo giro]; B: barras [i,j,A,I,q] con q kN por metro horizontal, hacia abajo; P: fuerzas [nudo,fx,fy]
export function marcoPlano(N,B,P){const n=N.length*3,K=Array.from({length:n},()=>new Float64Array(n+1)),el=[];
 for(const[i,j,A,I,q=0]of B){const dx=N[j][0]-N[i][0],dy=N[j][1]-N[i][1],L=Math.hypot(dx,dy),c=dx/L,s=dy/L,a=E*A/L,b=12*E*I/L**3,d=6*E*I/L**2,e=4*E*I/L,f=2*E*I/L;
  const k=[[a,0,0,-a,0,0],[0,b,d,0,-b,d],[0,d,e,0,-d,f],[-a,0,0,a,0,0],[0,-b,-d,0,b,-d],[0,d,f,0,-d,e]],T=[[c,s,0,0,0,0],[-s,c,0,0,0,0],[0,0,1,0,0,0],[0,0,0,c,s,0],[0,0,0,-s,c,0],[0,0,0,0,0,1]],g=[i*3,i*3+1,i*3+2,j*3,j*3+1,j*3+2];
  // carga vertical por metro horizontal: componentes a lo largo y perpendicular a la barra
  const W=-q*Math.abs(c),wx=W*s,wy=W*c,F=[wx*L/2,wy*L/2,wy*L*L/12,wx*L/2,wy*L/2,-wy*L*L/12];
  for(let r=0;r<6;r++){let fg=0;for(let m=0;m<6;m++)fg+=T[m][r]*F[m];K[g[r]][n]+=fg;for(let t=0;t<6;t++){let v=0;for(let m=0;m<6;m++){if(!T[m][r])continue;for(let o=0;o<6;o++)v+=T[m][r]*k[m][o]*T[o][t]}K[g[r]][g[t]]+=v}}
  el.push({k,T,g,F,L,wy})}
 for(const[i,fx,fy]of P){K[i*3][n]+=fx;K[i*3+1][n]+=fy}
 const K0=K.map(r=>Float64Array.from(r));N.forEach((q,i)=>{for(let d=0;d<3;d++)if(q[2+d]){const r=i*3+d;for(let t=0;t<=n;t++)K[r][t]=0;for(let t=0;t<n;t++)K[t][r]=0;K[r][r]=1}});
 for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(K[r][i])>Math.abs(K[p][i]))p=r;[K[i],K[p]]=[K[p],K[i]];for(let r=i+1;r<n;r++){const f=K[r][i]/K[i][i];if(f)for(let t=i;t<=n;t++)K[r][t]-=f*K[i][t]}}
 const u=new Float64Array(n);for(let i=n-1;i>=0;i--){let v=K[i][n];for(let t=i+1;t<n;t++)v-=K[i][t]*u[t];u[i]=v/K[i][i]}
 const R=N.map((q,i)=>[0,1,2].map(d=>{if(!q[2+d])return 0;let v=-K0[i*3+d][n];for(let t=0;t<n;t++)v+=K0[i*3+d][t]*u[t];return v}));
 return{u,R,B:el.map(({k,T,g,F,L,wy})=>{const l=T.map(r=>r.reduce((s,v,m)=>s+v*u[g[m]],0)),f=k.map((r,i)=>r.reduce((s,v,m)=>s+v*l[m],0)-F[i]);let M=Math.max(Math.abs(f[2]),Math.abs(f[5]));if(wy){const x=-f[1]/wy;if(x>0&&x<L)M=Math.max(M,Math.abs(-f[2]+f[1]*x+wy*x*x/2))}return{N:Math.max(Math.abs(f[0]),Math.abs(f[3])),M,V:Math.max(Math.abs(f[1]),Math.abs(f[4]))}})}}
export const HIP={G:.4,L:1,W:1.18*1.2,Wp:1.18*1.3,adm:140,suelo:120}; // kN/m²; tensión de trabajo del acero en MPa; suelo compactado con tosca, kPa
const MEM=new Map();
// pórtico a dos aguas o recto, sin tensor: dos postes articulados abajo y las vigas del techo soldadas a ellos.
// a: media luz, h: alto del poste a cada lado, f: cuánto sube la cumbrera, tr: ancho de techo que carga, cen: la cumbrera apoya en el medio, bor: techo que llega por los bordes, abierto: sin muros que lo frenen
export function portico({a,h1,h2,f,tr,cen,bor,abierto,PO,VI,apo=1}){const r=v=>Math.round(v*20)/20,ky=[r(a),r(h1),r(h2),r(f),r(tr),cen?1:0,r(bor),abierto?1:0,PO[0].n,VI[0].n,PO.length,VI.length,apo].join();if(MEM.has(ky))return MEM.get(ky);
 const ym=(h1+h2)/2+f,N=[[-a,0,1,1,0],[-a,h1,0,0,0],[0,ym,0,0,0],[a,h2,0,0,0],[a,0,1,1,0]],L=Math.hypot(a,ym-(h1+h2)/2),prop=.6,Pc=cen?a*tr:0,qv=cen?prop:tr,Pk=bor*tr;
 // apo: tramos en que los postes intermedios parten la viga recta; bajan carga, no frenan el viento
 const X=apo>1?Array.from({length:apo-1},(_,i)=>-a+2*a*(i+1)/apo).filter(x=>Math.abs(x)>.02):[];if(X.length){const y=x=>h1+(h2-h1)*(x+a)/2/a,iz=X.filter(x=>x<0),de=X.filter(x=>x>0),M=[...N,...X.map(x=>[x,y(x),0,1,0])],id=x=>5+X.indexOf(x);
  var caso2=(po,vi,q,H)=>{const V=c=>[vi.A/1e6,vi.I/1e12,q*qv],A=[1,...iz.map(id),2,...de.map(id),3],ba=A.slice(1).map((k,i)=>[A[i],k,...V()]);return marcoPlano(M,[[0,1,po.A/1e6,po.I/1e12],...ba,[4,3,po.A/1e6,po.I/1e12]],[[2,0,-q*Pc],[1,H,-q*Pk],[3,0,-q*Pk]])}}
 const caso=caso2||((po,vi,q,H)=>marcoPlano(N,[[0,1,po.A/1e6,po.I/1e12],[1,2,vi.A/1e6,vi.I/1e12,q*qv],[2,3,vi.A/1e6,vi.I/1e12,q*qv],[4,3,po.A/1e6,po.I/1e12]],[[2,0,-q*Pc],[1,H,-q*Pk],[3,0,-q*Pk]]));
 const H=(abierto?HIP.Wp*tr*(f+.45):.4),up=HIP.W-.9*HIP.G;let me=null;
 for(const po of PO)for(const vi of VI){const kg=po.kg*(h1+h2)+vi.kg*2*L;if(me&&kg>=me.kg)continue;const C=[caso(po,vi,HIP.G+HIP.L,0),caso(po,vi,-up,H),caso(po,vi,HIP.G+HIP.L/2,H)];let up_=0,uv=0;
  for(const c of C)c.B.forEach((b,i)=>{const ex=i===0||i===c.B.length-1,s=ex?po:vi,la=ex?2*Math.max(h1,h2)*1000/s.r:Math.max(600/(s.ry||s.r),L*1000/apo/s.r),ad=Math.min(HIP.adm,Math.PI**2*210000/la/la/1.92),u=b.N*1000/s.A/ad+b.M*1e6/s.W/HIP.adm;if(ex)up_=Math.max(up_,u);else uv=Math.max(uv,u)});
  const fl=Math.abs(C[0].u[7])*1000,de=Math.max(Math.abs(C[1].u[3]),Math.abs(C[2].u[3]))*1000,uf=fl/(2*a/apo*1000/300),ud=abierto?de/(Math.max(h1,h2)*1000/150):0,peor=Math.max(up_,uv,uf,ud);
  if(peor<=1||!me&&po===PO[PO.length-1]&&vi===VI[VI.length-1])me={po,vi,kg,uP:up_,uV:uv,fl,de,uf,ud,ok:peor<=1,N:Math.max(...C.map(c=>Math.max(c.R[0][1],c.R[4][1]))),Ni:X.length?Math.max(...C.flatMap(c=>c.R.slice(5).map(r=>Math.abs(r[1])))):0,T:Math.max(0,...C.map(c=>-Math.min(c.R[0][1],c.R[4][1]))),V:Math.max(...C.map(c=>Math.max(Math.abs(c.R[0][0]),Math.abs(c.R[4][0])))),M:Math.max(...C.flatMap(c=>c.B.map(b=>b.M)))}}
 MEM.set(ky,me);if(MEM.size>4000)MEM.clear();return me}
// dado: que el suelo aguante la carga y que el peso no deje que el viento lo levante. atado: hormigón que lo acompaña (losa o viga) en kN
export function dado(N,T,{lm=.5,hm=.5,atado=0}={}){let l=lm,h=hm;const pp=()=>24*l*l*h;for(let i=0;i<60;i++){const s=(N+pp())/(l*l);if(s>HIP.suelo&&l<1.6){l+=.05;h=Math.max(h,Math.ceil((l-.2)/2*20+3)/20);continue}if(.9*(pp()+atado)<1.2*T){if(h<.9)h+=.05;else if(l<1.6)l+=.05;else break;continue}break}
 l=Math.round(l*20)/20;h=Math.round(h*20)/20;const M=(N/l)*((l-.15)/2)**2/2,As=Math.max(M*1e6/(.9*(h*1000-70)*240),.0012*l*1000*Math.min(h,.5)*1000),n=Math.max(4,Math.ceil(As/78.5));return{l,h,s:(N+pp())/(l*l),fs:T?(.9*(pp()+atado))/T:9,bar:`${n} Ø10 en cada sentido`}}
