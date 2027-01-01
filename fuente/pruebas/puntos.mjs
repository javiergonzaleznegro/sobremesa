/* Cuánto tiene que cobrar un infiltrado que se libra para que los dos bandos ganen parecido en una partida de varios juegos.
   Mesa supuesta, no real: cada juego deja un indicio (más fuerte en unos que en otros), la pizarra se recuerda y se vota con lo que se sabe.
   Uso: node puntos.mjs [partidas] */
const IT=+process.argv[2]||1500;
const gauss=()=>{let u=0;while(!u)u=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*Math.random())};
const kOf=n=>n<6?1:n<9?2:3,people=n=>[...Array(n).keys()],shuf=v=>{for(let i=v.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v};
const votes=(n,a)=>{const v=Array(n).fill(0);a.forEach(s=>s.forEach(j=>v[j]++));return v};
const most=(v,mx,min)=>{const o=people(v.length).sort((a,b)=>v[b]-v[a]||a-b),c=v[o[mx]]??0;return o.slice(0,mx).filter(i=>v[i]>=min&&v[i]>c)};
const subs=(n,k)=>{const r=[],go=(s,i)=>{if(s.length==k)return r.push(s);for(let j=i;j<n;j++)go([...s,j],j+1)};go([],0);return r};
const D={s:.9,c:.8,l:.6,q:.6,f:.5};
function partida(n,juegos,P,ruido){
 const k=kOf(n),bad=new Set(shuf(people(n)).slice(0,k)),S=subs(n,k),pts=Array(n).fill(0),sig=[],hist=[],per=[];let fin=0;
 const logp=(i)=>{/* lo que cree el jugador i de cada trío posible */let L=S.map(s=>{if(s.includes(i))return-1e9;let l=0;for(const g of sig)for(const j of s)l+=g.d*(g.x[j]+g.z[i][j])/(1+ruido*ruido)-g.d*g.d/2/(1+ruido*ruido);for(const h of hist)if(s.filter(j=>h.arr.includes(j)).length!=h.c)l-=1e9;return l});const m=Math.max(...L);const p=Array(n).fill(0);L.forEach((l,q)=>{const w=Math.exp(l-m);S[q].forEach(j=>p[j]+=w)});return p};
 for(const g of juegos){
  const d=D[g];sig.push({d,x:people(n).map(j=>gauss()+(bad.has(j)?d:0)),z:people(n).map(()=>people(n).map(()=>ruido*gauss()))});
  let mx=k;if(g=='c'){mx=Math.min(k,[0,1,2].filter(()=>Math.random()<.62).length)}
  const pub=people(n).map(j=>sig.reduce((a,s)=>a+s.d*s.x[j],0));
  const v=votes(n,people(n).map(i=>{if(!mx)return[];if(bad.has(i))return people(n).filter(j=>!bad.has(j)).sort((a,b)=>pub[b]-pub[a]).slice(0,mx);const p=logp(i);return people(n).filter(j=>j!=i).sort((a,b)=>p[b]-p[a]||Math.random()-.5).slice(0,mx)}));
  const arr=mx?most(v,mx,2):[],A=arr.filter(j=>bad.has(j)).length,w=people(n).map(i=>{const inn=arr.includes(i);
   if(g=='q'){const h=bad.has(i)?4+(Math.random()<.6)-(Math.random()<.3):[0,1,2,3,4,5].filter(q=>Math.random()<(q?q<4?.58:.45:.9)).length;return inn?0:h+(bad.has(i)?P.q:A)}
   if(inn)return 0;if(!bad.has(i))return 1+A;
   return g=='s'?P.s:g=='c'?P.c:g=='f'?(Math.random()<.85?P.f:0):P.l*[0,1,2].filter(()=>Math.random()<.42).length});
  w.forEach((x,i)=>pts[i]+=x);hist.push({arr,c:A});per.push({b:people(n).filter(i=>bad.has(i)).reduce((a,i)=>a+w[i],0)/k,h:people(n).filter(i=>!bad.has(i)).reduce((a,i)=>a+w[i],0)/(n-k),A,lib:k-A});
  if(A==k){fin=1;break}
 }
 if(!fin){const v=votes(n,people(n).map(i=>bad.has(i)?shuf(people(n).filter(j=>!bad.has(j))).slice(0,k):(p=>people(n).filter(j=>j!=i).sort((a,b)=>p[b]-p[a]).slice(0,k))(logp(i)))),o=most(v,k,1);people(n).forEach(i=>{if(bad.has(i))pts[i]+=o.includes(i)?0:P.b;else{const p=logp(i);pts[i]+=people(n).filter(j=>j!=i).sort((a,b)=>p[b]-p[a]).slice(0,k).filter(j=>bad.has(j)).length*(P.a||1)}})}
 const mxp=Math.max(...pts),win=people(n).filter(i=>pts[i]==mxp);
 return{per,fin,b:[...bad].reduce((a,i)=>a+pts[i],0)/k,h:people(n).filter(i=>!bad.has(i)).reduce((a,i)=>a+pts[i],0)/(n-k),w:win.filter(i=>bad.has(i)).length/win.length};
}
for(const[n,ruido]of[[11,1],[11,2.2],[8,1],[6,1]])for(const[nom,P]of[['4 4 3 1 4, final 1/3',{s:4,c:4,l:3,q:1,f:4,b:3,a:1}],['3 3 2 1 3, final 2/3',{s:3,c:3,l:2,q:1,f:3,b:3,a:2}],['3 3 2 0 3, final 2/2',{s:3,c:3,l:2,q:0,f:3,b:2,a:2}],['3 3 2 1 3, final 3/3',{s:3,c:3,l:2,q:1,f:3,b:3,a:3}]]){
 const T={b:0,h:0,w:0,fin:0},G={};for(let t=0;t<IT;t++){const J=shuf(['s','c','l','q','f']).slice(0,4),r=partida(n,J,P,ruido);T.b+=r.b;T.h+=r.h;T.w+=r.w;T.fin+=r.fin;r.per.forEach((p,j)=>{const g=G[j]||(G[j]={b:0,h:0,A:0,n:0});g.b+=p.b;g.h+=p.h;g.A+=p.A;g.n++})}
 console.log(`${n} jugadores, mesa ${ruido>1.5?'despistada':'atenta'}, ${nom}: infiltrado ${(T.b/IT).toFixed(1)} · de la casa ${(T.h/IT).toFixed(1)} · gana un infiltrado ${(100*T.w/IT).toFixed(0)}% (a suertes sería ${(100*kOf(n)/n).toFixed(0)}%) · pillados todos antes del final ${(100*T.fin/IT).toFixed(0)}% · por juego ${Object.values(G).map(g=>`${(g.b/g.n).toFixed(1)}/${(g.h/g.n).toFixed(1)}`).join(' ')}`);
}
