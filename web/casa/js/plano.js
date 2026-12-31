import {muebles,aereos} from './muebles.js';
import {llega,estructura,tapado,ajusta} from './estructura.js';
import {cimiento} from './cimiento.js';
// Casa parametrica: de aca salen la planta, el 3D, el recorrido y los metros. Medidas en metros.
export const D=4, E=.2, I=.1, HN=3, HA=2.6, GAL=3, NUC=2.4, PAS=1.05, HB=2.9;
// medidas de cada forma. L y W: [mínimo, máximo, la de arranque, el tope de siempre, la justa]. Del tope de siempre al máximo también crecen los dormitorios y los baños
// uno por dormitorio en el granero de 2: van uno a cada lado, y alcanza con menos largo. El lavadero aparte o el segundo baño piden más
export const LADOS=c=>c.forma==='granero'&&c.dorm===2&&c.ban==='todos',conToi=c=>c.toi?c.toi==='si':c.forma==='dos';
export const TAM=(f,d,x)=>{const t=TAM0(f,d);if(f!=='granero'||!x)return t;const b=x.ban==='todos';if(d===2&&b)return{L:[7.8,10.2,8.1,9],W:[5.5,8,6,7.2]};if(d===3&&b)return{L:[10.9,13.8,11.4,12.9],W:t.W};return d<3&&x.toi==='si'?{L:t.L.map(v=>+(v+1.3).toFixed(2)),W:t.W}:t};
const TAM0=(f,d)=>f==='granero'?{1:{L:[6,9.6,6.6,7.8],W:[5,8,5.5,7]},2:{L:[8.7,13.2,9.3,11.1],W:[5.5,8.5,6,7.5]},3:{L:[9.3,13.8,9.9,12],W:[6,8.5,7,8]}}[d]:f==='ele'?{L:[9.3,13.5,[9.6,10.2,10.5][d-1],12],W:[5.1,7.5,5.5,6.5]}:f==='u'?{L:[6.6,11.4,[6.6,7.2,7.8][d-1],9.6],W:[5.1,7.5,5.5,6.5]}:f==='dos'?{L:[5.4,11.4,[6,7.2,7.8][d-1],9.6],W:[5.5,7.5,5.5,6.5]}:f==='mini'?{L:[3.6,6.6,5.4,6.6,4.8],W:[4.5,6,5,6,4.7]}:{L:[5.4,11.4,[6,7.2,7.8][d-1],9.6],W:[5.1,7.5,5.5,7]};
// tamaños que se ofrecen: 5 mínima, 0 justa, 1 cómoda, 2 amplia, 3 grande, 4 máxima
export const TAMS=f=>f==='mini'?[5,0,1,2]:[0,1,2,3,4],NTAM=['Justa','Cómoda','Amplia','Grande','Máxima','Mínima'],tamv=(f,t)=>TAMS(f).includes(t)?t:f==='mini'?2:0;
const crece=(f,d,L,x)=>{const[,b,,o]=TAM(f,d,x).L;return b>o&&L>o?(L-o)/(b-o):0};
// cuántos dormitorios admite cada forma
export const DORM=f=>f==='mini'?2:3;
// cada estilo es una casa completa: techo, alero y materiales. El moderno va con caños cuadrados en la galería y sin alero saliente
const LAP=4; // distancia mayor entre postes de galería, en metros
export const PEND=.36,ALE=.6; // pendiente y largo del alero, iguales en todos los estilos
export const ESTILO={garzon:{pend:PEND,al:ALE,ext:'chapa',techo:'negro',pext:'ladrillo',piso:'porcelanato'},nordico:{pend:PEND,al:ALE,cub:'dosaguas',ale:'marco',ext:'pino',techo:'negro',pext:'deck',piso:'vinilico'},ranchero:{pend:PEND,al:ALE,ext:'blanco',techo:'rojo',pext:'ladrillo',piso:'lapacho'},
 campo:{pend:PEND,al:ALE,cub:'dosaguas',ext:'blanco',techo:'rojo',pext:'ladrillo',piso:'porcelanato',cint:'pino'},moderno:{pend:PEND,al:ALE,cub:'plano',ext:'rmar',techo:'negro',pext:'cemento',piso:'porcelanato',ciel:'lapacho',bano:'gris',ale:'ras',gmat:'cano'},
 shed:{pend:PEND,al:ALE,cub:'inclinado',ale:'ras',ext:'lapacho',techo:'negro',pext:'deck',piso:'vinilico',ciel:'lapacho'},japandi:{pend:PEND,al:ALE,cub:'cuatro',ext:'pino',cex:'azul',techo:'grafito',pext:'deck',piso:'vinilico',cint:'euca',ciel:'euca',bano:'madera',bpa:'claro'},
 costero:{pend:PEND,al:ALE,ext:'blanco',techo:'zinc',pext:'cemento',piso:'porcelanato',ciel:'euca',cano:'galva'}};
// revestimiento de afuera: primero el material y después su color. 'propio' es el de fábrica: chapa negra, pino natural, revoque marfil
// techo: color de la chapa, y perfil de la chapa en techo y pared
export const TCO={negro:'#2b2f32',gris:'#7f888e',zinc:'#b9c2c7',rojo:'#7d2f25',tierra:'#574539',blanco:'#f3f4f4',grafito:'#4b5053',verde:'#4f5b45',azul:'#33475a',terracota:'#a3593a'},PER={ondu:'ondulada',trap:'trapezoidal'};
export const CEX={propio:'',blan:'#efece4',aren:'#d2bf9f',grei:'#b9b0a2',gris:'#8f9496',graf:'#4b5053',negr:'#1f2123',zinc:'#b9c2c7',oliv:'#5f6650',terr:'#a3593a',azul:'#33475a',rojo:'#7d2f25'},
 FAM={chapa:['propio','blan','zinc','gris','graf','oliv','terr','azul','rojo'],pino:['propio','blan','negr','aren','gris','graf','oliv','terr','azul','rojo'],lapacho:['propio'],rmar:['propio','blan','aren','grei','gris','graf','negr','oliv','terr','azul']};
const NCE={blan:['blanca','blanco'],aren:['arena'],grei:['greige'],gris:['gris'],graf:['grafito'],negr:['negra','negro'],zinc:['zinc'],oliv:['verde oliva'],terr:['terracota'],azul:['azul noche'],rojo:['rojo teja']},nce=(k,m)=>NCE[k][m]||NCE[k][0];
// los nombres viejos (tabla blanca, revoque arena, revoque greige) pasan a material más color
export const EXN=o=>{const v={blanco:['pino','blan'],rare:['rmar','aren'],rgre:['rmar','grei']}[o.ext],ext=v?v[0]:FAM[o.ext]?o.ext:'chapa';let cex=o.cex||'propio';if(v&&cex==='propio')cex=v[1];if(!FAM[ext].includes(cex))cex=v?v[1]:'propio';return{...o,ext,cex,...(o.marc==='pvc'&&o.pvcc==='grafito'?{vid:'dvh'}:{})}};
// clave de precio: el pino pintado cuesta distinto del natural
export const extp=o=>{const{ext,cex}=EXN(o);return ext==='rmar'?'revoque':ext==='pino'&&cex!=='propio'?'blanco':ext};
export const nomCex=(ext,k)=>k==='propio'?{chapa:'Negra',pino:'Natural',lapacho:'Natural',rmar:'Marfil'}[ext]:(n=>n[0].toUpperCase()+n.slice(1))(nce(k,ext==='chapa'?0:1));
export const nomExt=o=>{const{ext,cex}=EXN(o);return ext==='lapacho'?'lapacho':ext==='pino'?cex==='propio'?'pino':'pino pintado de '+nce(cex,1):(ext==='chapa'?'chapa '+(o.pfa==='trap'?'trapezoidal ':''):'revoque ')+(cex==='propio'?ext==='chapa'?'negra':'marfil':nce(cex,ext==='chapa'?0:1))};
// cambiar de material arranca con su color de fábrica
// baños: el piso, la pared y la ducha se eligen por separado. 'igual' sigue al anterior. Parte de cada uno en los metros de porcelanato
export const BPOR=['claro','gris','grafito','marmol','madera'],BCOL={verde:'#3f5f4d',azul:'#34506b',terra:'#a8603f',negro:'#25282a'},NBC={claro:'claro',gris:'gris cemento',grafito:'grafito',marmol:'símil mármol',madera:'símil madera',verde:'azulejo verde',azul:'azulejo azul',terra:'azulejo terracota',negro:'azulejo negro'};
export const banP=o=>{const piso=o.bano||'claro',pared=(o.bpa||'igual')==='igual'?piso:o.bpa,ducha=(o.bdu||'igual')==='igual'?pared:o.bdu;return{piso,pared,ducha}},
 banW=(o,k)=>{const b=banP(o);return(b.piso===k?.2:0)+(b.pared===k?.58:0)+(b.ducha===k||k==='claro'&&BCOL[b.ducha]?.22:0)},
 banN=o=>{const b=banP(o),n=k=>(BCOL[k]?'':'porcelanato ')+NBC[k];return b.piso===b.pared&&b.pared===b.ducha?n(b.piso):b.pared===b.ducha?`piso en ${n(b.piso)} y pared en ${n(b.pared)}`:b.piso===b.pared?`${n(b.piso)} y ducha en ${n(b.ducha)}`:`piso en ${n(b.piso)}, pared en ${n(b.pared)} y ducha en ${n(b.ducha)}`};
// el techo Nórdico es a dos aguas, sin alero y con marco: en pantalla es un techo más
export const techoDe=o=>o.cub==='dosaguas'&&o.ale==='marco'?'nordico':o.cub;
// parrillero y horno: una sola pregunta. 'gale' es de la web, 'parr' del configurador
export const paDe=o=>o.forma==='dos'?o.pdo==='no'?'no':o.horb==='si'?'horno':'si':('gale'in o?o.gale===3:o.parr)?o.horb==='si'?'horno':'si':'no';
export const NPA={granero:'El parrillero suma una galería techada atrás, junto a la cocina.',barra:'El parrillero va en la galería del costado, frente al estar.',mini:'El parrillero va en la galería del costado, frente al estar.',ele:'Va en la galería del patio. El horno completa el rincón entre las dos galerías.',u:'Va en la galería del patio.',dos:'Va entre los dos módulos, bajo el mismo techo.'};
const conPa=(o,v)=>{const on=v!=='no',horb=v==='horno'?'si':'no';if(o.forma==='dos')return{...o,horb,pdo:on?'si':'no',...('parr'in o&&!on?{parr:false}:{})};if('gale'in o){const li=o.forma==='barra'||o.forma==='mini';return{...o,horb,gale:on?3:o.gale===3?(li||o.gp==='si'?2:1):o.gale,...(on&&o.gale!==3?{gp:o.gale===(li?1:2)||li&&o.gp==='si'?'si':'no'}:{})}}return{...o,horb,parr:on,parrx:on&&!!o.parrx,gal:on&&(o.forma==='ele'||o.forma==='u')?true:o.gal}};
// el PVC europeo viene siempre con doble vidrio bajo emisivo
export const EURO=o=>o.marc==='pvc'&&o.pvcc==='grafito';
// cambiar el piso del baño no toca la pared: si iba igual al piso, queda con el que tenía
export const con=(o,k,v)=>{const q=con0(k==='bano'&&o.bpa==='igual'?{...o,bpa:o.bano}:o,k,v);return EURO(q)&&q.vid==='simple'?{...q,vid:'dvh'}:q};
const con0=(o,k,v)=>k==='pa'?conPa(o,v):k==='gale'&&(o.forma==='barra'||o.forma==='mini')?{...o,gale:v>1&&o.gale===3?3:v===4?2:v,gp:v===4?'si':'no'}:k==='gale'&&o.gale===3&&v?{...o,gp:v===2?'si':'no'}:k==='estilo'?{...o,estilo:v,...receta(v)}:k==='cub'?v==='nordico'?{...o,cub:'dosaguas',ale:'marco'}:{...o,cub:v,ale:o.ale==='marco'?'cae':o.ale}:k==='ext'?{...o,ext:v,cex:'propio'}:k==='forma'&&(v==='dos')!==(o.forma==='dos')?{...o,forma:v,toi:v==='dos'?'si':'no'}:{...o,[k]:v};
// despliega los colores del material elegido
export function colores(form,o){const c=EXN(o),fs=form.querySelector('[name=cex]')?.closest('fieldset');if(!fs)return;fs.hidden=c.ext==='lapacho';form.querySelector('[name=pfa]').closest('fieldset').hidden=c.ext!=='chapa';const B={chapa:'#2b2f32',pino:'#c69c64',rmar:'#e4dfd3'}[c.ext];for(const i of fs.querySelectorAll('[name=cex]')){const k=i.value,s=i.nextElementSibling;i.closest('label').hidden=!FAM[c.ext].includes(k);i.checked=c.cex===k;s.querySelector('b').textContent=nomCex(c.ext,k);const h=CEX[k]||B;s.querySelector('i').style.background=c.ext==='chapa'?`repeating-linear-gradient(90deg,${h} 0 4px,color-mix(in srgb,${h} 72%,${k==='propio'?'#fff':'#000'}) 4px 6px)`:c.ext==='pino'?`repeating-linear-gradient(90deg,${h} 0 9px,color-mix(in srgb,${h} 70%,#000) 9px 10px)`:h}}
// lo que cada estilo propone al elegirlo; después se cambia todo
export const receta=e=>{const{pend,al,...r}=ESTILO[e]||ESTILO.garzon;return{cub:'dosaguas',ale:'cae',bpa:r.bano||'claro',bdu:'igual',gmat:'madera',cano:'negro',bano:'claro',inte:'yeso',cint:'yeso',puer:'blanca',fron:'tri',ciel:'pino',luz:'sin',cema:'igual',pte:'ondu',pfa:'ondu',...EXN(r)}};
const tejado=(cub,es,W,h)=>({tipo:cub,h,sg:1,pend:cub==='dosaguas'||cub==='cuatro'?es.pend:cub==='inclinado'?.13:0,al:cub==='plano'?0:es.ale==='cae'?es.al:.04});
export const PRET=.8, MAR=.9; // alto del pretil y salida del marco
export const alto=n=>u=>n.tipo==='cuatro'?n.h+Math.min(n.hw-Math.abs(u),n.v1>n.v0?(n.v1-n.v0)/2:1e9)*n.pend:n.tipo==='dosaguas'?n.h+(n.hw-Math.abs(u))*n.pend:n.tipo==='inclinado'?n.h+(u*n.sg+n.hw)*n.pend:n.h;
// los cuatro faldones de un techo a cuatro aguas: polígono en planta (u cruza, v a lo largo) y altura en cada punto
export function aguas(n,al=n.al){const{hw,v0,v1,h,pend}=n,L=v1-v0,m=Math.min(hw,L/2),s=hw-m,a=hw+al,b=v0-al,c=v1+al,r0=[0,v0+hw],r1=[0,v1-hw],q=(v0+v1)/2,o=[];
 for(const k of[-1,1]){o.push({k,p:L>=2*hw?[[k*a,b],[k*a,c],r1,r0]:[[k*a,b],[k*a,c],[k*s,q]],h:(u,v)=>h+(hw-k*u)*pend});o.push({k,v:1,p:L>=2*hw?[[-a,k>0?c:b],[a,k>0?c:b],k>0?r1:r0]:[[-a,k>0?c:b],[a,k>0?c:b],[s,q],[-s,q]],h:(u,v)=>h+(k>0?v1-v:v-v0)*pend})}return o}
// ventana del fronton: triangular, redonda, apaisada o sin ventana. Coordenadas sobre el muro
export function fronton(w,t=w.fr||'tri'){if(!w.fronton||t==='sin')return null;const l=Math.hypot(w.x2-w.x1,w.z2-w.z1),hw=l/2,hb=w.top[0][1],k=Math.min(hw-(w.fronton>1?.55:.9),w.fronton>1?3:2.6),y=hb-.22,f=s=>altoMuro(w,s)-.34;if(f(hw)<y+.4)return null;
 if(t==='red'){const co=Math.cos(Math.atan((altoMuro(w,hw)-hb)/hw)),R=f(hw)+.1-y,q=Math.min(.75,R*co/(1+co));return{t,c:[hw,y+q],r:q,m2:Math.PI*q*q}}
 if(t==='rec'){const a=Math.min(1.3,k*.6),h=f(hw-a)-y;if(h<.25)return null;return{t,p:[[hw-a,y],[hw+a,y],[hw+a,y+h],[hw-a,y+h]],m2:2*a*h}}
 if(f(hw-k)<=y+.05)return null;return{t,p:[[hw-k,y],[hw+k,y],[hw+k,f(hw+k)],[hw,f(hw)],[hw-k,f(hw-k)]],m2:k*(f(hw)+f(hw-k)-2*y)}}
// cambios a mano en las ventanas: correr, medidas y tipo, siempre dentro del muro y sin pisar otra abertura
// cuánto pesa cada abertura contra una corrediza de la misma superficie: los paños fijos menos, las chicas que abren y las redondas bastante más
export const PESOV={corrediza:[1,1],fijo:[.7755,.5],abrir:[1.344,1.462],redonda:[2.9,2.28]},pesoV=(t,m)=>{const[k,n]=PESOV[t]||PESOV.corrediza;return Math.max(n,k*m)},
 // PVC blanco: referencia local. PVC europeo grafito: cotización de noviembre de 2026, llevada a corrediza equivalente
 FABV=c=>(c.vid==='simple'?.83:1)*(c.marc==='pvc'?1.34*(c.pvcc==='grafito'?1.2:1):1);
export const TIPOV={corrediza:'Corrediza',abrir:'De abrir',fijo:'Paño fijo',redonda:'Redonda'};
// un poste de galería pegado al muro nunca queda delante de un vidrio: ahí va un tramo de muro, la abertura se corre a un lado y del otro, si hay lugar, queda un paño fijo
function librapostes(p){for(const w of p.M){if(!w.n||w.band)continue;const l=Math.hypot(w.x2-w.x1,w.z2-w.z1),dx=(w.x2-w.x1)/l,dz=(w.z2-w.z1)/l;for(const[x,z]of p.co){const s=(x-w.x1)*dx+(z-w.z1)*dz;if(s<0||s>l||Math.abs((x-w.x1)*dz-(z-w.z1)*dx)>.45)continue;const a=s-.2,b=s+.2;(w.no||=[]).push([a,b]);
  w.ops=w.ops.flatMap(o=>{if(o.k!=='v'&&o.k!=='c'||o.s+o.w<=a||o.s>=b)return[o];const L=a-o.s,R=o.s+o.w-b,iz=L>=R,g=iz?{...o,w:L}:{...o,s:b,w:R},ch=iz?R:L;return ch>=.6?[g,{...o,s:iz?b:o.s,w:ch,k:'v',t:'fijo'}].sort((u,v)=>u.s-v.s):[g]})}}}
// techo a un agua: ventanas apaisadas en lo alto del muro alto, arriba de los ventanales del estar y de los dormitorios y con su mismo ancho
function altas(p){for(const n of p.N)if(n.tipo==='inclinado')for(const w of p.M){if(!w.n||w.band||w.pico)continue;const X=n.eje==='x',c=X?w.z1:w.x1,d=X?w.z2:w.x2,v=X?(w.x1+w.x2)/2:(w.z1+w.z2)/2;if(Math.abs(c-d)>.02||Math.abs(c-n.c-n.sg*(n.hw-.1))>.06||v<n.v0-.1||v>n.v1+.1)continue;
 const y1=+(w.top[0][1]-.32).toFixed(2),y0=+Math.max(2.5,y1-.5).toFixed(2);if(y1-y0<.35)continue;for(const o of w.ops.filter(o=>(o.k==='v'||o.k==='c')&&o.w>=1.2&&o.y1<y0-.12)){const s=(o.s+o.w/2)/w.top[w.top.length-1][0],x=w.x1+(w.x2-w.x1)*s+w.n[0]*.5,z=w.z1+(w.z2-w.z1)*s+w.n[1]*.5;if(p.Y.some(t=>{const[u,v]=t.eje==='x'?[x,z]:[z,x];return u>Math.min(t.a,t.b)&&u<Math.max(t.a,t.b)&&v>t.c0&&v<t.c1}))continue; // bajo una galería no entra luz
  w.ops.push({s:o.s,w:o.w,y0,y1,k:'v',t:'fijo',alta:1})}}}
function ventanas(p,va){let a0=0,a1=0,q0=0,q1=0;const ar=(o,t)=>t==='redonda'?Math.PI/4*Math.min(o.w,o.y1-o.y0)**2:o.w*(o.y1-o.y0);p.vanos=[];
 p.M.forEach((w,i)=>{if(!w.n||w.band)return;const l=Math.hypot(w.x2-w.x1,w.z2-w.z1);w.ops.forEach((o,j)=>{if(o.k!=='v'&&o.k!=='c')return;o.id=i+':'+j;o.or={s:o.s,w:o.w,y0:o.y0,y1:o.y1}});
  w.ops.forEach((o,j)=>{if(!o.id)return;const q=(va||{})[o.id],piso=o.y0<.05,S=[...w.ops].filter(x=>x!==o),c0=o.s+o.w/2;let lo=.32,hi=l-.32;for(const x of S){if(x.s+x.w/2<c0)lo=Math.max(lo,x.s+x.w+.14);else hi=Math.min(hi,x.s-.14)}for(const[a,b]of w.no||[]){if((a+b)/2<c0)lo=Math.max(lo,b);else hi=Math.min(hi,a)}
   lo=Math.min(lo,o.s);hi=Math.max(hi,o.s+o.w);o.lim={lo,hi,ymax:Math.max(o.y1,Math.min(2.4,altoMuro(w,Math.max(.3,lo))-.32)),piso,wmin:piso&&o.t!=='fijo'?1.4:.4};a0+=ar(o);q0+=pesoV('',ar(o));
   if(q){const m=(v,a,b)=>Math.max(a,Math.min(b,v)),W=m(q.w??o.w,o.lim.wmin,hi-lo),y1=m(q.y1??o.y1,piso?2:o.y0<1.2?1.2:.8,o.lim.ymax),y0=piso?0:m(q.y0??o.y0,.1,y1-.4),c=m(c0+(q.d||0),lo+W/2,hi-W/2);Object.assign(o,{w:W,y0,y1,s:c-W/2});if(q.t&&TIPOV[q.t]&&!(piso&&q.t!=='corrediza'&&q.t!=='abrir'))o.t=q.t}
   const A=ar(o,o.t);a1+=A;q1+=pesoV(o.t,A);p.vanos.push({id:o.id,i,j,w,o})})});
 return{q0,q1}}
export const altoMuro=(w,s)=>{const t=w.top;for(let i=1;i<t.length;i++)if(s<=t[i][0]+1e-6||i===t.length-1){const[a,h]=t[i-1],[b,k]=t[i];return h+(k-h)*Math.max(0,Math.min(1,(s-a)/(b-a)))}};
const HA_=HA;
function granero(c,es){
 const HA=c.cub==='plano'?2.8:HA_; // con techo plano los tres módulos van a la misma altura y el pretil corre a un solo nivel
 const ancho=k=>!!(c[k]&&c[k+'x']),LG=c.dorm<3&&c.lat!==false&&!LADOS(c),IZ=c.dorm===3||LG||LADOS(c); // LG: galeria lateral; IZ: hay algo del lado izquierdo
 const {dorm,L,W,gal,parr}=c,hw=W/2,M=[],R=[],F=[],sim=LADOS(c),B=dorm===3||sim,uno=dorm===1||sim,dosb=dorm===3&&c.ban==='todos',toi=c.toi==='si',lap=toi&&!B,D=+(4+.8*crece('granero',dorm,L,c)).toFixed(2),pl=c.cub==='plano',cae=es.ale==='cae'&&!pl;
 // muro: recta de (x1,z1) a (x2,z2), sobre el eje del muro; n = normal hacia afuera (0 = tabique)
 const nav={eje:'z',c:0,hw,v0:parr?-GAL:0,v1:L+(gal?GAL:0),...tejado(c.cub,es,W,c.cub==='plano'?HA:HN),est:[[0,L]],abi:[],cer:[],a0:es.ale==='cae'?es.al:.08,a1:es.ale==='cae'?es.al:.08,sm:[!parr,false]};const H=alto(nav);
 const pt=s=>[[0,H(-hw)],...(c.cub==='dosaguas'?[[hw,H(0)]]:[]),[W,H(hw)]];
 const m=(o)=>{const l=Math.hypot(o.x2-o.x1,o.z2-o.z1);M.push({e:o.n?E:I,ops:[],...o,top:o.pico?pt():o.ala?(o.ala>0?[[0,HA+(pl?.25:.28)],[l,HA]]:[[0,HA],[l,HA+(pl?.25:.28)]]):[[0,o.h||(o.ala?HA:H(Math.sign(o.x1)*hw))],[l,o.h||(o.ala?HA:H(Math.sign(o.x1)*hw))]]})};
 const v=(s,w,y0,y1,k='v')=>({s:s-w/2,w,y0,y1,k});
 // lo que la casa crece a lo largo se reparte: lavadero y baños más grandes y, si sobra, un vestidor; el dormitorio no pasa de unos 5 m
 const ex=Math.max(0,L-(dosb?11.4:sim?8.1:dorm===3?9.9:dorm===2?(lap?10.6:9.3):(lap?7.9:6.6))),NU=+((dosb?4.55:lap?4:NUC)+ex*(dosb?.2:.25)).toFixed(2),z1=uno?NU:(L-NU)/2+NU,z0=z1-NU,zl=lap?z0+1.5:z0,zm=dosb?(z0+z1)/2:zl,a=hw+D,VE=uno&&L-E-z1>6.4?1.9:0,zv=z1+VE; // nucleo humedo del ala A
 // --- nave ---
 const fw=Math.min(W-1.5,5.4);
 m({id:'frente',x1:-hw,z1:L-E/2,x2:hw,z2:L-E/2,n:[0,1],pico:1,ops:[v(hw,fw,0,2.4,'c')],fronton:W>=5.5&&c.cub==='dosaguas'?(es.ale==='marco'?2:1):0});
 m({id:'fondo',x1:-hw,z1:E/2,x2:hw,z2:E/2,n:[0,-1],pico:1,ops:parr?[v(1.1,1,0,2.2,'p'),v(hw+.55,Math.min(2.4,W-3.4),1.05,2.1)]:[v(hw+.1,Math.min(2.4,W-3),1.05,2.1)]});
 const comp=(lado,ops)=>m({id:'comp'+lado,x1:lado*hw,z1:0,x2:lado*hw,z2:L,n:0,ad:[lado,0],ops});
 if(!B)m({id:'lateral',x1:-hw+E/2,z1:0,x2:-hw+E/2,z2:L,n:[-1,0],ops:dorm===1?[v(L-1.75,2.2,0,2.2,'c'),v(L*.36,1.6,0,2.2,'c')]:[v(L-2.1,2.6,0,2.2,'c'),v(Math.min(L*.42,z0+1.15-1.1),2.2,0,2.2,'c')]});
 // --- ala A: dormitorio | nucleo (paso, lavadero, bano) | dormitorio ---
 const pz=z1-.55,pas=[z1-1.05,z1],cx=hw+1.5;
 comp(1,[v(zv+.67,.9,0,2.1,'i'),v(pz,1,0,2.2,'i'),...(dosb?[v(z0+.55,1,0,2.2,'i'),v(zm,.8,0,2.1,'i')]:lap?[v(z0+(z0?.7:.85),.9,0,2.1,'i'),v(zl+.75,.7,0,2.1,'i')]:[v(z0?z0+.67:.78,toi?.7:1,0,2.1,'i')]),...(!uno?[v(z0-.67,.9,0,2.1,'i')]:[])]);
 const cd=(zv+L)/2,cf=z0/2;
 // la ventana del baño arranca pasando el vidrio de la ducha
 const vba=(za,zb,w)=>Math.min(zb-.2-w/2,Math.max((za+zb)/2,za+.08+Math.max(.85,Math.min(1.35,zb-za-1.5))+w/2));
 m({id:'alaA',x1:a-E/2,z1:0,x2:a-E/2,z2:L,n:[1,0],h:HA,ops:[v(cd,1.8,.5,2.1),...(dosb?[v(vba(zm+I/2,z1-I/2,.7),.7,1.5,2.1),v(vba(z0+I/2,zm-I/2,.7),.7,1.5,2.1)]:[v(vba(zl?zl+I/2:E,z1-I/2,.7),.7,1.5,2.1)]),...(lap?[v(z0+(z0?.75:.85),.9,0,2.1,'p')]:[]),...(!uno?[v(cf,1.8,.5,2.1)]:[])]});
 m({id:'alaAf',x1:hw,z1:L-E/2,x2:a,z2:L-E/2,n:[0,1],ala:1,ops:[v(D/2,1.6,0,2.1,'c')]});
 m({id:'alaAb',x1:hw,z1:E/2,x2:a,z2:E/2,n:[0,-1],ala:1,ops:!uno?[v(D/2,1.4,.9,2.1)]:[]});
 m({x1:hw,z1:z1,x2:a-E,z2:z1,h:HA});if(VE){m({x1:hw,z1:zv,x2:a-E,z2:zv,h:HA,ad:[0,1],ops:[v(D-E-.75,.9,0,2.1,'i')]})}if(z0>0)m({x1:hw,z1:z0,x2:a-E,z2:z0,h:HA});
 m({x1:cx,z1:zl,x2:cx,z2:z1,h:HA,ad:[1,0],ops:[v(z1-zl-.55,.8,0,2.1,'i'),...(dosb?[v(.55,.8,0,2.1,'i')]:[])]});if(lap)m({x1:hw,z1:zl,x2:a-E,z2:zl,h:HA});if(dosb){m({x1:cx,z1:zm,x2:a-E,z2:zm,h:HA});m({x1:hw,z1:z0+1.05,x2:cx,z2:z0+1.05,h:HA})}
 m({x1:hw,z1:pas[0],x2:cx,z2:pas[0],h:HA});
 const r=(n,x1,z1,x2,z2,o={})=>R.push({n,x1,z1,x2,z2,m2:Math.abs(x2-x1)*Math.abs(z2-z1),...o});
 r(B?'Dormitorio 2':'Dormitorio'+(dorm>1?' 1':''),hw+I/2,zv+I/2,a-E,L-E);if(VE)r('Vestidor',hw+I/2,z1+I/2,a-E,zv-I/2,{ch:1});
 if(!uno)r(B?'Dormitorio 3':'Dormitorio 2',hw+I/2,E,a-E,z0-I/2);
 const zc=dosb?z0+1.05+I/2:zl?zl+I/2:E;
 r('Baño',cx+I/2,dosb?zm+I/2:zc,a-E,z1-I/2);if(dosb)r('Baño dormitorio 3',cx+I/2,z0+I/2,a-E,zm-I/2);
 r(toi?'Toilette':B?'Guardado':'Lavadero',hw+I/2,zc,cx-I/2,pas[0]-I/2,{ch:1});if(lap)r('Lavadero',hw+I/2,z0?z0+I/2:E,a-E,zl-I/2);
 // --- ala B (3 dormitorios): suite | bano | lavadero con salida afuera ---
 const l1=+((sim?1.9:2.3)+ex*.15).toFixed(2),lb=+(l1+(sim?2.25:2.3)+ex*.17).toFixed(2),VS=B&&L-E-lb>6.7?1.9:0,l2=lb+VS;if(B){const b=-a;
  comp(-1,[v(l2+.75,.9,0,2.1,'i'),v(l1-.65,.9,0,2.1,'i')]);
  m({id:'alaB',x1:b+E/2,z1:0,x2:b+E/2,z2:L,n:[-1,0],h:HA,ops:[v((l2+L)/2,2,.5,2.1),v(vba(l1+I/2,lb-I/2,.8),.8,1.5,2.1),v(l1/2+.1,.8,1.2,2.1)]});
  m({id:'alaBf',x1:b,z1:L-E/2,x2:-hw,z2:L-E/2,n:[0,1],ala:-1,ops:[v(D/2,1.8,0,2.1,'c')]});
  m({id:'alaBb',x1:b,z1:E/2,x2:-hw,z2:E/2,n:[0,-1],ala:-1,ops:[v(D/2+1.02,.9,0,2.1,'p')]});
  m({x1:b+E,z1:l1,x2:-hw,z2:l1,h:HA});m({x1:b+E,z1:lb,x2:-hw,z2:lb,h:HA,ad:[0,-1],ops:[v(D-E-.65,.8,0,2.1,'i')]});if(VS)m({x1:b+E,z1:l2,x2:-hw,z2:l2,h:HA,ad:[0,1],ops:[v(D-E-1.6,.9,0,2.1,'i')]});
  r('Suite',b+E,l2+I/2,-hw-I/2,L-E);r('Baño suite',b+E,l1+I/2,-hw-I/2,lb-I/2);if(VS)r('Vestidor de la suite',b+E,lb+I/2,-hw-I/2,l2-I/2,{ch:1});r('Lavadero',b+E,E,-hw-I/2,l1-I/2);
  cama(b+E+1.0,Math.max((l2+L)/2,l2+2.1),1.8,-1);bano(b+E,l1+I/2,lb-I/2,-1);
  f('lava',b+E+.4,E+.35,.62,.6,.88);f('lava',b+E+1.08,E+.35,.62,.6,.88);f('mesada',b+E+1.75,E+.33,.62,.58,.9);
 }
 r('Estar, comedor y cocina',-hw+(B?I/2:E),E,hw-I/2,L-E,{g:1});
 // --- equipamiento ---
 function f(t,x,z,w,d,h,y=0,o=null){F.push({t,x,z,w,d,h,y,o})}
 function cama(x,z,w,l){f('cama',x,z,2,w,.5);f('almohada',x+l*.75,z-w*.24,.38,w*.38,.14,.5);f('almohada',x+l*.75,z+w*.24,.38,w*.38,.14,.5);f('mesita',x+l*.8,z-w/2-.3,.4,.4,.45);f('mesita',x+l*.8,z+w/2+.3,.4,.4,.45)}
 function bano(xe,za,zb,l){ // xe: cara interior del muro de afuera; l=1 el muro queda a la derecha
  const Z=zb-za,du=Math.max(.85,Math.min(1.35,Z-1.5)),va=Math.max(.6,Math.min(1.3,Z-1.75));f('ducha',xe-l*.5,za+.025+du/2,.95,du,.06,0,[0,1]);f('mampara',xe-l*.5,za+.01+du,.95,.03,2);f('inodoro',xe-l*.34,(za+.025+du+zb-.045-va)/2-(Z<2.4?.02:0),.66,.38,.42,0,[-l,0]);f('vanitory',xe-l*.26,zb-.045-va/2,.5,va,.85,0,[-l,0]);f('espejo',xe-l*.02,zb-.045-va/2,.03,va*.8,.8,1.15)}
 cama(a-E-1.02,cd,1.6,1);if(!uno)cama(a-E-1.02,cf,1.5,1);bano(a-E,dosb?zm+I/2:zc,z1-I/2,1);if(dosb)bano(a-E,z0+I/2,zm-I/2,1);if(VE)f('placard',hw+I/2+1.3,z1+I/2+.3,2.4,.58,2.2);else f('placard',hw+2.35,z1+.36,1.7,.58,2.2);if(!uno)f('placard',hw+2.35,z0-.36,1.7,.58,2.2);if(VS)f('placard',-a+E+1.05,lb+I/2+.3,2,.58,2.2);else if(B)f('placard',-hw-2.9,l2+.36,1.7,.58,2.2);
 if(toi){const zt=(zc+pas[0]-I/2)/2;f('inodoro',cx-.4,zt+.12,.66,.38,.42,0,[-1,0]);f('vanitory',cx-.98,zc+.2,.5,.4,.85,0,[0,1]);if(lap){for(const q of[.45,1.13])f('lava',a-E-q,zl-I/2-.32,.6,.6,.88,0,[0,-1]);f('mesada',a-E-2.05,zl-I/2-.31,1.1,.58,.9)}}else if(!B){f('lava',cx-.36,z0?z0+.42:E+.35,.6,.6,.88,0,[-1,0]);f('lava',cx-.36,z0?z0+.42:E+.35,.6,.6,.86,.92,[-1,0])}else f('placard',cx-.33,dosb?zm:z0+.68,.55,1.15,2.2);
 const kx1=hw-1.0,kx0=Math.max(parr?-hw+2.45:-hw+1.0,kx1-5.8);f('mesada',(kx0+kx1)/2,E+.32,kx1-kx0,.62,.9);f('heladera',kx0-.36,E+.36,.68,.68,1.9);f('campana',kx1-.36,E+.24,.6,.46,1.35,1.6);f('anafe',kx1-.36,E+.33,.58,.5,.02,.9,[0,1]);f('pileta',kx0+.45,E+.33,.6,.4,.02,.9,[0,1]);
 const iw=Math.min(2.4,W-3.2);if(dorm>1)f('isla',(kx0+kx1)/2,2.04,iw,.6,.92);if(dorm>1)for(let i=0;i<3;i++)f('banqueta',(kx0+kx1)/2+(i-1)*iw/3.2,2.72,.36,.36,.66);
 const cor1=dorm===1&&L<7,mz=cor1?2.25:dorm===1?2.55:Math.max(L*.5+.35,4.5),mx=-hw+(dorm===1?2.1:1.75);f('mesa',mx,mz,1,1.8,.75);for(const s of[-1,1])for(const q of[-.45,.45])f('silla',mx+s*.72,mz+q,.42,.44,.46,0,[s,0]);
 const sx=hw*.35-(cor1?.2:0),sw=cor1?1.7:2.1,sz=cor1?.45:0;f('alfombra',sx,L-1.75+sz,sw,2-sz,.02);f('sofa',sx,L-2.75+sz,sw,.85,.42);f('sofa',sx,L-3.1+sz,sw,.2,.8);f('ratona',sx,L-1.8+sz,1,.5,.35);
 if(gal){f('sillon',-hw*.45,L+1.3,.75,.75,.42);f('sillon',hw*.45,L+1.3,.75,.75,.42);f('ratona',0,L+1.45,.7,.6,.35);if(ancho('gal'))for(const s of IZ?[-1,1]:[1])f('sillon',s*(hw+3),L+1,.75,.75,.42)}
 if(parr){parri((t,u,v,w,d,h,y,o)=>f(t,u,v,w,d,h,y,o),hw-.66,-GAL+.95,-1,0,1);f('mesa',-hw*.35,-1.75,1.8,.95,.75);for(const s of[-1,1])for(const q of[-.5,.5])f('silla',-hw*.35+q,-1.75+s*.7,.42,.42,.46,0,[0,s])}
 if(LG){const gx=-hw-D/2-.1;f('mesa',gx,L*.3,1,1.9,.75);for(const s of[-1,1])for(const q of[-.5,.5])f('silla',gx+s*.72,L*.3+q,.42,.44,.46,0,[s,0]);for(const q of[-.55,.55])f('sillon',gx-.7,L-1.9+q*1.2,.75,.75,.42);f('ratona',gx+.25,L-1.9,.55,.9,.35)}
 const nw=B?2:1,m2=L*(W+D*nw),ml=LG?L*D:0,mf=(gal?W*GAL:0)+(parr?W*GAL:0),mg=ml+mf;
 // columnas de la galeria lateral
 const co=[];if(LG){const n=Math.ceil((L-.2)/LAP);for(let i=0;i<=n;i++)co.push([-a+.1,.1+(L-.2)*i/n])}
 // techos, pisos y paradas
 const S=[{x1:B?-a:-hw,z1:0,x2:a,z2:L}],Yt=[],C=[{x1:hw,z1:0,x2:a,z2:L,y:HA}],G=[],V=[],cs=co.map(([x,z])=>[x,z,HA-.12]);
 if(B)C.push({x1:-a,z1:0,x2:-hw,z2:L,y:HA});else if(LG){S.push({x1:-a,z1:0,x2:-hw,z2:L,g:1});G.push(['Galería lateral',ml]);V.push([-a+.1,0,-a+.1,L,HA-.08])}
 // galerias a todo el ancho: siguen bajo los faldones laterales, de punta a punta
 const galx=ancho('gal'),parrx=ancho('parr'),Q0=parrx?-GAL:0,Q1=L+(galx?GAL:0),af=galx?a:hw,ab=parrx?a:hw,ai=IZ?a:hw,afi=galx?ai:hw,abi=parrx?ai:hw;
 for(const s of IZ?[1,-1]:[1]){const ab2=s<0&&!B?[[Q0,Q1]]:[...(galx?[[L,Q1]]:[]),...(parrx?[[Q0,0]]:[])];const o_=pl?-.12:cae?.3:.06,m_=pl?-.14:cae?.25:.03;Yt.push({eje:'x',a:s*hw,b:s*(a+(pl?-.12:cae?.4:.04)),c0:Q0-o_,c1:Q1+o_,ha:HA+(pl?.4:.42),hb:HA+(cae?.08:.11),ciego:pl,mad:ab2.map(([u,v])=>[u===Q0?u-m_:u,v===Q1?v+m_:v])});
  for(const[u,v]of ab2)if(s>0||B||(galx&&u===L)||(parrx&&v===0))V.push([s*(a-.1),pl&&u===Q0&&u<0?u+.05:u,s*(a-.1),pl&&v===Q1&&v>L?v-.05:v,HA-.08]);if(s<0&&!B){if(galx)V.push([-a+.1,L,-a+.1,Q1,HA-.08]);if(parrx)V.push([-a+.1,Q0,-a+.1,0,HA-.08])}
  for(const z of[...(galx?[Q1-.12]:[]),...(parrx?[Q0+.12]:[])]){V.push([s*hw,z,s*(a-.02),z,HA+(pl?.05:.21),HA-.09]);cs.push([s*(a-.1),z,HA-.12])}
  if(s<0&&!B){const zs=co.map(q=>q[1]),a=Math.min(...zs),b=Math.max(...zs);for(const[x,z]of co)if((z===a&&!parrx)||(z===b&&!galx)){V.push([x+.1-.02,z,-hw,z,HA-.09,HA+(pl?.05:.21)])}}}
 if(gal){S.push({x1:-afi,z1:L,x2:af,z2:L+GAL,g:1});G.push(['Galería del frente'+(galx?' a todo el ancho':''),(af+afi)*GAL]);nav.abi.push([L,L+GAL]);nav.cer.push([L+GAL-.12,1])}
 if(parr){S.push({x1:-abi,z1:-GAL,x2:ab,z2:0,g:1});G.push(['Galería con parrillero'+(parrx?' a todo el ancho':''),(ab+abi)*GAL]);nav.abi.push([-GAL,0]);nav.cer.push([-GAL+.12,1])}
 // con techo inclinado el muro de la nave asoma por encima del faldon: va revestido por fuera, de punta a punta
 if(c.cub==='inclinado')for(const k of[1,-1]){if(k<0&&!B)continue;const h=H(k*hw)+.27;M.push({e:.12,band:1,pico:0,ad:null,ops:[],x1:k*(hw+.06),z1:-.004,x2:k*(hw+.06),z2:L+.004,n:[k,0],base:HA+.2,top:[[0,h],[L,h]]})}
 const T=[],prt=[];
 // con techo plano los costados también llevan pretil: la caída del agua no se ve
 if(pl)for(const s of IZ?[1,-1]:[1]){const w=(x1,z1,x2,z2,n,g)=>prt.push({x1,z1,x2,z2,n,y0:HA,y1:HA+PRET,hb:HA}),X=s*(a-E/2),g=s<0&&!B,A=Q0,Z=Q1,cor=[[A,0,1],[0,L,g],[L,Z,1]];for(const[u,v,k]of cor)if(v-u>.1)w(X,u,X,v,[s,0],k);w(s*hw,A+E/2,s*(a-E),A+E/2,[0,-1],g||A<0);w(s*hw,Z-E/2,s*(a-E),Z-E/2,[0,1],g||Z>L)}
 for(const q of prt){const l=Math.hypot(q.x2-q.x1,q.z2-q.z1);M.push({e:E,band:1,pico:0,ad:null,ops:[],...q,base:q.y0,top:[[0,q.y1],[l,q.y1]]})}
 const n=(t,x,z,mx,mz,my=1.4)=>T.push({t,x,z,mx,mz,my}),q=(k,t=k)=>t+', '+Math.round(R.find(r=>r.n===k).m2)+' m²';
 if(gal)n('Galería del frente',-hw*.2,L+GAL-.55,hw*.1,L,1.9);n(q('Estar, comedor y cocina'),-hw*.12,L-1.05,hw*.05,0,1.95);n('La cocina',hw-.75,Math.min(4,L*.42),-hw*.45,.3,1.15);
 const d1=B?'Dormitorio 2':dorm>1?'Dormitorio 1':'Dormitorio',d2=B?'Dormitorio 3':'Dormitorio 2';if(!uno)n(q(d2),hw+.5,z0-1.1,a-.9,z0*.36,1);if(!B)n('Lavadero',hw-1.15,z0+.95,hw+1.2,z0+(lap?.8:.45),.95);n('Baño',hw+1.2,z1-.55,a-.4,(dosb?zm:zl)+1.05,1.05);n(q(d1),hw+.5,zv+1.05,a-.9,zv+(L-zv)*.66,1);
 if(B){n(q('Suite'),-hw-.5,l2+.9,-a+.9,(l2+L)/2+.4,1);n('Baño de la suite',-hw-.7,lb-.5,-a+.6,l1+.8,1.05);n(q('Lavadero'),-hw-.7,l1-.6,-a+.7,.3,.9)}
 if(parr)n('Galería con parrillero',-hw+1.0,-1.0,hw-.7,-1.9,1.1);if(LG)n('Galería lateral, '+Math.round(ml)+' m²',-hw-.75,L-.7,-hw-D*.62,0,1.45);else n('El estar desde la cocina',hw*.62,Math.min(4,L*.42),-hw*.1,L,1.5);
 return{prt,M,R,F,S,N:[nav],Y:Yt,C,G,V,co:cs,T,m2,ini:[a*.62,L+(gal?GAL:0)+5.5],cam:[LG?-.72:.62,.17],banos:B?dosb?3:2:1}}

// ---------- modulos rectangulares: u cruza el modulo (+ al frente o al patio), v va a lo largo ----------
const LA0={dorm:3.3,suite:3.8,bano:1.9,banoS:2,lav:1.5,toi:1.25,banoD:1.9,serv:1.9,serv2:1.95};let LAR=LA0;
function modulo(o,z){o.marco=o.nav.marco; // o: eje, ox, oz, W, segs, nav, Le, coc (lado de la cocina), cku, frente, fondo, punta, ini
 const{eje,ox,oz,W}=o,hw=W/2,es_=o.espejo?-1:1,H0=alto(o.nav),H=u=>H0(es_*u),P=(u,v)=>eje==='x'?[ox+v,oz+es_*u]:[ox+es_*u,oz+v],Q=(u,v)=>eje==='x'?[v,es_*u]:[es_*u,v];
 const INC=o.nav.tipo==='inclinado',r0=z.R.length; // a un agua los dormitorios quedan abiertos al techo: tabiques hasta arriba y cielorraso bajo solo en baño, paso y servicio
 const seg=[];let v=0;for(const t of o.segs){const l=t==='estar'?o.Le:LAR[t];seg.push({t,a:v,b:v+l});v+=l}const Lb=v,ie=seg.findIndex(s=>s.t==='estar'),uc=-hw+E+PAS+I/2;
 const op=(s,w,y0,y1,k='v')=>({s:s-w/2,w,y0,y1,k});
 const mu=(u1,v1,u2,v2,x={})=>{const[a,b]=P(u1,v1),[c,d]=P(u2,v2),l=Math.hypot(c-a,d-b);if(l<.05)return;const h=x.h||HA,top=INC&&!x.n&&!x.h&&!x.pico?[[0,H(u1)],[l,H(u2)]]:x.pico?[[0,H(u1)],...(u1<0&&u2>0&&o.nav.tipo==='dosaguas'?[[-u1,H(0)]]:[]),[l,H(u2)]]:[[0,h],[l,h]];z.M.push({e:x.n?E:I,x1:a,z1:b,x2:c,z2:d,ops:[],id:x.id,fronton:x.fronton,pico:x.pico&&u1<-hw+.01,n:x.n?Q(...x.n):0,ad:x.ad?Q(...x.ad):null,...(x.ops?{ops:x.ops}:{}),top})};
 const f=(t,u,v,wu,wv,h,y=0,no=null)=>{const[x,zz]=P(u,v);z.F.push({t,x,z:zz,w:eje==='x'?wv:wu,d:eje==='x'?wu:wv,h,y,o:no?Q(...no):null})};
 const cuarto=(n,u1,v1,u2,v2,x={})=>{const[a,b]=P(Math.min(u1,u2),Math.min(v1,v2)),[c,d]=P(Math.max(u1,u2),Math.max(v1,v2));const m2=Math.abs((c-a)*(d-b));z.R.push({n,x1:Math.min(a,c),z1:Math.min(b,d),x2:Math.max(a,c),z2:Math.max(b,d),m2,...x});return Math.round(m2)};
 const para=(t,u,v,mu_,mv,my=1.1)=>{const[a,b]=P(u,v),[c,d]=P(mu_,mv);return{t,x:a,z:b,mx:c,mz:d,my}};
 const F0=[],B0=[],P0=[],P1=[],T=[]; // aberturas: frente, fondo, punta inicial y final
 const lado=(ls,dir,dorms)=>{ // ls: segmentos desde el estar hacia afuera; dir: sentido de v
  const n=ls.length;if(!n)return;const V=(s,t)=>dir>0?s.a+t:s.b-t,unico=n===1,b0=V(ls[0],0),fin=ls[n-1],vf=V(fin,0);
  const s2=ls[0].t==='serv2',cie=ls[0].t==='serv'||s2;
  // tabique contra el estar, hasta el techo
  if(o.segs.includes('estar')){if(s2)mu(-hw,b0,hw,b0,{pico:1,id:'tab',ad:[0,dir],ops:[op(E+PAS/2,1,0,2.1,'i'),op(W-E-.62,.8,0,2.1,'i')]});else if(cie)mu(-hw,b0,hw,b0,{pico:1,id:'tab',ad:[0,dir],ops:[op(E+.62,.9,0,2.1,'i'),op(W-E-.62,.8,0,2.1,'i')]});else mu(-hw,b0,hw,b0,{pico:1,id:'tab',ad:[0,dir],ops:[op(E+PAS/2,1,0,2.1,'i')]})}
  if(!unico){const a=Math.min(b0,vf),b=Math.max(b0,vf),ops=[];for(const s of ls.slice(0,-1)){const c=s.t==='dorm'?V(s,.6):V(s,s.t==='lav'?.5:s.t==='toi'?.6:.75);if(!/^bano./.test(s.t))ops.push(op(c-a,/dorm|suite/.test(s.t)?.9:s.t==='toi'?.7:.8,0,2.1,'i'))}mu(uc,a,uc,b,{ad:[1,0],ops});
   cuarto('Paso',-hw+E,a+(ie<0&&dir>0&&a===0?E:0),uc-I/2,b,{ch:1,oc:1});
   for(let i=1;i<n;i++){const q=V(ls[i],0);const pt=ls[i].t==='toi'&&ls[i-1].t==='lav'||ls[i-1].t==='toi'&&!ls.some(s=>s.t==='lav'),pd=ls[i-1].t==='banoD';if(i<n-1)mu(uc,q,hw-E,q,pt?{ad:[0,ls[i].t==='toi'?-dir:dir],ops:[op(hw-E-.55-uc,.7,0,2.1,'i')]}:pd?{ad:[0,dir],ops:[op(1.35,.8,0,2.1,'i')]}:{});else mu(-hw+E,q,hw-E,q,{ad:[0,dir],ops:[op(PAS/2,.9,0,2.1,'i'),...(/^bano./.test(ls[i-1].t)?[op(uc+hw-E+.75,.8,0,2.1,'i')]:[])]})}}
  ls.forEach((s,i)=>{const ul=i===n-1&&!cie,u0=ul?-hw+E:uc+I/2,u1=hw-E,l=s.b-s.a,t0=I/2,t1=i===n-1?l-E:l-I/2,vv=t=>V(s,t),cen=(s.a+s.b)/2;
   if(s.t==='dorm'||s.t==='suite'){const nn=s.t==='suite'?'Suite':dorms.length>1?dorms.shift():dorms.shift()||'Dormitorio',m=cuarto(nn,u0,vv(t0),u1,vv(t1));const wc=s.t==='suite'?1.8:!ul&&u1-u0<3?1.4:1.6,bu=ul?Math.min(.45,hw-1.4-wc/2):(u0+.72+u1)/2,ht=t1-1.02;
     f('cama',bu,vv(ht),wc,2,.5);for(const q of[-1,1]){f('almohada',bu+q*wc*.24,vv(ht+.78),wc*.38,.38,.14,.5);f('mesita',bu+q*(wc/2+.28),vv(t1-.22),.4,.4,.45)}
     if(ul){const w=Math.min(1.9,u1-uc-1.5);f('placard',u1-w/2-.02,vv(t0+.32),w,.6,2.2);(dir>0?P1:P0).push(op(hw+bu-wc/2-.75,.6,.3,2.1),op(hw+bu+wc/2+.75,.6,.3,2.1));F0.push(s.t==='suite'?op(vv(2.1),1.8,0,2.1,'c'):op(vv(1.9),o.patio?1.7:1.5,o.patio?0:.5,2.1,o.patio?'c':'v'))}
     else{f('placard',u0+.32,vv(2.25),.6,1.7,2.2);F0.push(o.patio?op(cen,1.7,0,2.1,'c'):op(cen,1.6,.5,2.1))}
     T.push(para(nn+', '+m+' m²',ul?-hw+E+PAS/2+.1:u0+.5,vv(.62),bu+.4,vv(t1-.4),1))}
   else if(s.t==='bano'||s.t==='banoS'||s.t==='banoD'){const S=s.t!=='bano',D_=s.t==='banoD';cuarto(D_?'Baño '+dorms[0].toLowerCase():S?'Baño suite':'Baño',u0,vv(t0),u1,vv(t1));const q=S?t0:t1,k=S?1:-1; // artefactos contra un tabique
     f('ducha',u1-.5,cen,.95,t1-t0-.05,.06,0,[0,k*dir]);f('mampara',u1-.99,vv(q+k*.55),.03,1,2);f('inodoro',u1-1.45,vv(q+k*.34),.38,.66,.42,0,[0,k*dir]);const mw=Math.min(1,u1-u0-2.5),mc=u1-1.95-mw/2+.1;f('vanitory',mc,vv(q+k*.26),mw,.5,.85,0,[0,k*dir]);f('espejo',mc,vv(q+k*.02),mw*.8,.03,.8,1.15);
     if(o.chico&&s.t==='bano'){f('lava',u0+.32,vv(t1-.32),.6,.6,.88,0,[0,-dir]);if(!o.fondo)B0.push(op(cen,.9,0,2.1,'p'))}F0.push(op(cen,.7,1.5,2.1));if(!D_)T.push(para(S?'Baño de la suite':'Baño',S?u0+.55:u0+.4,vv(S?t1-.4:.75),u1-.8,vv(q+k*.45),1))}
   else if(s.t==='lav'){const m=cuarto('Lavadero',u0,vv(t0),u1,vv(t1),{la:1});F0.push(op(vv(.52),.8,0,2.1,'p'));for(const q of[1.15,1.77])f('lava',u0+q,vv(t1-.31),.6,.6,.88,0,[0,-dir]);{const lm=Math.min(1,u1-u0-2.92);if(lm>.4&&ls[i+1]?.t!=='toi')f('mesada',u0+2.12+lm/2,vv(t1-.31),lm,.58,.9)};T.push(para('Lavadero, '+m+' m²',u0+.3,vv(.47),u1-.6,vv(t1-.5),.95))}
   else if(s.t==='toi'){const us=uc+I/2+1.75;mu(us,vv(0),us,vv(l));cuarto('Toilette',u0,vv(t0),us-I/2,vv(t1),{ch:1});cuarto('Guardado',us+I/2,vv(t0),u1,vv(t1),{ch:1});f('inodoro',us-.4,cen,.66,.38,.42,0,[-1,0]);f('vanitory',us-1,vv(t1-.2),.5,.4,.85,0,[0,-dir]);const wp=Math.min(1.6,u1-us-.95);if(wp>.5)f('placard',us+I/2+wp/2,vv(ls.some(s=>s.t==='lav')?t1-.29:t0+.29),wp,.55,2.2)}
   else if(s.t==='serv2'){ // contra el parrillero: el paso sigue de largo, el lavadero abre al paso y el toilette al estar
    const us=hw-E-2.1;cuarto('Paso',-hw+E,s.a,uc-I/2,s.b-E,{ch:1,oc:1});mu(uc,s.a,uc,s.b-E+.02,{ad:[1,0],ops:[op(.98,.8,0,2.1,'i')]});mu(us,vv(0),us,vv(t1));const m=cuarto('Lavadero',uc+I/2,vv(t0),us-I/2,vv(t1),{la:1});cuarto(o.toi?'Toilette':'Guardado',us+I/2,vv(t0),u1,vv(t1),{ch:1});
    for(const q of[1.32,.68])f('lava',us-.38,vv(q),.6,.6,.88,0,[-1,0]);if(o.toi){f('inodoro',us+.55,vv(t1-.34),.38,.66,.42,0,[0,-dir]);f('vanitory',us+1.4,vv(t1-.26),.8,.5,.85,0,[0,-dir]);f('espejo',us+1.4,vv(t1-.02),.6,.03,.8,1.15)}else f('placard',(us+u1)/2,vv(t1-.32),u1-us-.2,.58,2.2);P1.push(op(E+PAS/2,.95,0,2.1,'i'),op(hw+us-.5,.6,1.6,2.1));F0.push(op(cen,.6,1.5,2.1));T.push(para('Lavadero, '+m+' m²',uc+.5,vv(.5),us-.4,vv(1.2),.9))}
   else if(s.t==='serv'){const us=-.15;mu(us,vv(0),us,vv(t1));const m=cuarto('Lavadero',-hw+E,vv(t0),us-I/2,vv(t1),{la:1});cuarto(o.toi?'Toilette':'Guardado',us+I/2,vv(t0),u1,vv(t1),{ch:1});for(const q of[1.05,.42])f('lava',us-.38,vv(q+.02),.6,.6,.88,0,[-1,0]);if(o.toi){f('inodoro',us+.75,vv(t1-.34),.38,.66,.42,0,[0,-dir]);f('vanitory',us+1.55,vv(t1-.26),.8,.5,.85,0,[0,-dir]);f('espejo',us+1.55,vv(t1-.02),.6,.03,.8,1.15)}else f('placard',(us+u1)/2,vv(t1-.32),Math.min(2.2,u1-us-.3),.58,2.2);(dir>0?P1:P0).push(op(.95,.9,0,2.1,'p'));F0.push(op(cen,.6,1.5,2.1));T.push(para('Lavadero, '+m+' m²',-hw+E+.6,vv(.45),us-.4,vv(1),.9))}
  })};
 const dn=o.dorms||[];const izq=ie<0?[]:seg.slice(0,ie).reverse(),der=ie<0?seg:seg.slice(ie+1);
 let TE=[];
 if(ie>=0){const s=seg[ie],Le=s.b-s.a,k=o.coc,K=d=>k>0?s.b-d:s.a+d,ex=k>0?ie===seg.length-1:ie===0,ot=k>0?ie===0:ie===seg.length-1,ce=ex?E:I/2; // ex: la cocina da a un muro exterior
  const[k0,k1]=o.cku,he=.68;f('heladera',k0+.34,K(ce+.36),.68,.68,1.9);f('mesada',(k0+he+.05+k1)/2,K(ce+.32),k1-k0-he-.05,.62,.9);f('campana',k1-.36,K(ce+.24),.6,.46,1.35,1.6,[0,k]);f('anafe',k1-.36,K(ce+.33),.58,.5,.02,.9,[0,-k]);f('pileta',k0+he+.5,K(ce+.33),.6,.4,.02,.9,[0,-k]);
  const isla=Le>=7.1,ku=Math.max((k0+k1)/2,-hw+2.75);if(isla){const w=Math.min(2.2,W-3.4);f('isla',ku,K(2.04),w,.6,.92);for(let i=-1;i<2;i++)f('banqueta',ku+i*w/3.2,K(2.68),.36,.36,.66)}
  const lejos=o.sofa||(Le>9.6?9.6+(Le-9.6)*.35:Le),corto=Le<5.4,td=isla?4.3:2.2,ms=isla?.9:1,tu=.35;const mini_=Le<4.4,tm=mini_?.8:tu;if(corto){f('mesa',tm,K(mini_?2.1:2),1.1,.7,.75);for(const q of[-1,1])f('silla',tm+q*.7,K(mini_?2.1:2),.42,.44,.46,0,[-q,0])}else{f('mesa',tu,K(td),1.8,ms,.75);for(const q of[-1,1])for(const r of[-.45,.45])f('silla',tu+r,K(td+q*(isla?.54:.68)),.44,.42,.46,0,[0,-k*q])}
  if(mini_){if(o.fondo)for(const q of[-1,1])f('sillon',.45+q*.5,K(Le-.75),.72,.72,.42,0,[0,-k]);else{f('sofa',-hw+E+.45,K(2.5),.85,1.6,.42);f('sofa',-hw+E+.13,K(2.5),.2,1.6,.8)}}else{const su=.35,sd=isla&&lejos<7.7?.25:0;f('alfombra',su,K(lejos-1.2+sd/2),2,1.9-sd,.02);f('sofa',su,K(lejos-1.8+sd),2.1,.82,.42);f('sofa',su,K(lejos-2.12+sd),2.1,.2,.8);f('ratona',su,K(lejos-.95),1,.5,.35);}
  const m=cuarto('Estar, comedor y cocina',-hw+E,s.a+(ie?I/2:E),hw-E,s.b-(ie===seg.length-1?E:I/2),{g:1,eje});
  if(ex)(k>0?P1:P0).push(op(hw+(k0+k1)/2+.35,Math.min(1.8,k1-k0-1.2),1.05,2.1));
  const[f0,f1]=o.frente.map(q=>q),fw=Math.max(1.6,Math.min(4.8,f1-f0-1));F0.push(op((f0+f1)/2,fw,0,2.2,'c'));
  if(o.fondo)B0.push(op(K(Math.min(Le-.95,Le*.86)),1,0,2.2,'p'),op(K(Le*.42),1.6,1.05,2.1));else B0.push(op(K(Le*.5),1.8,.9,2.1));
  if(ot)(k>0?P0:P1).push(...(o.tunel?[op(E+PAS/2,.95,0,2.1,'i'),op((o.tunel+W)/2,Math.min(2.4,W-o.tunel-1),0,2.3,'c')]:o.ing?[op(E+.75,1,0,2.2,'p'),op((W-E+1.6)/2,Math.min(o.marco?9:2.4,W-E-2.1),0,2.3,'c')]:[op(hw,o.marco?W-1.1:o.punta?W-1.5:2.4,0,2.3,'c')]));
  TE=[para('Estar, comedor y cocina, '+m+' m²',-hw*.42,K(Le-.75),.4,K(0),1.7),para('La cocina',-hw+E+.75,K(Math.min(3,Le*.5)),k1-.3,K(.4),1.15)];o.vis=para('El estar desde la cocina',-hw+E+.7,K(1.5),.7,K(Le),1.4)}
 lado(der,1,dn);lado(izq,-1,[]);
 // muros de afuera
 const hF=H(hw),hB=H(-hw),j=o.junta; // junta: tramo del frente que toca otro modulo
 const corta=(ops,a,b)=>ops.filter(q=>q.s>=a-.01&&q.s+q.w<=b+.01).map(q=>({...q,s:q.s-a}));
 if(j){mu(hw-E/2,0,hw-E/2,j[0],{n:[1,0],h:hF,id:'frente',ops:corta(F0,0,j[0])});mu(hw-E/2,j[0],hw-E/2,Lb,{h:hF,ad:[1,0],ops:[op(E+PAS/2,.95,0,2.1,'i')]})}else mu(hw-E/2,0,hw-E/2,Lb,{n:[1,0],h:hF,id:'frente',ops:[...F0,...(o.nexoF?[op(o.nexoF,1.1,0,2.15,'i')]:[])]});
 mu(-hw+E/2,0,-hw+E/2,Lb,{n:[-1,0],h:hB,id:'fondo',ops:[...B0,...(o.nexoB?[op(o.nexoB,1.1,0,2.15,'i')]:[]),...(o.vidrioPaso||[]).map(q=>op(...q))]});
 const pun=(v,n,ops,fr)=>mu(-hw,v,hw,v,{n:[0,n],pico:1,id:'punta',ops,fronton:fr&&o.nav.tipo==='dosaguas'&&W>=5.4?(o.marco?2:1):0});
 const finE=ie===seg.length-1&&ie>=0,iniE=ie===0;
 if(!o.sinIni)pun(E/2,-1,o.entrada?[...P0,op(E+PAS/2,.95,0,2.15,o.entrada==='i'?'i':'p')]:P0,iniE&&o.coc>0);pun(Lb-E/2,1,P1,finE&&o.coc<0);
 if(INC)for(const r of z.R.slice(r0)){if(!r.g&&!/^(Suite|Dormitorio)/.test(r.n))z.C.push({x1:r.x1-.05,z1:r.z1-.05,x2:r.x2+.05,z2:r.z2+.05,y:HA})}
 else for(const s of[[0,ie<0?Lb:seg[ie].a],[ie<0?Lb:seg[ie].b,Lb]])if(s[1]-s[0]>.1){const[a,b]=P(-hw,s[0]),[c,d]=P(hw,s[1]);z.C.push({x1:Math.min(a,c),z1:Math.min(b,d),x2:Math.max(a,c),z2:Math.max(b,d),y:HA})}
 {const[a,b]=P(-hw,0),[c,d]=P(hw,Lb);z.S.push({x1:Math.min(a,c),z1:Math.min(b,d),x2:Math.max(a,c),z2:Math.max(b,d)})}
 z.m2+=Lb*W;z.banos+=o.segs.filter(t=>/^bano/.test(t)).length;
 return{Lb,est:ie<0?null:[seg[ie].a,seg[ie].b],TE,TD:T,P,f,seg}}
// Parrillero de obra: boca 1,30 x 0,70 m, fondo 0,70, base a 0,90 y mesada de 1,20 al costado.
// (ou,ov) es hacia donde mira la boca; m dice de que lado va la mesada. En total ocupa 2,74 x 0,85 m
const PQ={a:1.54,d:.85,m:1.2};
// horno de barro: boca de 40 cm y 90 cm de diámetro por dentro. Siempre queda sobre el piso y bajo el techo de la galería
const HOR={d:1.2},HON=1.45;
function horno(p,c){const f=p.F.find(f=>f.t==='parrillero'),q=p.F.find(f=>f.t==='mesadap');if(!f||!q)return;const[ox,oz]=f.o,s=Math.sign(ox?q.z-f.z:q.x-f.x),at=(HOR.d-PQ.d)/2,pon=(x,z,o)=>{p.F.push({t:'horno',x,z,w:HOR.d,d:HOR.d,h:1.62,y:0,o});p.horb=1};
 if(c.forma==='dos')return pon(f.x+s*(PQ.a/2+PQ.m+.07+HOR.d/2),f.z+oz*at,f.o);
 const G=p.S.find(q=>q.g&&f.x>q.x1&&f.x<q.x2&&f.z>q.z1&&f.z<q.z2);if(!G)return;
 if(c.forma==='ele'){ // el rincón entre las dos galerías se completa: piso, techo y postes, y el horno queda en línea con el parrillero
  const B=p.S.find(q=>q.g&&q!==G&&!q.mar&&q.z1>=G.z2-.05),z0=G.z2,z1=z0+HON,a=G.x1,b=B.x1;p.S.push({x1:a,z1:z0,x2:b,z2:z1,g:1,n:'Galería del horno',m2:(b-a)*HON});p.G.push(['Galería del horno',(b-a)*HON]);p.Y.push({eje:'z',a:z0-.02,b:z1+.15,c0:a-.05,c1:b-.02,ha:2.5+(p.su||0),hb:2.42+(p.su||0),mad:[[a,b]]});
  {const s=p.su||0;p.co.push([a+.1,z1-.1,2.1+s],[b+.1,z1-.1,2.1+s]);p.V.push([a+.1,z1-.1,b+.1,z1-.1,2.16+s],[a+.1,z0-.1,a+.1,z1-.1,2.28+s,2.24+s])};return pon(f.x+ox*at,f.z-s*1.55,f.o)}
 // en las demás va en L con el parrillero, bajo el mismo techo: apoyado en el borde de afuera y con la boca hacia la casa
 const n=-s,bo=n>0?G.z2:G.z1,x=f.x+ox*(PQ.d/2+1.1+HOR.d/2),z=bo-n*(.32+HOR.d/2);pon(x,z,[0,-n]);
 const en=q=>q.x>G.x1&&q.x<G.x2&&q.z>G.z1&&q.z<G.z2,me=p.F.find(q=>q.t==='mesa'&&en(q)),fin=ox>0?G.x2:G.x1,mx=ox>0?Math.min(fin-.98,x+HOR.d/2+1.15):Math.max(fin+.98,x-HOR.d/2-1.15),mz=(G.z1+G.z2)/2,cabe=Math.abs(mx-x)>1.5;
 p.F=p.F.filter(q=>!(en(q)&&(q.t==='silla'||q===me||/^(sillon|ratona)$/.test(q.t))));
 if(cabe){p.F.push({t:'mesa',x:mx,z:mz,w:.95,d:1.8,h:.75,y:0,o:null});for(const a of[-1,1])for(const b of[-.5,.5])p.F.push({t:'silla',x:mx+a*.68,z:mz+b,w:.42,d:.42,h:.46,y:0,o:[a,0]})}}
const parri=(f,u,v,ou,ov,m=1)=>{const p=ou!==0,q=m*(PQ.a/2+PQ.m/2);f('parrillero',u,v,p?PQ.d:PQ.a,p?PQ.a:PQ.d,1.9,0,[ou,ov]);f('mesadap',u+(p?-ou*.06:q),v+(p?q:-ov*.06),p?.7:PQ.m,p?PQ.m:.7,.9,0,[ou,ov])};
function modulos(c,es){
 const{forma,dorm,L,W,gal,parr,cub}=c,ke=forma==='mini'?-Math.max(0,4.5-L)/.9*.08:.35*crece(forma,dorm,L);LAR=Object.fromEntries(Object.entries(LA0).map(([k,v])=>[k,+(v*(1+ke)).toFixed(2)]));const hw=W/2,z={M:[],R:[],F:[],S:[],N:[],Y:[],C:[],G:[],V:[],co:[],T:[],m2:0,banos:0};
 const nave=(eje,cc,v0,v1,x={})=>({marco:es.ale==='marco'&&cub!=='plano',eje,c:cc,hw,v0,v1,...tejado(cub,es,W,cub==='inclinado'?2.7:HB),est:[],abi:[],cer:[],a0:es.ale==='cae'?Math.min(es.al,.5):.08,a1:es.ale==='cae'?Math.min(es.al,.5):.08,sm:[false,false],...x});
 const dn=dorm===1?['Dormitorio']:dorm===2?['Dormitorio 1','Dormitorio 2']:['Dormitorio 2','Dormitorio 3'];
 const TS=conToi(c)&&forma!=='dos'?['toi']:[],DS=dn.length>1&&c.ban==='todos'?['dorm','banoD','dorm']:dn.map(()=>'dorm'),TO=TS.length?LAR.toi:0,TD=conToi(c);
 // alero apoyado en columnas: rectangulo con el lado alto contra la casa
 const alero=(n,x1,z1,x2,z2,haste,ha)=>{const v=haste==='x+'||haste==='x-',mas=haste.endsWith('+');z.S.push({x1,z1,x2,z2,g:1});z.G.push([n,(x2-x1)*(z2-z1)]);z.Y.push(v?{eje:'x',a:mas?x1:x2,b:mas?x2+.35:x1-.35,c0:z1-.05,c1:z2+.05,ha,hb:ha-.16,mad:[[z1,z2]]}:{eje:'z',a:mas?z1:z2,b:mas?z2+.35:z1-.35,c0:x1-.05,c1:x2+.05,ha,hb:ha-.16,mad:[[x1,x2]]});
  const h=ha-.36,lar=v?z2-z1:x2-x1,k=Math.max(1,Math.ceil((lar-.2)/LAP)),e=v?(mas?x2-.1:x1+.1):(mas?z2-.1:z1+.1);for(let i=0;i<=k;i++){const q=(v?z1:x1)+.1+(lar-.2)*i/k;z.co.push(v?[e,q,h-.1]:[q,e,h-.1]);const c0=v?(mas?x1:x2):(mas?z1:z2);if(i===0||i===k)z.V.push(v?[c0,q,e,q,ha-.22,h+.02]:[q,c0,q,e,ha-.22,h+.02])}z.V.push(v?[e,z1,e,z2,h]:[x1,e,x2,e,h])};
 // la galería y el pasillo llegan hasta abajo del borde del techo principal: arriba no queda una tira de pared que junte agua
 const bajo=(n,k=1)=>alto(n)(k*hw)-(n.pend>.2?n.al*n.pend:0)+(n.pend>.2?.12:.05);
 const muebles=(f,u,v,ou,ov)=>{const pu=ov,pv=ou;for(const q of[-1,1])f('sillon',u+pu*q*.95,v+pv*q*.95,.72,.72,.42,0,[-ou,-ov]);f('ratona',u+ou*.35,v+ov*.35,.6,.6,.35)};
 // galería del frente: sigue el mismo techo tres metros más allá de la punta del estar
 const frente=(n,a,v,d)=>{const w=v+d*GAL,A=Math.min(v,w),B=Math.max(v,w);if(d>0)n.v1=w;else n.v0=w;n.abi.push([A,B]);n.cer.push([w-d*.12,1]);const X=n.eje==='x';z.S.push(X?{x1:A,z1:-hw,x2:B,z2:hw,g:1,n:'Galería del frente'}:{x1:-hw,z1:A,x2:hw,z2:B,g:1,n:'Galería del frente'});z.G.push(['Galería del frente',GAL*W]);muebles(a.f,.1,v+d*1.5,0,d);const P=(u,q)=>X?[q,u]:[u,q],[x,y]=P(hw*.55,w-d*.7),[mx,mz]=P(0,v);z.T.push({t:'Galería del frente',x,z:y,mx,mz,my:1.6})};
 if(forma==='barra'||forma==='mini'){const chi=forma==='mini',tres=dorm===3&&!chi,lt=c.lat||parr||tres&&gal,g=gal&&!tres?GAL:0,n=nave('x',0,-g,0),segs=[...(tres?['suite','banoS']:[]),'estar',...(chi?[]:['lav']),...TS,'bano',...DS],e0=tres?LAR.suite+LAR.banoS:0;
  const b=modulo({eje:'x',ox:0,oz:0,W,segs,Le:L,nav:n,coc:1,cku:[-hw+E+PAS+.35,hw-E-.1],frente:[e0+.3,e0+L-1.4],fondo:0,punta:!!g,chico:chi,dorms:dn},z);n.v1=b.Lb;n.est.push(b.est);z.N.push(n);
  if(g){z.S.push({x1:-g,z1:-hw,x2:0,z2:hw,g:1});z.G.push(['Galería de la punta',g*W]);n.abi.push([-g,0]);n.cer.push([-g+.12,1]);muebles(b.f,.1,-1.5,0,-1);z.T.push({t:'Galería de la punta',x:-g+.75,z:.9,mx:0,mz:0,my:1.8})}
  // la galería del costado va delante de los ventanales del estar; el parrillero queda en la punta de la cocina
  if(lt){const x1=e0,x2=e0+Math.max(L,parr?5.4:4.2),q=x2-x1;alero(parr?'Galería con parrillero':'Galería del costado',x1,hw,x2,hw+GAL,'z+',bajo(n));if(!parr||q>8)muebles(b.f,hw+1.6,x1+(parr?1.6:q*.4),1,0);
   if(parr){const mv=x1+(q>8?4.6:2);parri(b.f,hw+GAL-.95,x2-.66,0,-1,-1);b.f('mesa',hw+1.6,mv,.95,1.8,.75);for(const s of[-1,1])for(const k of[-.5,.5])b.f('silla',hw+1.6+s*.68,mv+k,.42,.42,.46,0,[s,0])}
   z.T.push({t:parr?'Galería con parrillero':'Galería del costado',x:x1+.9,z:hw+2.4,mx:x2,mz:hw+1.2,my:1.4})}
  z.T.push(...b.TE,...b.TD);if(!parr)z.T.push(b.f&&modVis(b,z));
  z.ini=[-g-1.5,hw+(lt?GAL:0)+6];z.cam=tres||lt&&!g?[-.42,.2]:[-.72,.17]}
 else if(forma==='dos'){const GM=4.8,TU=2*E+PAS,n=nave('x',0,0,0),lp=c.lvd==='parr',xg=lp?0:LAR.serv,a=modulo(lp?{eje:'x',ox:0,oz:0,W,segs:['estar','serv2'],toi:TD,ing:1,Le:L,nav:n,coc:1,cku:[-hw+E+PAS+.25,hw-E-1.2],frente:[.3,L-1.3]}:{eje:'x',ox:0,oz:0,W,segs:['serv','estar'],toi:TD,Le:L,nav:n,coc:-1,cku:[-hw+E+1.2,hw-E-1.2],frente:[LAR.serv+1.3,LAR.serv+L-.3],tunel:TU},z),x1=a.Lb,x2=x1+GM;
  const b=modulo({eje:'x',ox:x2,oz:0,W,segs:['bano',...DS,...(dorm===3?['banoS','suite']:[])],nav:n,entrada:'i',dorms:dn},z);n.v1=x2+b.Lb;n.est.push(a.est);n.abi.push([x1,x2,1]);z.N.push(n);z.S.push({x1,z1:-hw+TU,x2,z2:hw,g:1});z.G.push([c.pdo==='no'?'Galería entre los módulos':'Parrillero entre los módulos',GM*(W-TU)]);
  // paso cerrado por el fondo: se va de los dormitorios al estar sin salir afuera
  {const Hn=alto(n),u1=-hw+TU,w=(zz,nz,h,id,ops)=>z.M.push({e:E,ad:null,pico:0,id,x1,z1:zz,x2,z2:zz,n:[0,nz],ops,top:[[0,h],[GM,h]]});w(-hw+E/2,-1,Hn(-hw),'fondo',[{s:GM/2-1.2,w:2.4,y0:.9,y1:2.1,k:'v'}]);w(u1-E/2,1,Hn(u1-E/2),'nexo',[]);
   for(const q of[x1+.03,x2-.03])z.M.push({e:.05,x1:q,z1:-hw+E-.01,x2:q,z2:u1-E+.01,n:0,ad:null,ops:[{s:PAS/2-.465,w:.95,y0:0,y1:2.12,k:'i',libre:1}],top:[[0,HA],[PAS+.02,HA]]});
   z.S.push({x1,z1:-hw,x2,z2:u1});z.C.push({x1,z1:-hw,x2,z2:u1,y:HA});z.R.push({n:'Corredor',x1,z1:-hw+E,x2,z2:u1-E,m2:GM*PAS,ch:1});z.m2+=GM*TU}
  const mt=Math.max(.95,hw-1.3);if(c.pdo!=='no')parri(a.f,-hw+TU+.45,x1+.3+PQ.a/2,1,0,1);a.f('mesa',mt,(x1+x2)/2,1,2,.75);for(const s of[-1,1])for(const q of[-.5,.5])a.f('silla',mt+s*.7,(x1+x2)/2+q,.42,.44,.46,0,[s,0]);
  if(gal){alero('Galería del frente',xg,hw,x2,hw+GAL,'z+',bajo(n));muebles(a.f,hw+1.6,xg+L*.35,1,0);z.T.push({t:'Galería del frente',x:xg+L*.4,z:hw+2.2,mx:x2,mz:0,my:1.6})}
  z.T.push(...a.TE,...a.TD,{t:c.pdo==='no'?'La galería, entre los dos módulos':'El parrillero, entre los dos módulos',x:x2-1,z:hw-.6,mx:x1+1.3,mz:-hw+TU,my:1.15},{t:'El paso a los dormitorios',x:x1+.7,z:-hw+E+PAS/2,mx:x2+1,mz:-hw+E+PAS/2,my:1.45},...b.TD);z.ini=[x1+1,hw+8];z.cam=[-.35,.2]}
 else if(forma==='ele'){const tres=dorm===3,e0=tres?LAR.suite+LAR.banoS:0,Ld=e0+L,GP=3.2,PW=1.5,GB=2,zn=hw+GP,j=Ld-W,xp=Ld-PW,n=nave('x',0,0,Ld),n2=nave('z',Ld-hw,zn,0,{sg:-1,sm:[true,false]});
  // dos modulos sueltos. El pasillo va por el borde de afuera; los dormitorios y el estar se abren al centro de la L
  const a=modulo({eje:'x',ox:0,oz:0,W,segs:[...(tres?['suite','banoS']:[]),'estar'],Le:L,nav:n,coc:1,cku:[-hw+E+.1,hw-E-1.5],frente:[e0+.2,j+.2],nexoF:Ld-E-PAS/2,punta:c.gfr==='si'&&!tres},z);if(c.gfr==='si')frente(n,a,0,-1);
  const b=modulo({eje:'z',espejo:1,patio:1,ox:Ld-hw,oz:zn,W,segs:['lav',...TS,'bano',...DS],nav:n2,entrada:'i',dorms:dn,vidrioPaso:[[LAR.lav+TO+LAR.bano/2,1.2,.9,2.1],...(dorm>1?[[LAR.lav+TO+LAR.bano+LAR.dorm/2,1.6,.9,2.1]]:[])]},z);n2.v1=zn+b.Lb;n.est.push(a.est);z.N.push(n,n2);
  const su=z.su=+Math.max(0,Math.min(bajo(n),bajo(n2,-1))-2.62).toFixed(3),w=(x,nx,ops)=>z.M.push({e:E,ad:null,id:'nexo',x1:x,z1:hw,x2:x,z2:zn,n:[nx,0],ops,top:[[0,2.35+su],[GP,2.35+su]]});w(xp+E/2,-1,[{s:.5,w:2.2,y0:0,y1:2.1,k:'c'}]);w(Ld-E/2,1,[{s:.8,w:1.6,y0:.9,y1:2.1,k:'v'}]);
  for(const[q,w]of[[hw+.03,1.1],[zn-.03,.95]])z.M.push({e:.05,x1:xp+.05,z1:q,x2:Ld-.05,z2:q,n:0,ad:null,ops:[{s:PW-.05-E-PAS/2-w/2,w,y0:0,y1:2.12,k:'i',libre:1}],top:[[0,2.35+su],[PW-.1,2.35+su]]});
  z.S.push({x1:xp,z1:hw,x2:Ld,z2:zn});z.C.push({x1:xp,z1:hw-.05,x2:Ld,z2:zn+.05,y:2.33+Math.min(su,.37)});z.R.push({n:'Pasillo',x1:xp+E,z1:hw,x2:Ld-E,z2:zn,m2:(PW-2*E)*GP,ch:1});z.m2+=PW*GP;z.Y.push({eje:'x',a:xp-.02,b:Ld+.06,c0:hw-.02,c1:zn+.02,ha:2.56+su,hb:2.54+su});
  if(gal||parr){ // galeria en L: une los dos modulos por el lado del patio, siempre por debajo de los aleros
   z.S.push({x1:e0,z1:hw,x2:xp,z2:zn,g:1},{x1:j-GB,z1:zn,x2:j,z2:zn+b.Lb,g:1});z.G.push(['Galería del estar',(xp-e0)*GP],['Galería de los dormitorios',GB*b.Lb]);
   z.Y.push({eje:'z',a:hw,b:zn+.02,c0:e0-.05,c1:xp-.03,ha:2.62+su,hb:2.5+su,mad:[[e0,xp-.05]]},{eje:'x',a:j,b:j-GB-.3,c0:zn+.02,c1:zn+b.Lb+.1,ha:2.62+su,hb:2.5+su,mad:[[zn+.05,zn+b.Lb]]});
   const h=2.2+su,co=(x,q)=>z.co.push([x,q,h-.06]),nx=Math.max(1,Math.ceil((j-GB-e0)/LAP)),nq=Math.ceil((b.Lb-.1)/LAP);for(let i=0;i<=nx;i++)co(e0+.1+(j-GB-e0)*i/nx,zn-.1);for(let i=1;i<=nq;i++)co(j-GB+.1,zn-.1+b.Lb*i/nq);z.V.push([e0,zn-.1,j-GB+.1,zn-.1,h],[j-GB+.1,zn-.1,j-GB+.1,zn+b.Lb,h]);
   for(let i=0;i<=nx;i+=nx){const x=e0+.1+(j-GB-e0)*i/nx;z.V.push([x,hw,x,zn-.1,2.4+su,h+.09])}for(let i=nq;i<=nq;i++){const q=zn-.1+b.Lb*i/nq;z.V.push([j,q,j-GB+.1,q,2.4+su,h+.09])}
   if(parr)parri(a.f,zn-.98,e0+.66,0,1,-1);const xm=(e0+j)/2+(parr?1:.1);a.f('mesa',hw+1.7,xm,.95,1.7,.75);for(const s of[-1,1])for(const q of[-.45,.45])a.f('silla',hw+1.7+s*.68,xm+q,.42,.42,.46,0,[s,0]);for(const q of[-1,1])a.f('sillon',zn+LAR.lav+LAR.bano/2+q*.55,j-.6,.72,.72,.42,0,[0,1]);
   z.T.push({t:'El patio: todo se abre al centro',x:j-GB-1,z:zn+1.6,mx:j-.5,mz:hw,my:1.4})}
  z.T.push(...a.TE,{t:'El pasillo',x:Ld-E-.5,z:hw+.75,mx:Ld-E-.55,mz:zn+4,my:1.45},...b.TD,...a.TD);z.ini=[j-GB-3.5,zn+b.Lb+1];z.cam=[-.72,.4]}
 else{const tres=dorm===3,PT=c.patio||6,KZ=1.75,n=nave('z',0,0,0,{sm:[true,false]}),n2=nave('z',W+PT,0,0,{sg:-1,sm:[true,false]});
  const Ld=L+(tres?LAR.suite+LAR.banoS:0),a=modulo({eje:'z',ox:0,oz:0,W,segs:['estar',...(tres?['banoS','suite']:[])],Le:L,nav:n,coc:-1,cku:[-hw+E+.1,hw-E-1.5],frente:[2,L-.1],nexoF:.95,punta:!tres},z);
  const b=modulo({eje:'z',ox:W+PT,oz:0,W,segs:['lav',...TS,'bano',...DS],nav:n2,nexoB:.95,dorms:dn,vidrioPaso:[[3.6,2.2,.4,2.1],...(dn.length?[[LAR.lav+TO+LAR.bano+LAR.dorm*(dn.length-.44)+(DS.length>dn.length?LAR.banoD:0),Math.min(2,LAR.dorm-1.2),0,2.2,'c']]:[])]},z);n.v1=a.Lb;n2.v1=b.Lb;if(c.gfr==='si')frente(n,a,a.Lb,1);n.est.push(a.est);z.N.push(n,n2);
  const x1=hw,x2=hw+PT,su=z.su=+Math.max(0,Math.min(bajo(n),bajo(n2,-1))-2.58).toFixed(3),w=(o)=>z.M.push({e:E,pico:0,ad:null,...o,top:[[0,2.42+su],[PT,2.42+su]]}),op=(s,ww,y0,y1,k='v')=>({s:s-ww/2,w:ww,y0,y1,k});
  w({x1,z1:E/2,x2,z2:E/2,n:[0,-1],id:'nexo',ops:[op(PT/2,2.4,.9,2.1)]});w({x1,z1:KZ-E/2,x2,z2:KZ-E/2,n:[0,1],id:'nexo',ops:[op(PT/2,PT-1.4,0,2.15,'c')]});
  for(const q of[x1+.03,x2-.03])z.M.push({e:.05,x1:q,z1:.05,x2:q,z2:KZ-.05,n:0,ad:null,ops:[{s:.9-.55,w:1.1,y0:0,y1:2.12,k:'i',libre:1}],top:[[0,2.42+su],[KZ-.1,2.42+su]]});
  z.S.push({x1,z1:0,x2,z2:KZ});z.C.push({x1,z1:0,x2,z2:KZ,y:2.4+Math.min(su,.3)});z.R.push({n:'Corredor',x1,z1:E,x2,z2:KZ-E,m2:PT*(KZ-2*E),ch:1});z.m2+=PT*KZ;z.Y.push({eje:'z',a:-.12,b:KZ+.12,c0:x1,c1:x2,ha:2.56+su,hb:2.54+su});
  if(gal||parr){alero('Galería del patio',x1,KZ,x2,KZ+GAL,'z+',2.52+su);const f=(t,x,zz,ww,d,h,y=0,o=null)=>z.F.push({t,x,z:zz,w:ww,d,h,y,o});const cx=(x1+x2)/2-(parr?1.1:0);if(parr)parri((t,u,v,w,d,h,y,o)=>f(t,u,v,w,d,h,y,o),x2-.47,KZ+GAL-.92,-1,0,-1);for(const q of[-1,1])f('sillon',cx+q*.95,KZ+1.4,.72,.72,.42,0,[0,-1]);f('ratona',cx,KZ+1.9,.6,.6,.35)}
  z.T.push({t:gal||parr?'El patio y su galería':'El patio',x:(x1+x2)/2+.3,z:KZ+2.7,mx:(x1+x2)/2,mz:0,my:1.4},...a.TE,...a.TD,{t:'El corredor',x:x1+.9,z:KZ/2,mx:x2+1,mz:KZ/2,my:1.45},...b.TD);z.ini=[(x1+x2)/2,Math.max(a.Lb,b.Lb)+4.5];z.cam=[-.16,.42]}
 return z}
const modVis=(b,z)=>{const r=z.R.find(r=>r.g);return{t:'El estar desde el paso',x:r.x2-.9,z:r.z1+.65,mx:r.x1,mz:(r.z1+r.z2)/2+.5,my:1.4}};
export function plano(c){
 const e1=ESTILO[c.estilo]||ESTILO.garzon,al0=c.ale||'cae',es={...e1,ale:c.cub==='cuatro'&&al0==='marco'?'cae':al0},p=c.forma==='granero'?granero(c,es):modulos(c,es);
 p.S.filter(s=>s.g).forEach((s,i)=>{s.n=p.G[i][0];s.m2=p.G[i][1]});
 if(c.cub==='inclinado'&&c.forma!=='granero')for(const n of p.N){const q=[];let v=n.v0;for(const[a,b]of[...n.abi].sort((x,y)=>x[0]-y[0])){if(a>v+.05)q.push([v,a]);v=Math.max(v,b)}if(n.v1>v+.05)q.push([v,n.v1]);n.est=q}
 p.ha=c.forma==='granero'&&c.cub==='plano'?2.8:HA;apoyos(p);
 p.O=[];for(const n of p.N){const X=n.eje==='x',q=(u1,v1,u2,v2)=>X?{x1:v1,z1:n.c+u1,x2:v2,z2:n.c+u2}:{x1:n.c+u1,z1:v1,x2:n.c+u2,z2:v2},hw=n.hw;n.mar=[];
  if(n.tipo==='plano'){n.a0=n.a1=0;const b={e:E,band:1,ops:[],ad:null,pico:0,base:n.h},w=(u1,v1,u2,v2,nu,nv)=>{const l=Math.hypot(u2-u1,v2-v1);p.M.push({...b,...q(u1,v1,u2,v2),n:X?[nv,nu]:[nu,nv],top:[[0,n.h+PRET],[l,n.h+PRET]]})};
   for(const k of[-1,1])w(k*(hw-E/2),n.v0,k*(hw-E/2),n.v1,k,0);w(-hw,n.v0+E/2,hw,n.v0+E/2,0,-1);w(-hw,n.v1-E/2,hw,n.v1-E/2,0,1)}
  else if(es.ale==='marco')for(const e of[0,1]){if(n.sm[e])continue;const v=e?n.v1:n.v0,d=e?1:-1,ab=n.abi.some(a=>a[e]===v);if(ab){n.cer=n.cer.filter(c=>Math.abs(c[0]-v)>.4);n['a'+e]=.02}else{n['a'+e]=MAR;p.S.push({...q(-hw,Math.min(v,v+d*MAR),hw,Math.max(v,v+d*MAR)),g:1,mar:1})}
   const v1=ab?v-d*MAR:v,v2=ab?v:v+d*MAR;n.mar.push([Math.min(v1,v2),Math.max(v1,v2),d]);for(const k of[-1,1])p.O.push(q(Math.min(k*hw,k*(hw-.36)),Math.min(v1,v2),Math.max(k*hw,k*(hw-.36)),Math.max(v1,v2)))}}
 // a cuatro aguas los muros de punta no llegan a la cumbrera: el techo baja también por ahí
 for(const n of p.N)if(n.tipo==='cuatro'){n.a0=n.a1=n.al;for(const w of p.M){if(w.band)continue;const X=n.eje==='x',[a,b]=X?[w.z1-n.c,w.z2-n.c]:[w.x1-n.c,w.x2-n.c],[d,e]=X?[w.x1,w.x2]:[w.z1,w.z2];if(Math.abs(d-e)>.05||Math.min(a,b)>-n.hw+.4||Math.max(a,b)<n.hw-.4||d<n.v0-.3||d>n.v1+.3||(p.forma==='ele'||p.forma==='u'||c.forma==='ele'||c.forma==='u')&&Math.abs(a+b)>.3)continue;
   if(w.top.every(t=>t[1]<=HA+.01))continue;const l=Math.abs(b-a),t=Math.max(0,Math.min(d-n.v0,n.v1-d,n.hw)),q=n.hw-t,h=n.h+(t<.2?0:t)*n.pend,s0=n.hw-l/2;w.pico=1;w.top=t<.2?[[0,n.h],[l,n.h]]:q<.05?[[0,n.h],[l/2,h],[l,n.h]]:[[0,n.h],[l/2-q,h],[l/2+q,h],[l,n.h]];if(t<n.hw*.7)w.fronton=0}}
 for(const w of p.M)w.fr=c.fron||'tri';
 // campana y heladera contra un muro con ventana: la ventana se corre o se achica, nunca quedan encimadas
 const corre=(sa=0)=>{let nq=0;for(const w of p.M)delete w.no;for(const f of p.F){if(f.t!=='campana'&&f.t!=='torre'&&!(f.t==='heladera'&&!f.y))continue;for(const w of p.M){if(!w.n||w.band)continue;const l=Math.hypot(w.x2-w.x1,w.z2-w.z1),dx=(w.x2-w.x1)/l,dz=(w.z2-w.z1)/l,rx=f.x-w.x1,rz=f.z-w.z1,s=rx*dx+rz*dz,d=Math.abs(rx*dz-rz*dx);if(d>.47||s<0||s>l)continue;const h=(Math.abs(dx)>.5?f.w:f.d)/2+.12;(w.no||=[]).push([s-h,s+h])}}
 if(sa)for(const w of p.M)if(w.no){const L=[];for(const q of w.no.sort((a,b)=>a[0]-b[0])){const u=L[L.length-1];if(u&&q[0]<u[1]+.5)u[1]=Math.max(u[1],q[1]);else L.push([...q])}w.no=L}
 for(const w of p.M)if(w.no)for(const o of w.ops)if(o.k==='v')for(const[a,b]of w.no){if(o.s>=b||o.s+o.w<=a)continue;const l=Math.hypot(w.x2-w.x1,w.z2-w.z1),ot=w.ops.filter(q=>q!==o),lo=Math.max(.32,...w.no.filter(q=>q[1]<=a+.01).map(q=>q[1]),...ot.filter(q=>q.s+q.w<=a).map(q=>q.s+q.w+.14)),hi=Math.min(l-.32,...w.no.filter(q=>q[0]>=b-.01).map(q=>q[0]),...ot.filter(q=>q.s>=b).map(q=>q.s-.14)),c=o.s+o.w/2,iz=a-lo,de=hi-b,z=iz>=Math.min(o.w,1)&&(c<=(a+b)/2||de<Math.min(o.w,1))||iz>=de,W=Math.max(.5,Math.min(o.w,z?iz:de));if(sa&&(z?iz:de)<.49){o.fuera=1;nq++;continue}o.s=z?Math.max(lo,Math.min(o.s,a-W)):Math.min(hi-W,Math.max(o.s,b));o.w=W}
 if(nq)for(const w of p.M)w.ops=w.ops.filter(o=>!o.fuera);return nq};corre();
 // garganta de luz: perímetro de los ambientes, sin baños ni guardados
 p.gar=p.R.filter(r=>!/Baño|Toilette/.test(r.n)&&!r.ch&&r.x2-r.x1>.9&&r.z2-r.z1>.9);
 // cenefa de yeso: ancho, alto y altura de abajo. En los ambientes abiertos al techo pasa por debajo de la ventana del frontón
 for(const r of p.gar){const mx=(r.x1+r.x2)/2,mz=(r.z1+r.z2)/2,n=p.N.find(n=>{const X=n.eje==='x',u=(X?mz:mx)-n.c,v=X?mx:mz;return Math.abs(u)<n.hw&&n.est.some(([a,b])=>v>a&&v<b)}),q=p.C.find(q=>mx>q.x1&&mx<q.x2&&mz>q.z1&&mz<q.z2);r.cenefa=!!(n&&!q&&n.tipo!=='plano');r.yt=q?q.y:n?n.h:HA;r.cen=n&&!q?{an:.45,al:.22,y:n.h-(n.tipo==='dosaguas'?.46:.34)}:{an:.3,al:.16,y:(q?q.y:HA)-.3}}
 if(c.horb==='si')horno(p,c);muebles(p,c);if(c.mu&&c.mu.m&&c.mu.m.Cocina&&corre(1)){const q=p.MU.find(q=>q.coc);if(q)q.avi.push('Así no queda lugar para la ventana de la cocina, y se saca. Si la querés mantener, estirá la cocina o dejá el horno bajo el anafe.')}aereos(p,c);
 const per=p.gar.filter(r=>r.cenefa).reduce((s,r)=>s+2*(r.x2-r.x1+r.z2-r.z1),0),cen=c.luz&&c.luz!=='sin'?per:0;
 // el caño de la campana muere en la cenefa o en el cielorraso, nunca los atraviesa
 for(const f of p.F)if(f.t==='campana'){const[ox,oz]=f.o||[0,-1],x=f.x+ox*.1,z=f.z+oz*.1,r=p.gar.find(r=>x>r.x1-.3&&x<r.x2+.3&&z>r.z1-.3&&z<r.z2+.3);if(cen&&r&&r.cenefa)f.h=r.cen.y+.01-f.y;else{const n=p.N.find(n=>{const X=n.eje==='x',u=(X?z:x)-n.c;return Math.abs(u)<n.hw});if(n){const X=n.eje==='x',v=X?x:z,u=(X?z:x)-n.c;f.h=(n.tipo==='cuatro'?n.h+Math.max(0,Math.min(n.hw-Math.abs(u),v-n.v0,n.v1-v))*n.pend:alto(n)(u))+.04-f.y}}}
 librapostes(p);const dv0=ventanas(p,c.va),frs=p.M.filter(w=>w.fronton).map(w=>[fronton(w,'tri'),fronton(w)]),pf=b=>b?pesoV(b.t==='red'?'redonda':'fijo',b.m2)*(EURO(c)&&b.t!=='red'?1.18:1):0,vq=(dv0.q1+frs.reduce((s,q)=>s+pf(q[1]),0))*FABV(c),dvid=vq-dv0.q0-frs.reduce((s,q)=>s+pf(q[0]),0);
 if(c.cub==='inclinado')altas(p);
 let fach=0,muro=0,ints=0;for(const w of p.M)if(w.n){let a=0;for(let i=1;i<w.top.length;i++)a+=(w.top[i][0]-w.top[i-1][0])*(w.top[i][1]+w.top[i-1][1])/2;if(!w.band)muro+=a;ints+=(a-w.ops.reduce((s,o)=>s+o.w*(o.y1-o.y0),0))*(w.band?0:1);fach+=a-(w.base||0)*w.top[w.top.length-1][0]-w.ops.reduce((s,o)=>s+o.w*(o.y1-o.y0),0)}
 for(const w of p.M)if(!w.n&&!w.band){let a=0;for(let i=1;i<w.top.length;i++)a+=(w.top[i][0]-w.top[i-1][0])*(w.top[i][1]+w.top[i-1][1])/2;ints+=2*(a-w.ops.reduce((s,o)=>s+o.w*(o.y1-o.y0),0))}
 const hum=p.R.filter(r=>/Baño|Toilette/.test(r.n)),mb=hum.reduce((s,r)=>s+r.m2,0);ints=Math.max(0,ints-hum.reduce((s,r)=>s+2*(r.x2-r.x1+r.z2-r.z1)*HA,0));const cint=Math.max(0,p.m2-mb); // muros y cielorrasos por dentro, sin los baños
 const caj=l=>({x0:Math.min(...l.map(s=>s.x1)),x1:Math.max(...l.map(s=>s.x2)),z0:Math.min(...l.map(s=>s.z1)),z1:Math.max(...l.map(s=>s.z2))});
 let ht=0;for(const n of p.N)ht=Math.max(ht,n.h+(n.tipo==='dosaguas'||n.tipo==='cuatro'?Math.min(n.hw,n.tipo==='cuatro'?(n.v1-n.v0)/2:99)*n.pend:n.tipo==='inclinado'?2*n.hw*n.pend:PRET-.35));
 // cielorraso de aleros y galerías, y los costados del marco, medidos sobre la pendiente
 let cielo=0,techo=0;for(const n of p.N){const L=n.v1-n.v0,cs=Math.hypot(1,n.pend),ab=n.abi.reduce((s,[a,b])=>s+b-a,0),q=n.tipo==='plano',a=q?0:n.al,pl=(L+n.a0+n.a1)*2*(n.hw+a)*cs,ad=(L-ab)*2*n.hw*cs;cielo+=pl-ad;techo+=pl-ab*2*n.hw*cs;for(const[u,v]of n.mar)cielo+=2*alto(n)(n.hw)*(v-u)}
 for(const t of p.Y){const l=Math.hypot(t.b-t.a,t.ha-t.hb),g=(t.mad||[]).reduce((s,[u,v])=>s+v-u,0);cielo+=g*l;techo+=Math.max(0,t.c1-t.c0-g)*l}
 const wd=c.sis==='wood';p.B=estructura(p,c);p.B2=tapado(p,c);ajusta([...p.B,...p.B2]);llega(p.B);p.kg=p.B.filter(b=>!b.m&&!b.t).reduce((s,b)=>s+b.kg,0);p.m3=p.B.filter(b=>b.m).reduce((s,b)=>s+b.m3,0);p.m3g=p.B.filter(b=>b.m&&/galería/.test(b.nom)).reduce((s,b)=>s+b.m3,0);p.cimi=cimiento(p,c,c.cim==='columnas'?.64:c.pext==='deck'&&p.G.length?.42:.3);
 // borde bajo de galerías: con marco, al ras o con pretil la tapa cubre todo el sandwich y también la viga que lo sostiene
 if(c.cub==='plano'||c.ale==='ras'||es.ale==='marco')for(const t of p.Y){if(!(t.mad||[]).some(([a,b])=>b-a>.3))continue;const X=t.eje==='x',lo=Math.min(t.a,t.b)-.1,hi=Math.max(t.a,t.b)+.1,en=q=>{const u=X?q[0]:q[2],v=X?q[2]:q[0];return u>lo&&u<hi&&v>t.c0-.15&&v<t.c1+.15},V=p.B.filter(q=>/^Viga de galería/.test(q.nom)&&en(q.a)&&en(q.z));if(!V.length)continue;const yb=Math.min(...V.map(q=>q.a[1]-q.h/2))-.02;t.prof=+Math.max(.24,t.hb+.11-yb).toFixed(3);
  const li=v=>{const u=(t.a*.3+t.b*.7),x=X?u:v,z=X?v:u;return!p.S.some(s=>!s.g&&x>s.x1-.02&&x<s.x2+.02&&z>s.z1-.02&&z<s.z2+.02)&&!p.Y.some(o=>{if(o===t)return 0;const X2=o.eje==='x',u2=X2?x:z,v2=X2?z:x;return u2>Math.min(o.a,o.b)-.02&&u2<Math.max(o.a,o.b)+.02&&v2>o.c0-.02&&v2<o.c1+.02})?1:0};t.p0=li(t.c0-.12);t.p1=li(t.c1+.12)}
 // lo que cada forma de techo suma en obra: cumbreras, limatesas, pretil, babetas, canaletas y bordes
 const tt={tipo:c.cub,pend:Math.max(...p.N.map(n=>n.pend)),nav:0,cum:0,lim:0,pret:0,ban:0,babe:0,can:0,cint:0,cene:0};for(const w of p.M)if(w.band)tt.ban+=(w.top[0][1]-w.base)*Math.hypot(w.x2-w.x1,w.z2-w.z1);
 for(const n of p.N){const L=n.v1-n.v0+n.a0+n.a1,a=n.tipo==='plano'?0:n.al,A=2*(n.hw+a),cs=Math.hypot(1,n.pend),m=Math.min(L,A)/2;tt.nav+=L*A*cs;if(n.tipo==='dosaguas'){tt.cum+=L;tt.can+=2*L;tt.cene+=2*A*cs}else if(n.tipo==='cuatro'){tt.cum+=Math.abs(L-A);tt.lim+=4*Math.hypot(m,m,m*n.pend);tt.can+=2*(L+A)}else if(n.tipo==='inclinado'){tt.can+=L;tt.cene+=2*A*cs+L}else{tt.pret+=2*(L+A)-.8;tt.cint+=L}}
 for(const t of p.Y){tt.can+=t.c1-t.c0;if(c.cub==='plano'||c.cub==='inclinado')tt.babe+=t.c1-t.c0;if(t.prof)tt.cene+=t.c1-t.c0+(t.p0+t.p1)*Math.abs(t.b-t.a)}
 const vid=p.M.reduce((s,w)=>s+(w.n?w.ops.reduce((s,o)=>s+(o.k==='p'?0:o.t==='redonda'?Math.PI/4*Math.min(o.w,o.y1-o.y0)**2:o.w*(o.y1-o.y0)),0):0),0)+frs.reduce((s,[a,b])=>s+(b?b.m2:0),0);
 const pin=p.M.reduce((s,w)=>s+w.ops.filter(o=>o.k==='i'&&!o.libre&&o.w<.92).length,0);
 // escalones de acceso cuando la casa va elevada: en cada puerta sin galería delante y uno por galería
 const esc=[];if(c.cim==='columnas'){const en=(x,z)=>p.S.some(s=>x>s.x1-.02&&x<s.x2+.02&&z>s.z1-.02&&z<s.z2+.02);for(const w of p.M)if(w.n&&!w.band){const l=Math.hypot(w.x2-w.x1,w.z2-w.z1);for(const o of w.ops)if(o.y0<.05&&(o.k==='p'||o.k==='c')){const s=(o.s+o.w/2)/l,x=w.x1+(w.x2-w.x1)*s,z=w.z1+(w.z2-w.z1)*s;if(!en(x+w.n[0]*.4,z+w.n[1]*.4))esc.push({x:x+w.n[0]*.1,z:z+w.n[1]*.1,n:w.n,w:Math.min(1.8,Math.max(1,o.w))})}}
  for(const s of p.S.filter(s=>s.g&&!s.mar)){const mx=(s.x1+s.x2)/2,mz=(s.z1+s.z2)/2,L=[[mx,s.z2,0,1,s.x2-s.x1],[mx,s.z1,0,-1,s.x2-s.x1],[s.x1,mz,-1,0,s.z2-s.z1],[s.x2,mz,1,0,s.z2-s.z1]].filter(q=>!en(q[0]+q[2]*.4,q[1]+q[3]*.4)).sort((a,b)=>b[4]-a[4])[0];if(L)esc.push({x:L[0],z:L[1],n:[L[2],L[3]],w:1.8})}}
 // tabla de cierre del deck: solo en los bordes a la vista, no contra la casa ni contra otro deck
 const zoc=[];if(c.pext==='deck'){const en=(x,z)=>p.S.some(s=>x>s.x1&&x<s.x2&&z>s.z1&&z<s.z2);for(const s of p.S.filter(s=>s.g))for(const[a,b,x,z,nx,nz]of[[s.x1,s.z1,s.x2,s.z1,0,-1],[s.x1,s.z2,s.x2,s.z2,0,1],[s.x1,s.z1,s.x1,s.z2,-1,0],[s.x2,s.z1,s.x2,s.z2,1,0]]){const l=Math.hypot(x-a,z-b),N=Math.max(1,Math.round(l/.1));let i0=-1;for(let i=0;i<=N;i++){const t=(i+.5)/N,v=i<N&&!en(a+(x-a)*t+nx*.06,b+(z-b)*t+nz*.06);if(v&&i0<0)i0=i;if(!v&&i0>=0){zoc.push({x1:a+(x-a)*i0/N,z1:b+(z-b)*i0/N,x2:a+(x-a)*i/N,z2:b+(z-b)*i/N,n:[nx,nz],l:l*(i-i0)/N});i0=-1}}}}
 return{...p,tt,esc,zoc,fach,muro,ints,mb,hum,dvid,vq,pin,cint,cen,cielo,techo,vid,frontones:frs.filter(q=>q[0]).length,parr:p.F.some(f=>f.t==='parrillero'),ht,mg:p.G.reduce((s,q)=>s+q[1],0),b:caj(p.S),k:caj(p.S.filter(s=>!s.g||c.forma==='granero'&&s.x2<0)),forma:c.forma,dorm:c.dorm}}
// en las puntas rectas (techo plano, inclinado o a cuatro aguas) la viga lleva dos postes intermedios; con dos aguas trabaja la cercha o el pórtico.
// El costado abierto entre los dos módulos lleva uno al medio
function apoyos(p){for(const n of p.N){const H=alto(n),P=(u,v)=>n.eje==='x'?[v,n.c+u]:[n.c+u,v],pon=(u,v,q)=>p.co.push([...P(u,v),H(n.tipo==='cuatro'&&!u?n.hw:u*q)-.05]);n.apo=[];
 if(n.tipo!=='dosaguas')for(const[v,col]of n.cer)if(col){const k=2*n.hw<5.6?1:Math.max(2,Math.ceil((2*n.hw-.2)/LAP));for(let i=1;i<k;i++)pon(-n.hw+.1+(2*n.hw-.2)*i/k,v,n.tipo==='cuatro'?n.hw/(Math.abs(-n.hw+.1+(2*n.hw-.2)*i/k)||1):1);n.apo.push([v,k])}
 for(const q of n.abi)if(q[2]&&q[1]-q[0]>3.2){pon(n.hw-.1,(q[0]+q[1])/2,1);q[3]=2}}}
// ---------- planta en SVG ----------
export function planta(p,sel){const cotas=sel!==false;
 const S=60,mg=70,b=p.b,X=x=>((x-b.x0)*S+mg).toFixed(1),Y=q=>((q-b.z0)*S+mg-20).toFixed(1),wT=(b.x1-b.x0)*S+mg*2;let hT=(b.z1-b.z0)*S+mg*1.75;const ch=typeof innerWidth!=='undefined'&&innerWidth<821,U=Math.max(1,Math.max(wT/860,hT/620))*(ch?1.5:1);hT+=22*(U-1);let o='';
 const rc=(x1,z1,x2,z2,c)=>`<rect class="${c}" x="${X(Math.min(x1,x2))}" y="${Y(Math.min(z1,z2))}" width="${(Math.abs(x2-x1)*S).toFixed(1)}" height="${(Math.abs(z2-z1)*S).toFixed(1)}"/>`;
 for(const s of p.S)o+=rc(s.x1,s.z1,s.x2,s.z2,s.g?'gal':'piso');for(const[x,q]of p.co)o+=rc(x-.1,q-.1,x+.1,q+.1,'mu');
 for(const f of p.F)if(!['alfombra','espejo','campana','aereo'].includes(f.t)&&!(f.y>0&&f.t==='lava')){o+=rc(f.x-f.w/2,f.z-f.d/2,f.x+f.w/2,f.z+f.d/2,'eq');if(f.t==='horno')o+=`<circle class="eq" cx="${X(f.x)}" cy="${Y(f.z)}" r="${.5*S}"/>`+rc(f.x+f.o[0]*.5-.2,f.z+f.o[1]*.5-.2,f.x+f.o[0]*.5+.2,f.z+f.o[1]*.5+.2,'eq');if(f.t==='parrillero'){const[a,b]=f.o,c=.075;o+=a?rc(f.x+a*c-.35,f.z-.65,f.x+a*c+.35,f.z+.65,'eq')+rc(f.x+a*c-.3,f.z+.28,f.x+a*c+.3,f.z+.6,'eq'):rc(f.x-.65,f.z+b*c-.35,f.x+.65,f.z+b*c+.35,'eq')+rc(f.x+.28,f.z+b*c-.3,f.x+.6,f.z+b*c+.3,'eq')}}
 for(const q of p.O)o+=rc(q.x1,q.z1,q.x2,q.z2,'mu');
 for(const w of p.M){if(w.band)continue;const l=Math.hypot(w.x2-w.x1,w.z2-w.z1),dx=(w.x2-w.x1)/l,dz=(w.z2-w.z1)/l,h=w.e/2;const seg=(a,b,c)=>{const x1=w.x1+dx*a,z1=w.z1+dz*a,x2=w.x1+dx*b,z2=w.z1+dz*b;return rc(x1-Math.abs(dz)*h,z1-Math.abs(dx)*h,x2+Math.abs(dz)*h,z2+Math.abs(dx)*h,c)};
  let s=0;for(const q of w.ops.filter(q=>!q.alta).sort((a,b)=>a.s-b.s)){o+=seg(s,q.s,'mu');s=q.s+q.w;
   if(q.k==='v'||q.k==='c')o+=seg(q.s,s,'ve').replace('/>',q.id?` data-va="${q.id}"/>`:'/>');
   else if(q.w<(q.k==='i'?.92:1.05)&&!q.libre){const[nx,nz]=w.n||w.ad||[0,1],px=w.x1+dx*q.s,pz=w.z1+dz*q.s,ex=px+nx*q.w,ez=pz+nz*q.w,fx=px+dx*q.w,fz=pz+dz*q.w,r=(q.w*S).toFixed(1),cr=(ex-px)*(fz-pz)-(ez-pz)*(fx-px)>0?1:0;o+=`<path class="pu" d="M${X(px)} ${Y(pz)}L${X(ex)} ${Y(ez)}A${r} ${r} 0 0 ${cr} ${X(fx)} ${Y(fz)}"/>`}}
  o+=seg(s,l,'mu')}
 const rot=(ls,m,x,y)=>{const al=((ls.length+(m?1:0))*18+6)*U,an=(Math.max(...ls.map(t=>t.length))*8.8+8)*U;o+=`<rect class="fo" x="${(x-an/2).toFixed(1)}" y="${(y-al/2).toFixed(1)}" width="${an.toFixed(1)}" height="${al.toFixed(1)}"/>`;ls.forEach((t,i)=>o+=`<text class="no" x="${x.toFixed(1)}" y="${(y-al/2+(17+i*18)*U).toFixed(1)}">${t}</text>`);if(m)o+=`<text class="mt" x="${x.toFixed(1)}" y="${(y-al/2+(17+ls.length*18)*U).toFixed(1)}">${m.toFixed(1).replace('.',',')} m²</text>`};
 for(const r of p.R){if(r.oc||(ch&&(r.n==='Guardado'||r.n==='Toilette')))continue;const an=Math.abs(+X(r.x2)-+X(r.x1)),cab=t=>(t.length*8.8+8)*U<=an+14;let t=r.n;if(r.g){rot(['Estar, comedor','y cocina'],r.m2,(+X(r.x1)+ +X(r.x2))/2+(p.forma==='granero'?S*.5:0),+Y(p.forma==='granero'?r.z1+(r.z2-r.z1)*.37:(r.z1+r.z2)/2));continue}
  if(!cab(t))t=t.replace('Dormitorio','Dorm.').replace(/^Baño .*/,'Baño').replace(/^Vestidor .*/,'Vestidor');if(!cab(t))t=t.replace('Lavadero','Lav.').replace('Corredor','Corr.').replace('Distribuidor','Pasillo');if(t==='Guardado'&&!cab(t))continue;rot([t],r.ch||!cab(t)?0:r.m2,(+X(r.x1)+ +X(r.x2))/2,(+Y(r.z1)+ +Y(r.z2))/2)}
 for(const s of p.S)if(s.g&&!s.mar){const q=[s.n,s.m2],pa=q&&q[0].includes('arrillero');rot([pa?'Parrillero':'Galería'],q&&(s.z2-s.z1)>2.5?q[1]:0,(+X(s.x1)+ +X(s.x2))/2,+Y(s.z1+(s.z2-s.z1)*(p.forma==='granero'?.5:.8)))}
 const cota=(x1,y1,x2,y2,t,ver)=>`<path class="co" d="M${x1} ${y1}L${x2} ${y2}"/><circle class="cp" cx="${x1}" cy="${y1}" r="3.5"/><circle class="cp" cx="${x2}" cy="${y2}" r="3.5"/><text class="ct" ${ver?`transform="translate(${x1-9} ${(+y1+ +y2)/2}) rotate(-90)"`:`x="${(+x1+ +x2)/2}" y="${+y1+20*U}"`}>${t.toFixed(2).replace('.',',')} m</text>`;
 if(cotas){const yb=(+Y(b.z1)+24).toFixed(1),xb=(+X(b.x0)-28).toFixed(1),k=p.k;o+=cota(X(k.x0),yb,X(k.x1),yb,k.x1-k.x0)+cota(xb,Y(k.z0),xb,Y(k.z1),k.z1-k.z0,1);}
 // ubicación: el ambiente que se está diseñando queda enmarcado y el resto se atenúa
 if(sel&&sel.id){const R=p.R.find(r=>r.n===sel.r&&sel.x>r.x1-.1&&sel.x<r.x2+.1&&sel.z>r.z1-.1&&sel.z<r.z2+.1);if(R){const a=X(R.x1-.06),b=Y(R.z1-.06),c=X(R.x2+.06),d=Y(R.z2+.06);o+=`<path class="ate" fill-rule="evenodd" d="M0 0H${wT.toFixed(0)}V${hT.toFixed(0)}H0ZM${a} ${b}V${d}H${c}V${b}Z"/><path class="mar" d="M${a} ${b}H${c}V${d}H${a}Z"/>`}for(const q of p.MU){const w=q.la?q.l:q.f+q.hb,h=q.la?q.f+q.hb:q.l;o+=`<rect class="mq${q===sel?' el':''}" data-q="${q.id}" x="${X(q.x-w/2)}" y="${Y(q.z-h/2)}" width="${(w*S).toFixed(1)}" height="${(h*S).toFixed(1)}"><title>${q.id}</title></rect>`}}
 return `<svg class="plano" style="--u:${U.toFixed(2)}" viewBox="0 0 ${wT.toFixed(0)} ${hT.toFixed(0)}" role="img" aria-label="Planta de la casa de ${p.dorm} ${p.dorm>1?'dormitorios':'dormitorio'}">${o}</svg>`}
