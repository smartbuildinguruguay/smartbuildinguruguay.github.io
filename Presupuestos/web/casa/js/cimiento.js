// Cimentación de la casa, pieza por pieza. Predimensionado para ver y cotizar: la define el ingeniero con el estudio de suelo.
// Platea: losa con viga perimetral, vigas bajo los muros y pórticos que cargan, y un dado en cada columna.
// Pilares: dado y pilar en cada cruce, vigas riostras abajo en los dos sentidos y vigas de piso que atan las cabezas arriba.
// Alturas desde el piso terminado; t es la altura de ese piso sobre el terreno.
import {dado as calDado} from './calculo.js';
const PL={e:.15,vb:[.2,.4],vi:[.2,.3],d:[.6,.5],dg:[.5,.5]},PI={mu:2,mv:1.7,d:[.6,.3],p:.2,f:.8,r:[.2,.3],rm:4.1,dg:[.5,.35],dd:[.4,.25]};
const caj=s=>[s.x2-s.x1,s.z2-s.z1];
export function cimiento(p,c,t){const col=c.cim==='columnas',S=p.S.filter(s=>!s.g),G=p.S.filter(s=>s.g&&!s.mar),D=[],V=[],P=[],A=[],
  // cada dado sale de la carga de su columna: apoyo en el suelo y arrancamiento por viento
  dado=(x,z,l,h,y,k,c)=>{let b='';if(c){const r=calDado(c.N,c.T,{lm:l,hm:h,atado:c.g?4:12});l=r.l;h=r.h;b=r.bar}if(!D.some(q=>Math.hypot(q.x-x,q.z-z)<Math.max(.45,(q.l+l)/2-.12)))D.push({x,z,l,h,y,k,b,N:c?.N,T:c?.T})},
  // vigas alineadas con los ejes: si dos se pisan sobre la misma recta, queda una sola
  viga=(x1,z1,x2,z2,b,h,y,k)=>{const X=Math.abs(x2-x1)>=Math.abs(z2-z1),q=X?(z1+z2)/2:(x1+x2)/2;let a=X?Math.min(x1,x2):Math.min(z1,z2),e=X?Math.max(x1,x2):Math.max(z1,z2);if(e-a<.3)return;for(let i=V.length-1;i>=0;i--){const w=V[i];if(w.X===X&&Math.abs(w.q-q)<.35&&w.a<e+.02&&w.e>a-.02&&(w.h>=h||w.k===k)){a=Math.min(a,w.a);e=Math.max(e,w.e);if(w.h>h){h=w.h;b=w.b;k=w.k;y=w.y}V.splice(i,1);V.push({X,q:w.q,a,e,b,h,y,k});return}}V.push({X,q,a,e,b,h,y,k})};
 // columnas que bajan: pórticos, cumbrera y galerías
 const cg=(p.B||[]).filter(q=>/^(Poste|Refuerzo)/.test(q.nom)&&Math.abs(q.a[0]-q.z[0])+Math.abs(q.a[2]-q.z[2])<.05&&q.a[1]<.1).map(q=>({x:q.a[0],z:q.a[2],g:!!q.gal||/galería/.test(q.nom),r:/^Refuerzo/.test(q.nom),N:q.Nk||12,T:q.Tk||0})),ga=cg.filter(q=>q.g),ca=cg.filter(q=>!q.g);
 for(const[x,z]of p.co||[])if(!ga.some(q=>Math.hypot(q.x-x,q.z-z)<.3))ga.push({x,z,g:1,N:9,T:7});
 // muros largos de adentro y pórticos: ahí la platea lleva viga
 const nav=p.N,lin=[];for(const n of nav){const X=n.eje==='x',vs=[];for(const q of ca){const u=(X?q.z:q.x)-n.c,v=X?q.x:q.z;if(Math.abs(u)<n.hw+.05&&v>n.v0+.6&&v<n.v1-.6&&!vs.some(w=>Math.abs(w-v)<.5)&&S.some(s=>q.x>s.x1-.05&&q.x<s.x2+.05&&q.z>s.z1-.05&&q.z<s.z2+.05))vs.push(v)}for(const v of vs)lin.push(X?[v,n.c-n.hw,v,n.c+n.hw]:[n.c-n.hw,v,n.c+n.hw,v])}
 for(const w of p.M)if(!w.n&&!w.band&&w.e>.06&&Math.hypot(w.x2-w.x1,w.z2-w.z1)>4)lin.push([w.x1,w.z1,w.x2,w.z2]);
 const en=(x,z)=>S.some(s=>x>s.x1&&x<s.x2&&z>s.z1&&z<s.z2);
 // borde real de la casa: los lados que dan afuera, no los que unen un módulo con otro
 const borde=(s,o,f)=>{for(const[x1,z1,x2,z2,nx,nz]of[[s.x1,s.z1+o,s.x2,s.z1+o,0,-1],[s.x1,s.z2-o,s.x2,s.z2-o,0,1],[s.x1+o,s.z1,s.x1+o,s.z2,-1,0],[s.x2-o,s.z1,s.x2-o,s.z2,1,0]]){const l=Math.hypot(x2-x1,z2-z1),N=Math.max(1,Math.round(l/.1));let i0=-1;for(let i=0;i<=N;i++){const q=(i+.5)/N,v=i<N&&!en(x1+(x2-x1)*q+nx*(o+.06),z1+(z2-z1)*q+nz*(o+.06));if(v&&i0<0)i0=i;if(!v&&i0>=0){f(x1+(x2-x1)*i0/N,z1+(z2-z1)*i0/N,x1+(x2-x1)*i/N,z1+(z2-z1)*i/N);i0=-1}}}};
 let sup=0,gs=0,gb=0;for(const s of S){const[w,d]=caj(s);sup+=w*d}
 if(!col){
  for(const s of S)borde(s,.1,(a,b,x,z)=>viga(a,b,x,z,...PL.vb,0,'Viga perimetral'));
  for(const l of lin)viga(...l,...PL.vi,0,'Viga bajo muro o pórtico');
  for(const q of ca)if(!q.r)dado(q.x,q.z,...PL.d,0,'Dado bajo columna',q);
  for(const q of ga)dado(q.x,q.z,...PL.dg,-t+.02,'Dado de galería',q);
  if(c.pext!=='deck')for(const s of G){const[w,d]=caj(s);gs+=w*d;gb+=2*(w+d)}
 }else{
  const y0=-t-PI.f+PI.d[1],pil=(x,z,l,h,yc,k,c)=>{if(P.some(q=>Math.hypot(q.x-x,q.z-z)<.5))return;const yb=-t-(k==='g'||k==='d'?.55:PI.f);P.push({x,z,l:PI.p,y0:yb+h,y1:yc});dado(x,z,l,h,yb+h,k==='g'?'Dado de galería':k==='d'?'Dado del deck':'Dado',c)};
  for(const s of S){const[w,d]=caj(s),X=w>=d,L=X?w:d,W=X?d:w,nu=Math.max(1,Math.ceil((L-.2)/PI.mu)),nv=Math.max(1,Math.ceil((W-.2)/PI.mv)),us=Array.from({length:nu+1},(_,i)=>.1+(L-.2)*i/nu),vs=Array.from({length:nv+1},(_,i)=>.1+(W-.2)*i/nv),pt=(u,v)=>X?[s.x1+u,s.z1+v]:[s.x1+v,s.z1+u],bajo=(ln,m)=>{const o=[ln[0]];for(let i=1;i<ln.length;i++)if(i===ln.length-1||ln[i+1]-o[o.length-1]>m)o.push(ln[i]);return o};
   for(const v of vs)for(const u of us)pil(...pt(u,v),...PI.d,-.395,'');
   for(const v of bajo(vs,PI.rm))viga(...pt(us[0],v),...pt(us[nu],v),...PI.r,-t+.05,'Viga riostra');
   for(const u of bajo(us,PI.rm))viga(...pt(u,vs[0]),...pt(u,vs[nv]),...PI.r,-t+.05,'Viga riostra');
   for(const v of vs)A.push({X,q:X?s.z1+v:s.x1+v,a:(X?s.x1:s.z1)+.02,e:(X?s.x2:s.z2)-.02,y:-.245});for(const u of[us[0],us[nu]])A.push({X:!X,q:X?s.x1+u:s.z1+u,a:(X?s.z1:s.x1)+.02,e:(X?s.z2:s.x2)-.02,y:-.245,c:1})}
  for(const q of ga)pil(q.x,q.z,...PI.dg,-t+.02,'g',q);
  for(const q of ca)if(!P.some(w=>Math.hypot(w.x-q.x,w.z-q.z)<.55))pil(q.x,q.z,...PI.d,-.395,'',q);
  // la línea de postes de la galería también se ata
  for(const l of p.V||[])if(l.length===5||l[5]===undefined)viga(l[0],l[1],l[2],l[3],...PI.r,-t+.05,'Viga riostra');
  if(c.pext==='deck')for(const s of G){const[w,d]=caj(s),X=w>=d,L=X?w:d,W=X?d:w,nu=Math.max(1,Math.ceil(L/1.6)),nv=Math.max(1,Math.ceil(W/1.7));for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=.1+(L-.2)*i/nu,v=.09+(W-.18)*j/nv;pil(X?s.x1+u:s.x1+v,X?s.z1+v:s.z1+u,...PI.dd,-.29,'d')}}
 }
 const m3=(L,f)=>L.reduce((s,q)=>s+f(q),0),vl=q=>q.e-q.a,e=col?0:PL.e,T={col,sup,tira:Math.max(0,...[...ca,...ga].filter(q=>!q.r).map(q=>q.T/9.81)),carga:Math.max(0,...[...ca,...ga].filter(q=>!q.r).map(q=>q.N/9.81)),gs,gb,losa:col?0:sup*PL.e,vig:m3(V,q=>vl(q)*q.b*(q.h-(q.y>-.01?e:0))),dad:m3(D,q=>q.l*q.l*Math.max(.1,q.h-(!col&&q.k==='Dado bajo columna'?e:0))),pil:m3(P,q=>q.l*q.l*Math.max(0,q.y1-q.y0)),mv:m3(V,vl),nd:D.length,np:P.length,ma:m3(A,vl),
  exc:(col?0:sup*.3)+m3(V,q=>vl(q)*(q.b+.1)*Math.max(.1,q.h-e))+m3(D,q=>(q.l+.1)**2*(col?(/galer|deck/.test(q.k)?.55:PI.f):q.h)),enc:col?m3(V,q=>vl(q)*q.h*2)+m3(P,q=>q.l*4*Math.max(0,q.y1-q.y0)):m3(V.filter(q=>/perim/.test(q.k)),vl)*.35};
 return{D,V,P,A,e:PL.e,t,T}}
