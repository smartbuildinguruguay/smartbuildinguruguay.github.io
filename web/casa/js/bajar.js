// Ideas para bajar el costo por m²: prueba cada cambio en esta misma casa y dice cuánto ahorra.
const A=[
 ['cim','platea','Apoyarla en platea en vez de pilares','Si el terreno es parejo y no se inunda.'],
 ['ale','ras','Casa sin alero','Pierde la sombra del alero.'],['ale','cae','Techo a dos aguas con alero común',''],
 ['ext','chapa','Exterior en chapa','Se coloca en planchas enteras, de unos 3 m² cada una, y casi no lleva mantenimiento.'],['ext','pino','Exterior en pino','Hay que pintarlo cada dos o tres años.'],['cex','propio','Pino natural en vez de pintado','Va con protector transparente.'],
 ['sis','wood','Hacerla en wood frame','Se ve igual una vez terminada.'],['sis','steel','Hacerla en steel frame','Se ve igual una vez terminada.'],
 ['piso','vinilico','Piso vinílico',''],['piso','porcelanato','Piso de porcelanato','El que menos se gasta.'],
 ['inte','yeso','Paredes de yeso pintado','Podés dejar la madera en una sola pared.'],['cint','yeso','Cielorraso de yeso pintado',''],
 ['bano','claro','Piso de baños en porcelanato claro',''],['bpa','igual','Pared del baño igual que el piso',''],['bdu','igual','Ducha igual que la pared',''],['puer','blanca','Puertas enchapadas blancas',''],
 ['ciel','pino','Cielorraso de aleros en pino',''],['ciel','fbla','Cielorraso de aleros en fibrocemento pintado',''],
 ['cema','yeso','Cenefa de yeso en vez de madera','Mantiene la luz perimetral.'],['luz','sin','Sin cenefa perimetral','Con luces embutidas en el techo.'],['fron','sin','Sin ventana en el frontón','Entra menos luz al estar.'],
 ['marc','alu','Ventanas de aluminio','El PVC aísla mejor.'],['pvcc','blanco','PVC blanco en vez del europeo','El europeo aísla y cierra mejor.'],['vid','simple','Vidrio simple','La diferencia es chica y el doble vidrio la devuelve en calefacción: es lo último que conviene recortar.'],
 ['pext','deck','Galería con piso de deck','Va sobre postes y no lleva losa.'],['toi','no','Sin toilette',''],['ban','base','Un baño menos','También baja la superficie.'],['gmat','madera','Galería en madera',''],['horb','no','Dejar el horno de barro para después','La base se puede dejar prevista.']];
// o: casa. mide(casa) devuelve {t: total, m: m² interiores}. mas: cambios propios de cada pantalla [{n, tx, no, crece}]
import {con} from './plano.js';
// lo que ya se dejó desde esta lista no se vuelve a proponer
const dejado={};export const deja=(k,v)=>k&&(dejado[k]||=new Set()).add(v);
export function ideas(o,mide,mas=[],max=6){const b=mide(o),M={};for(const[k,v,tx,no]of A){if(o[k]===v||k==='ale'&&o.ale==='marco'||dejado[k]?.has(v)||o[k]===undefined||k==='pext'&&o.cim==='columnas'||k==='pvcc'&&o.marc!=='pvc'||k==='cex'&&o.ext!=='pino'||k==='ban'&&(o.dorm===1||o.forma==='granero'&&o.dorm===2)||k==='cema'&&(o.luz!=='cen'||(o.cema||'igual')==='igual'&&o.cint==='yeso'))continue;const n=con(o,k,v),q=mide(n),d=b.t-q.t;if(d>=300&&(!M[k]||d>M[k].d))M[k]={k,de:o[k],n,tx,no,d,x:q.t/q.m}}
 const L=Object.values(M);for(const e of mas){const q=mide(e.n),d=b.t-q.t,x=q.t/q.m;if(e.crece?x<b.t/b.m-5:d>=300)L.push({...e,d,x})}
 const g=L.filter(e=>e.crece),r=L.filter(e=>!e.crece).sort((a,b)=>b.d-a.d).slice(0,max-g.length);return{x:b.t/b.m,L:[...r,...g]}}
export function pintaIdeas(ul,R,nf,elige){ul.replaceChildren(...R.L.map(e=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.innerHTML=`<b>${e.tx}</b><span>${e.crece?`Sube el total USD ${nf(-e.d)} y el m² baja a USD ${nf(e.x)}`:`Ahorra USD ${nf(e.d)}, el m² queda en USD ${nf(e.x)}`}</span>${e.no?`<small>${e.no}</small>`:''}`;b.onclick=()=>{deja(e.k,e.de);elige(e.n)};li.append(b);return li}));if(!R.L.length){const li=document.createElement('li');li.textContent='Con esta forma y tamaño ya elegiste lo más económico en todo.';ul.append(li)}}
