// Por donde se puede caminar y el recorrido guiado. Sale todo de la misma planta.
const C=.08,PASA=['ducha','mampara','alfombra','almohada','espejo','campana','anafe','pileta'];
export function mundo(p){
 const X0=p.b.x0-6,Z0=p.b.z0-5,nx=Math.ceil((p.b.x1+6-X0)/C),nz=Math.ceil((p.b.z1+10-Z0)/C),R=[];
 for(const q of p.O)R.push([q.x1,q.z1,q.x2,q.z2]);
 for(const w of p.M){if(w.band)continue;const l=Math.hypot(w.x2-w.x1,w.z2-w.z1),dx=(w.x2-w.x1)/l,dz=(w.z2-w.z1)/l,h=w.e/2;
  const seg=(a,b)=>{if(b-a<.01)return;const x1=w.x1+dx*a,z1=w.z1+dz*a,x2=w.x1+dx*b,z2=w.z1+dz*b;R.push([Math.min(x1,x2)-Math.abs(dz)*h,Math.min(z1,z2)-Math.abs(dx)*h,Math.max(x1,x2)+Math.abs(dz)*h,Math.max(z1,z2)+Math.abs(dx)*h])};
  let s=0;for(const o of[...w.ops].filter(o=>!o.y0).sort((a,b)=>a.s-b.s)){let a=o.s,b=o.s+o.w;if(o.k==='c'){if(o.w>3){a+=o.w/4;b-=o.w/4}else a+=o.w/2}else if(o.k==='v')continue;seg(s,a);s=b}seg(s,l)}
 for(const f of p.F)if(!PASA.includes(f.t)&&f.y<1)R.push([f.x-f.w/2,f.z-f.d/2,f.x+f.w/2,f.z+f.d/2]);
 for(const[x,z]of p.co)R.push([x-.09,z-.09,x+.09,z+.09]);
 for(const n of p.N)for(const[v,col]of n.cer)if(col)for(const q of[-1,1]){const u=n.c+q*(n.hw-.1),[x,z]=n.eje==='x'?[v,u]:[u,v];R.push([x-.1,z-.1,x+.1,z+.1])}
 const malla=r=>{const g=new Uint8Array(nx*nz);for(const[a,b,c,d]of R){const i0=Math.max(0,Math.ceil((a-r-X0)/C)),i1=Math.min(nx-1,Math.floor((c+r-X0)/C)),j0=Math.max(0,Math.ceil((b-r-Z0)/C)),j1=Math.min(nz-1,Math.floor((d+r-Z0)/C));for(let j=j0;j<=j1;j++)g.fill(1,j*nx+i0,j*nx+i1+1)}return g};
 const chica=malla(.17),lib=(x,z)=>{const i=Math.round((x-X0)/C),j=Math.round((z-Z0)/C);return i<0||j<0||i>=nx||j>=nz||!chica[j*nx+i]};
 return{libre:lib,malla,X0,Z0,nx,nz}}
function busca(m,g,h,a,b){ // A* con preferencia por el centro de los pasos
 const{nx,nz,X0,Z0}=m,cel=(x,z)=>{let i=Math.round((x-X0)/C),j=Math.round((z-Z0)/C),be=-1,bd=1e9;for(let q=0;q<26&&be<0;q++)for(let J=j-q;J<=j+q;J++)for(let I=i-q;I<=i+q;I++)if(I>=0&&J>=0&&I<nx&&J<nz&&!g[J*nx+I]){const d=(I-i)**2+(J-j)**2;if(d<bd){bd=d;be=J*nx+I}}return be};
 const s=cel(...a),t=cel(...b);if(s<0||t<0)return null;const G=new Float32Array(nx*nz).fill(1e9),de=new Int32Array(nx*nz).fill(-1),ti=t%nx,tj=(t-ti)/nx,H=[],f=n=>{const i=n%nx,j=(n-i)/nx;return Math.hypot(i-ti,j-tj)};
 const mete=(k,n)=>{let i=H.length;H.push([k,n]);while(i){const q=(i-1)>>1;if(H[q][0]<=H[i][0])break;[H[q],H[i]]=[H[i],H[q]];i=q}},saca=()=>{const r=H[0],u=H.pop();if(H.length){H[0]=u;let i=0;for(;;){let q=2*i+1;if(q>=H.length)break;if(q+1<H.length&&H[q+1][0]<H[q][0])q++;if(H[i][0]<=H[q][0])break;[H[q],H[i]]=[H[i],H[q]];i=q}}return r};
 G[s]=0;mete(f(s),s);while(H.length){const[k,n]=saca();if(n===t)break;if(k>G[n]+f(n)+.001)continue;const i=n%nx,j=(n-i)/nx;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){if(!x&&!y)continue;const I=i+x,J=j+y;if(I<0||J<0||I>=nx||J>=nz)continue;const q=J*nx+I;if(g[q]||g[j*nx+I]||g[J*nx+i])continue;const d=G[n]+Math.hypot(x,y)*(h[q]?2.6:1);if(d<G[q]-1e-6){G[q]=d;de[q]=n;mete(d+f(q),q)}}}
 if(de[t]<0&&s!==t)return null;const r=[];for(let n=t;n>=0;n=de[n]){const i=n%nx;r.push([X0+i*C,Z0+((n-i)/nx)*C]);if(n===s)break}return r.reverse()}
export function camino(p){const m=mundo(p),g=m.malla(.25),h=m.malla(.52),P=p.T;let act=p.ini,pts=[act],par=[],mal=[];
 for(const q of P){const r=busca(m,g,h,act,[q.x,q.z]);if(!r){mal.push(q.t);continue}
  let u=r;const lib=(x,z)=>!g[Math.round((z-m.Z0)/C)*m.nx+Math.round((x-m.X0)/C)];for(let k=0;k<26;k++){const v=u.map(e=>e.slice());for(let i=1;i<u.length-1;i++){const x=(u[i-1][0]+u[i][0]+u[i+1][0])/3,z=(u[i-1][1]+u[i][1]+u[i+1][1])/3;if(lib(x,z)){v[i][0]=x;v[i][1]=z}}u=v}
  // puntos cada 10 cm
  let[x,z]=pts[pts.length-1];for(const[X,Z]of u){let d=Math.hypot(X-x,Z-z);while(d>=.1){x+=(X-x)*.1/d;z+=(Z-z)*.1/d;pts.push([x,z]);d=Math.hypot(X-x,Z-z)}}
  act=[x,z];par.push({...q,s:(pts.length-1)*.1,corr:Math.hypot(x-q.x,z-q.z)})}
 return{pts,par,mal}}
