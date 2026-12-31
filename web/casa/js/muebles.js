// Muebles a medida: qué hay en cada ambiente, en cuántos módulos se parte y qué lleva cada uno. Medidas en metros.
export const FRE={blanco:'Blanco mate',roble:'Roble claro',grafito:'Grafito',arena:'Arena',verde:'Verde salvia',azul:'Azul noche'},MES={gris:'Granito gris',negro:'Granito negro absoluto',blanco:'Cuarzo blanco',simil:'Cuarzo símil mármol',sint:'Sinterizado'};
// lo que puede llevar cada módulo
export const TIPO={base:{p:'Puertas',c:'Cajones',h:'Hueco con estante',l:'Libre abajo'},isla:{p:'Puertas',c:'Cajones',h:'Hueco con estante'},placard:{b:'Para colgar',m:'Colgar y cajones',e:'Estantes'},comoda:{c:'Cajones',p:'Puertas',h:'Hueco con estante'},vanitory:{c:'Cajones',p:'Puertas',h:'Hueco con estante'},aereo:{p:'Puertas',h:'Hueco con estante'},torre:{}},FIJO={o:'Horno',s:'Pileta',f:'Regleta',v:'Lavavajillas',t:'Torre con horno empotrado'};
export const mu0=()=>({on:false,fre:'blanco',mes:'blanco',hb:.3,m:{}});
const rec=(f,q=0)=>[f.x-f.w/2-q,f.z-f.d/2-q,f.x+f.w/2+q,f.z+f.d/2+q],pisa=(a,b)=>a[0]<b[2]-.005&&a[2]>b[0]+.005&&a[1]<b[3]-.005&&a[3]>b[1]+.005;
const parte=(a,b,m)=>{const l=b-a,n=Math.max(1,Math.round(l/m));return Array.from({length:n},(_,i)=>[a+l*i/n,l/n])};
// frente: hacia el centro del ambiente, en el sentido del fondo del mueble
const frente=(f,r)=>f.w>=f.d?[0,Math.sign((r.z1+r.z2)/2-f.z)||1]:[Math.sign((r.x1+r.x2)/2-f.x)||1,0];
// lugar que hay que dejar delante de puertas y ventanas. alt: alto del mueble que se quiere poner
function vanos(p,r,alt){const V=[];for(const w of p.M){const l=Math.hypot(w.x2-w.x1,w.z2-w.z1);if(!l)continue;const dx=(w.x2-w.x1)/l,dz=(w.z2-w.z1)/l;for(const o of w.ops){const c=o.s+o.w/2,x=w.x1+dx*c,z=w.z1+dz*c,hx=Math.abs(dx)*o.w/2,hz=Math.abs(dz)*o.w/2;if(x<r.x1-.35||x>r.x2+.35||z<r.z1-.35||z>r.z2+.35)continue;const n=o.y0<.1?(o.k==='i'||o.k==='p'?.95:.75):o.y0<alt?.5:0;if(n)V.push([x-hx-.06-(hx<.01?n:0),z-hz-.06-(hz<.01?n:0),x+hx+.06+(hx<.01?n:0),z+hz+.06+(hz<.01?n:0)])}}return V}
// cuánto puede crecer un mueble hacia una punta sin tocar muros, puertas, ventanas ni otros muebles, y dejando paso adelante
function lugar(p,r,b,la,o,sg,x){const V=vanos(p,r,x.alt),S='alfombra|almohada|espejo|anafe|pileta|campana'+(x.isla?'|banqueta':''),re=new RegExp(S),X=p.F.filter(f=>!x.sin.includes(f)&&!re.test(f.t)&&f.x>r.x1&&f.x<r.x2&&f.z>r.z1&&f.z<r.z2).map(f=>rec(f)),W=p.M.filter(w=>!w.band&&w.ops).map(w=>[Math.min(w.x1,w.x2)-w.e/2,Math.min(w.z1,w.z2)-w.e/2,Math.max(w.x1,w.x2)+w.e/2,Math.max(w.z1,w.z2)+w.e/2]),pu=sg>0?(la?b[2]:b[3]):(la?b[0]:b[1]);let g=0;
 for(let e=.05;e<=x.tope+.001;e+=.05){const q=pu+sg*(e+(x.isla?.85:0)),i=Math.min(pu,q),j=Math.max(pu,q),c=la?[i,b[1],j,b[3]]:[b[0],i,b[2],j],l=la?[r.x1,r.x2]:[r.z1,r.z2];if(i<l[0]-.001||j>l[1]+.001)break;const a=[...c];if(o[0]>0)a[2]+=x.paso;else if(o[0]<0)a[0]-=x.paso;if(o[1]>0)a[3]+=x.paso;else if(o[1]<0)a[1]-=x.paso;if(V.some(v=>pisa(v,c))||W.some(v=>pisa(v,c))||X.some(v=>pisa(v,a)))break;g=e}
 return+g.toFixed(2)}
// cómoda: contra una pared libre, sin tapar puertas ni ventanas y dejando pasar
function comoda(p,r){const X=p.F.filter(f=>!/alfombra|almohada|espejo/.test(f.t)&&f.x>r.x1&&f.x<r.x2&&f.z>r.z1&&f.z<r.z2),V=vanos(p,r,.85);
 for(const L of[1.4,1.2,1,.8,.6])for(const[eje,s]of[['x',1],['x',-1],['z',1],['z',-1]]){const a0=eje==='x'?r.x1:r.z1,a1=eje==='x'?r.x2:r.z2,D=.45;let me=null;for(let a=a0+L/2+.03;a<=a1-L/2-.03;a+=.05){const t=eje==='x'?(s>0?r.z1:r.z2)+s*(D/2+.01):(s>0?r.x1:r.x2)+s*(D/2+.01),f=eje==='x'?{x:a,z:t,w:L,d:D}:{x:t,z:a,w:D,d:L},R=rec(f),P=eje==='x'?[R[0],s>0?R[1]:R[1]-.6,R[2],s>0?R[3]+.6:R[3]]:[s>0?R[0]:R[0]-.6,R[1],s>0?R[2]+.6:R[2],R[3]];if(V.some(v=>pisa(v,R))||X.some(q=>pisa(rec(q),P)))continue;const c=Math.min(a-a0-L/2,a1-a-L/2);if(!me||c<me.c)me={c,f,o:eje==='x'?[0,s]:[s,0]}}if(me)return{t:'comoda',...me.f,h:.8,y:0,o:me.o}}
 return null}
export function muebles(p,c){const mu=c.mu||mu0(),W=mu.m||{},L=[],hb=mu.hb??.3;
 // isla: mueble de 60 cm mirando a la cocina y vuelo del lado de las banquetas para meterlas abajo
 const me0=p.F.find(f=>f.t==='mesada'&&p.R.some(r=>r.g&&f.x>r.x1&&f.x<r.x2&&f.z>r.z1&&f.z<r.z2));
 const una=f=>{const r=p.R.find(r=>f.x>r.x1-.05&&f.x<r.x2+.05&&f.z>r.z1-.05&&f.z<r.z2+.05);if(!r)return;const la=f.w>=f.d;let o=f.t==='comoda'||f.t==='vanitory'?f.o:frente(f,r);
  let tipo=f.t==='mesada'?'base':f.t,nom=f.t==='isla'?'Isla':f.t==='mesada'?(r.g?'Cocina':'Mueble de lavadero'):f.t==='placard'?(r.ch?'Guardado':'Placard, '+r.n.toLowerCase()):f.t==='comoda'?'Cómoda, '+r.n.toLowerCase():'Vanitory, '+r.n.toLowerCase();
  if(tipo==='isla'){o=me0?(la?[0,Math.sign(me0.z-f.z)]:[Math.sign(me0.x-f.x),0]):[-o[0],-o[1]];f.o=o;const B=p.F.filter(q=>q.t==='banqueta'),cz=la?f.z:f.x,atr=cz-(la?o[1]:o[0])*.3;for(const b of B){const v=atr-(la?o[1]:o[0])*.2;if(la)b.z=v;else b.x=v}f.cab=.6;f.hb=hb;const cen=cz-(la?o[1]:o[0])*hb/2;if(la){f.d=.6+hb;f.z=cen}else{f.w=.6+hb;f.x=cen}}
  let id=nom,k=2;while(L.some(q=>q.id===id))id=nom+' '+k++;const g=W[id]||{},coc=tipo==='base'&&r.g,alt0=f.h;
  // alto de placar: hasta 2,40 donde el techo lo permite
  const cie=tipo==='placard'?Math.min(...p.N.map(n=>n.h),...p.C.filter(q=>f.x>q.x1&&f.x<q.x2&&f.z>q.z1&&f.z<q.z2).map(q=>q.y)):0,al=cie>=2.45;if(al&&g.h===2.4)f.h=2.4;
  // largo: se estira hacia las puntas que tengan lugar; en la cocina la heladera acompaña
  const l0=la?f.w:f.d,he=coc?p.F.find(q=>q.t==='heladera'&&Math.abs(la?q.z-f.z:q.x-f.x)<.3&&Math.abs(Math.abs(la?q.x-f.x:q.z-f.z)-l0/2-(la?q.w:q.d)/2)<.15):null,hs=he?Math.sign(la?he.x-f.x:he.z-f.z):0,fr=[-1,1].map(sg=>lugar(p,r,rec(hs===sg?he:f),la,o,sg,{alt:hs===sg?he.h:tipo==='placard'?2.1:alt0,isla:tipo==='isla',sin:[f,he],paso:tipo==='isla'?0:tipo==='placard'?.55:tipo==='base'?.75:.6,tope:3})),mx=Math.min(tipo==='isla'?3.6:6,l0+(tipo==='isla'?2*Math.min(...fr):fr[0]+fr[1])),mn=coc?l0:Math.min(l0,{placard:.8,isla:1.2,vanitory:.5}[tipo]||.6);
  if(g.l){const l=Math.max(mn,Math.min(mx,g.l)),e=l-l0;let a,b;if(tipo==='isla')a=b=e/2;else if(e>=0){const ch=fr[0]<=fr[1]?0:1,x=Math.min(e,fr[ch]);[a,b]=ch?[e-x,x]:[x,e-x]}else[a,b]=fr[0]>fr[1]?[e,0]:[0,e];const mv=(b-a)/2;if(la){f.w=l;f.x+=mv}else{f.d=l;f.z+=mv}if(he){const d=hs*(hs<0?a:b);if(la)he.x+=d;else he.z+=d}
   if(tipo==='vanitory')for(const q of p.F)if(q.t==='espejo'&&Math.abs(la?q.x-f.x+mv:q.z-f.z+mv)<.12&&Math.hypot(q.x-f.x,q.z-f.z)<1.5){if(la){q.x+=mv;q.w=l*.8}else{q.z+=mv;q.d=l*.8}}
   if(tipo==='isla'){const B=p.F.filter(q=>q.t==='banqueta'),n=Math.max(2,Math.min(5,Math.floor((l-.2)/.65)));while(B.length>n)p.F.splice(p.F.indexOf(B.pop()),1);while(B.length&&B.length<n){const q={...B[0]};B.push(q);p.F.push(q)}B.forEach((q,i)=>{const u=(la?f.x:f.z)-l/2+l*(i+.5)/B.length;if(la)q.x=u;else q.z=u})}}
  // cocina: el horno va abajo del anafe, en una torre en la punta o no va
  const eje=la?'x':'z',lar=la?'w':'d',an=coc&&p.F.find(q=>q.t==='anafe'&&Math.abs(q.x-f.x)<f.w&&Math.abs(q.z-f.z)<f.d),avi=[];if(coc&&g.ho==='t'){const sg=an&&Math.abs(an[eje]-f[eje])>.1?Math.sign(an[eje]-f[eje]):-hs||1,L=f[lar];if(L<2.05)avi.push('La torre necesita 2,05 m de cocina: estirala o agrandá la casa.');else{f[lar]=L-.6;f[eje]-=sg*.3;const t={t:'torre',x:f.x,z:f.z,w:f.w,d:f.d,h:2.2,y:0,o};t[lar]=.6;t[eje]=f[eje]+sg*L/2;p.F.push(t);const lm=f[eje]+sg*((L-.6)/2-.32);if(an&&(an[eje]-lm)*sg>0){const d=lm-an[eje];for(const q of p.F)if(q===an||q.t==='campana'&&Math.abs(q.x-an.x)<.4&&Math.abs(q.z-an.z)<.4&&q!==an)q[eje]+=d}
    t.q={id:'Torre de horno',nom:'Torre de horno',tipo:'torre',r:r.n,l:.6,f:la?f.d:f.w,h:2.2,o,la,M:[{a:-.3,w:.6,fijo:true,t:'t'}],ab:0,no:!!(W['Torre de horno']||{}).no,hb:0,x:t.x,z:t.z,lim:[.6,.6]}}}
  if(an&&(g.ho==='n'||g.ho==='t'&&!avi.length))an.sh=1;
  const l=la?f.w:f.d,A=la?f.x:f.z;let M=[];
  if(tipo==='base'&&r.g){const pi=p.F.find(q=>q.t==='pileta'&&Math.abs(q.x-f.x)<f.w&&Math.abs(q.z-f.z)<f.d),fx=[];if(an){let a=(la?an.x:an.z)-A-.3;a=Math.max(-l/2,Math.min(l/2-.6,a));fx.push([a,.6,an.sh?'x':'o'])}if(pi){const wp=.8;let a=(la?pi.x:pi.z)-A-wp/2;a=Math.max(-l/2,Math.min(l/2-wp,a));if(fx.length&&a<fx[0][0]+.6&&a+wp>fx[0][0])a=a<fx[0][0]?Math.max(-l/2,fx[0][0]-wp):fx[0][0]+.6;fx.push([a,wp,'s'])}if(g.lv){const S=fx.find(q=>q[2]==='s'),ok=a=>a>=-l/2-.001&&a+.6<=l/2+.001&&fx.every(q=>a+.6<=q[0]+.001||a>=q[0]+q[1]-.001),a=(S?[S[0]+S[1],S[0]-.6]:[]).concat([-l/2,l/2-.6]).find(ok);if(a===undefined)avi.push('El lavavajillas no entra: hacen falta 60 cm libres. Estirá la cocina.');else fx.push([a,.6,'v'])}
    fx.sort((a,b)=>a[0]-b[0]);let u=-l/2;for(const q of[...fx,[l/2,0,'']]){const e=q[0]-u;if(e>.25)for(const[a,w]of parte(u,q[0],g.n||.55))M.push([a,w,'']);else if(e>.004)M.push([u,e,'f']);if(q[1])M.push(q[2]==='x'?[q[0],q[1],'']:q);u=q[0]+q[1]}}
  else M=parte(-l/2,l/2,g.n||{isla:.6,placard:.85,comoda:.7,vanitory:1.2,base:.6}[tipo]).map(([a,w])=>[a,w,'']);
  // lo que viene de arranque
  const pr=M.findIndex(m=>m[2]==='o'||an&&an.sh&&m[1]===.6&&!m[2]&&Math.abs(m[0]+.3+A-an[eje])<.2);let j=0;const dfl=(m,i)=>tipo==='base'?(r.g&&pr>=0&&(Math.abs(i-pr)===1||i===pr)?'c':'p'):tipo==='isla'?(i===0||i===M.length-1?'c':'p'):tipo==='placard'?(r.ch?'e':i%2?'b':'m'):'c';
  M=M.map((m,i)=>{const lib=!m[2],s=lib?(g.s||'')[j++]:'';return{a:m[0],w:m[1],fijo:!lib,t:lib?(s&&TIPO[tipo][s]?s:dfl(m,i)):m[2]}});
  f.q={id,nom:id,tipo,r:r.n,l,f:tipo==='isla'?.6:la?f.d:f.w,h:f.h,o,la,M,ab:tipo==='placard'&&(g.a??(r.ch?1:0))?1:0,no:!!g.no,hb:tipo==='isla'?hb:0,x:f.x,z:f.z,lim:[+mn.toFixed(2),+mx.toFixed(2)],al,avi,coc:coc?{ho:g.ho||'a',lv:!!g.lv,ae:!!g.ae}:null};L.push(f.q);const t=p.F.find(q=>q.t==='torre'&&q.q&&!L.includes(q.q));if(t)L.push(t.q)};
 for(const f of[...p.F])if(['mesada','isla','placard','vanitory'].includes(f.t))una(f);
 for(const r of p.R)if(/^(Suite|Dormitorio)/.test(r.n)){const q=comoda(p,r);if(q){p.F.push(q);una(q)}}
 p.F=p.F.filter(f=>!(f.q&&f.q.no&&f.t==='comoda'));p.MU=L;return L}
// aéreos de cocina: ocupan la pared libre sobre la mesada, sin tapar ventanas ni la campana
export function aereos(p,c){const W=(c.mu&&c.mu.m)||{},m=p.F.find(f=>f.q&&f.q.coc);if(!m||!W.Cocina||!W.Cocina.ae)return;const q=m.q,la=q.la,[ox,oz]=q.o,eje=la?'x':'z',A=m[eje],esp=(la?m.z:m.x)-(la?oz:ox)*q.f/2,no=[];
 for(const f of p.F)if(f.t==='campana'&&Math.abs(f.x-m.x)<m.w&&Math.abs(f.z-m.z)<m.d)no.push([f[eje]-.31,f[eje]+.31]);
 for(const w of p.M){if(w.band||Math.abs(w.x2-w.x1)>Math.abs(w.z2-w.z1)!==la)continue;if(Math.abs((la?w.z1:w.x1)-esp)>.35)continue;const s=Math.sign(la?w.x2-w.x1:w.z2-w.z1),w0=la?w.x1:w.z1;for(const o of w.ops)if(o.y1>1.45&&o.y0<2.2){const a=w0+s*o.s,b=w0+s*(o.s+o.w);no.push([Math.min(a,b)-.06,Math.max(a,b)+.06])}}
 no.sort((a,b)=>a[0]-b[0]);let u=A-q.l/2,k=1;const T=[];for(const n of[...no,[A+q.l/2,9e9]]){const e=Math.min(n[0],A+q.l/2);if(e-u>=.35)T.push([u,e]);u=Math.max(u,n[1])}
 if(!T.length)q.avi.push('No queda pared libre para los aéreos: la ocupan las ventanas y la campana.');
 for(const[a,b]of T){const id='Aéreos'+(k>1?' '+k:'');k++;const g=W[id]||{},l=b-a,t=esp+(la?oz:ox)*.175,f={t:'aereo',x:la?(a+b)/2:t,z:la?t:(a+b)/2,w:la?l:.35,d:la?.35:l,h:.75,y:1.45,o:q.o};let j=0;const M=parte(-l/2,l/2,g.n||.5).map(([a,w])=>{const s=(g.s||'')[j++];return{a,w,fijo:false,t:TIPO.aereo[s]?s:'p'}});
  f.q={id,nom:id,tipo:'aereo',r:q.r,l,f:.35,h:.75,o:q.o,la,M,ab:0,no:!!g.no,hb:0,x:f.x,z:f.z,lim:[l,l]};p.F.push(f);p.MU.push(f.q)}}
// mesadas: superficie con sus vuelos y el zócalo de 10 cm contra la pared
export const m2mes=L=>L.filter(q=>!q.no&&(q.tipo==='base'||q.tipo==='isla')).reduce((s,q)=>s+(q.tipo==='isla'?(q.l+.04)*(q.f+q.hb+.02):(q.l+.02)*(q.f+.02)+q.l*.1),0);
// alzado con medidas: sirve para elegir en pantalla y para la hoja del taller. sel: módulo elegido
export function alzado(q,{sel=-1,int=false,cotas=true,col='#f7f7f5',fs=0}={}){const Z=fs||Math.max(15,q.l*8,q.h*11),S=300,E=cotas?Math.max(34,Z*1.7):6,H=q.h,W=q.l*S+E*2+(cotas?Z:0),A=H*S+E*2,X=a=>E+(cotas?Z:0)+(a+q.l/2)*S,Y=v=>E+(H-v)*S,R=(x,y,w,h,k,e='')=>`<rect x="${X(x).toFixed(1)}" y="${Y(y+h).toFixed(1)}" width="${(w*S).toFixed(1)}" height="${(h*S).toFixed(1)}" class="${k}"${e}/>`,ln=(x1,y1,x2,y2,k)=>`<line x1="${X(x1).toFixed(1)}" y1="${Y(y1).toFixed(1)}" x2="${X(x2).toFixed(1)}" y2="${Y(y2).toFixed(1)}" class="${k}"/>`,T=(x,y,t,k='t',r='')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${k}"${r}>${t}</text>`;let o='';
 const zo=q.tipo==='aereo'?0:q.tipo==='vanitory'?.38:q.tipo==='placard'||q.tipo==='comoda'?.08:.1,to=q.tipo==='base'||q.tipo==='isla'?.04:q.tipo==='comoda'?.02:q.tipo==='vanitory'?.03:0;
 if(q.tipo!=='vanitory'&&zo)o+=R(-q.l/2,0,q.l,zo,'zo');if(to)o+=R(-q.l/2-.01,H-to,q.l+.02,to,'me');
 q.M.forEach((m,i)=>{const y0=zo,h=H-to-zo,x=m.a+.004,w=m.w-.008,k='mo'+(i===sel?' el':'')+(m.fijo?' fi':'');o+=`<g data-m="${i}" class="${k}">`+R(m.a,y0,m.w,h,'ca');const ce=!q.ab,np=m.w>.62?2:1;
  if(m.t==='l'){o+=R(m.a,0,m.w,H-to,'hu')}
  else if(m.t==='v'){o+=R(x,y0,w,h,'la')+R(x+.05,y0+h-.09,w-.1,.02,'zo')+T(X(m.a+m.w/2),Y(.4),'lavav.','q')}
  else if(m.t==='t'){o+=R(x,y0,w,.34,'pu')+R(x,y0+.345,w,.34,'pu')+R(x,.83,w,.59,'ho')+R(x+.05,1.33,w-.1,.02,'ti')+R(x,1.44,w,H-1.445,'pu')}
  else if(m.t==='o'){o+=R(x,y0+.12,w,.59,'ho')+R(x+.05,y0+.6,w-.1,.02,'ti')}
  else if(q.tipo==='placard'){const f=m.t;const my=H-.4;if(ce&&!int){for(let j=0;j<np;j++)o+=R(m.a+m.w/np*j+.003,y0+.003,m.w/np-.006,h-.006,'pu');}
   else o+=R(m.a+.018,y0+.018,m.w-.036,h-.036,'hu');
   if(!ce||int){o+=ln(m.a,my,m.a+m.w,my,'es');if(f==='e')for(let j=1;j<5;j++)o+=ln(m.a,y0+(my-y0)*j/5,m.a+m.w,y0+(my-y0)*j/5,'es');else o+=ln(m.a+.03,my-.08,m.a+m.w-.03,my-.08,'ba')}
   if(f==='m'&&(!ce||int))for(let j=0;j<3;j++)o+=R(x+.018,y0+.02+j*.2,w-.036,.19,'pu')+R(x+w/2-.06,y0+.13+j*.2,.12,.012,'ti');if(ce&&!int&&f!=='b')o+=T(X(m.a+m.w/2),Y(.35),f==='m'?'cajones adentro':'estantes','q');if(ce&&!int&&f==='b')o+=T(X(m.a+m.w/2),Y(.35),'barral','q')}
  else if(m.t==='c'){const n=q.tipo==='vanitory'?2:q.tipo==='comoda'?4:3,g=.02,hh=(h-g)/n;for(let j=0;j<n;j++)o+=R(x,y0+j*hh+.002,w,hh-g,'pu')}
  else if(m.t==='h')o+=R(m.a+.018,y0+.018,m.w-.036,h-.036,'hu')+`<rect x="${X(m.a+.018).toFixed(1)}" y="${Y(y0+h-.018).toFixed(1)}" width="${((m.w-.036)*S).toFixed(1)}" height="${((h-.036)*S).toFixed(1)}" fill="#00000024"/>`+ln(m.a,y0+h/2,m.a+m.w,y0+h/2,'es');
  else if(m.t==='p'||m.t==='s'){for(let j=0;j<np;j++)o+=R(m.a+m.w/np*j+.002,y0+.002,m.w/np-.004,h-.03,'pu');if(int&&m.t==='p')o+=ln(m.a,y0+h/2,m.a+m.w,y0+h/2,'es ds')}
  if(cotas)o+=T(X(m.a+m.w/2),A-E*.28,Math.round(m.w*1000),'c');o+=R(m.a,0,m.w,H,'tk')+'</g>'});
 if(cotas)o+=T(X(0),E*.62,`${Math.round(q.l*1000)} mm`,'c')+T(Z,Y(H/2),Math.round(H*1000),'c',` transform="rotate(-90 ${Z.toFixed(1)} ${Y(H/2).toFixed(1)})"`);
 return`<svg viewBox="0 0 ${W.toFixed(0)} ${A.toFixed(0)}" xmlns="http://www.w3.org/2000/svg"><style>.ca{fill:${col};stroke:#33383d;stroke-width:1.2}.pu{fill:${col};stroke:#33383d;stroke-width:1.2}.hu{fill:${col};stroke:#33383d;stroke-width:1}.ho{fill:#1b1e20}.ti{fill:#8b949b}.la{fill:#c3c9cc;stroke:#33383d;stroke-width:1.2}.zo{fill:#1c1f21}.me{fill:#b9b7b1;stroke:#33383d;stroke-width:1}.es{stroke:#33383d;stroke-width:3}.ds{stroke-dasharray:7 5;stroke-width:1.5}.ba{stroke:#7f888e;stroke-width:5}.tk{fill:transparent}.el .tk{fill:#ffb34733;stroke:#ffb347;stroke-width:4}.c{font:600 ${Z.toFixed(1)}px Arial,sans-serif;fill:var(--ct,#1e2327);text-anchor:middle}.q{font:500 ${(Z*.85).toFixed(1)}px Arial,sans-serif;fill:#5c6168;text-anchor:middle}</style>${o}</svg>`}
