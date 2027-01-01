/* ================= La partida =================
   Una sola partida para toda la tarde: mismos personajes, mismos bandos y puntos que se suman, saltando de un juego a otro.
   La tablet (mesa) lleva la partida en S.M y publica lo que tienen que pintar los móviles. El bando no viaja nunca: cada aparato lo calcula. */
const VERSION='2.1';
const app=document.getElementById('app'),menu=document.getElementById('menu');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const cap=s=>s[0].toUpperCase()+s.slice(1),low=s=>s[0].toLowerCase()+s.slice(1);
const join=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(/^h?i(?![aeo])/i.test(String(a.at(-1)).replace(/^<[^>]+>/,''))?' e ':' y ')+a.at(-1);
const num=k=>['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce'][k]??String(k);
const pl=(k,a,b)=>`${k} ${k==1?a:b}`;
const people=n=>[...Array(n).keys()];
const seed=()=>1+Math.floor(Math.random()*2147483000),any=a=>a[Math.floor(Math.random()*a.length)];
/* azar con semilla: la misma semilla da lo mismo en todos los aparatos */
const rng=x=>{let a=Math.imul(x^0x5bd1e995,2654435761)>>>0;const R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ri=m=>Math.floor(R()*m),shuf=v=>{for(let i=v.length-1;i>0;i--){const j=ri(i+1);[v[i],v[j]]=[v[j],v[i]]}return v};for(let i=0;i<5;i++)R();return{R,ri,shuf}};
const kOf=n=>n<6?1:n<9?2:3;
const rolesOf=(x,n)=>{const r=Array(n).fill(0);rng(x).shuf(people(n)).slice(0,kOf(n)).forEach(i=>r[i]=1);return r};
/* saca n cosas que no hayan salido todavía; cuando se acaban, vuelve a empezar */
const take=(used,pool,n)=>{const out=[];let free=pool.filter(i=>!used.includes(i));while(out.length<n){if(!free.length){for(const i of pool)if(!out.includes(i)){const j=used.indexOf(i);if(j>=0)used.splice(j,1)}free=pool.filter(i=>!out.includes(i));if(!free.length)break}const i=any(free);free=free.filter(y=>y!=i);out.push(i);used.push(i)}return out};

/* ---------- Estado ---------- */
const KEY='sobremesa-v2',FRESH=()=>({scr:'home',M:null,me:null,dev:'',used:{q:[],l:[],d:[],s:[],c:[[],[],[]]}});
let S=FRESH(),L={},hide=0,gp=0,gid='p';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const dev=()=>S.dev||(S.dev=Math.random().toString(36).slice(2,8));

/* ---------- Nombres y piezas ---------- */
/* C es la partida tal como la ve quien pinta: en la mesa, S.M; en un móvil, lo que ha publicado la mesa */
const N=C=>C.p.length,all=C=>people(N(C)),role=C=>C.role||(C.role=rolesOf(C.x,N(C))),bads=C=>all(C).filter(i=>role(C)[i]),goods=C=>all(C).filter(i=>!role(C)[i]);
const own=(C,i)=>C.nm?.[C.p[i]]||'';
const nm=(C,i)=>own(C,i)?esc(own(C,i)):CH[C.p[i]][0],nN=(C,i)=>own(C,i)?nm(C,i):low(CH[C.p[i]][0]),aN=(C,i)=>own(C,i)?'a '+nm(C,i):CH[C.p[i]][0].startsWith('El ')?'al '+CH[C.p[i]][0].slice(3):'a '+low(CH[C.p[i]][0]);
const svgT=(ci,c='')=>`<svg class="tile ${c}" viewBox="0 0 24 24" style="background:${COL[ci]}" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${CH[ci][2]}</g></svg>`;
const tile=(C,i,c='')=>svgT(C.p[i],c);
const two=(C,i)=>`<span><b>${nm(C,i)}</b>${own(C,i)?CH[C.p[i]][0]:''}</span>`;
const btn=(a,t,c='')=>`<button class="go ${c}" data-a="${a}">${t}</button>`;
const lnk=(a,t)=>`<button class="lnk" data-a="${a}">${t}</button>`;
const top=(t,a='tmenu',b='Menú')=>`<div class="top"><b>${t}</b>${a?`<button class="lnk" data-a="${a}">${b}</button>`:''}</div>`;
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const clock=(s,txt,a='clock',c='')=>`<button class="clock ${c}" data-a="${a}:${s}"><time>${mmss(s)}</time><span>${txt}</span></button>`;
const mk=(v,c='')=>v?`<i class="mk ${c}">${v}</i>`:'';
const sus=(C,o={})=>`<div class="sus m">${(o.only||all(C)).map(i=>{const c=o.cls?.(i)||'',on=o.on?.includes(i);return`<${o.act?'button':'div'} ${o.act?`data-a="${o.act}:${i}" aria-pressed="${!!on}"`:''} class="${c}${on&&!o.act?' on':''}"${o.off?.(i)?' disabled':''}>${tile(C,i)}${two(C,i)}${o.badge?.(i)||''}</${o.act?'button':'div'}>`}).join('')}</div>`;
const chips=(C,a,c='')=>`<div class="chips">${a.map(i=>`<span class="pj ${c}">${tile(C,i)}${nm(C,i)}</span>`).join('')}</div>`;
const note=(b,t,c='')=>`<div class="note ${c}"><b>${b}</b>${t}</div>`;
const steps=a=>`<ol class="pasos">${a.map(x=>`<li><b>${x[0]}</b>${x[1]}</li>`).join('')}</ol>`;
const qrsvg=t=>{try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:3,scalable:true}).replace('<svg ','<svg role="img" aria-label="Código QR para entrar con el móvil" ')}catch{return''}};
const link=code=>location.origin+location.pathname.replace(/index\.html$/,'')+'#'+code;

/* ---------- La mesa: preguntar a los móviles y recoger respuestas ---------- */
const MT=()=>S.M;
const view=M=>JSON.stringify({x:M.x,p:M.p,nm:M.nm,s:M.s,g:!M.g?null:M.s=='start'?{id:M.g.id}:G[M.g.id].pub(M.g),a:M.a&&!M.a.off?{k:M.a.k,n:M.a.need}:null,pts:M.pts,last:M.last,h:M.hist.length,mx:M.mx,arr:M.arr,fin:M.fin});
let lastV='';
const pub=()=>{const M=MT();if(!M)return;const v=view(M);if(v!==lastV){lastV=v;nput('v',v)}};
/* need: de quién se espera respuesta. nc: la pregunta no se cierra sola (En fila la cierra el anillo) */
const ask=(need,nc)=>{const M=MT();M.ak=(M.ak||0)%999+1;M.a={k:'a'+M.ak,need,nc:!!nc};M.ans={}};
let closing=0;
const miss=M=>M.a?M.a.need.filter(i=>M.ans[i]==null):[];
function answer(i,v){const M=MT();if(!M.a||!M.a.need.includes(i)||M.ans[i]===v)return false;const first=M.ans[i]==null;if(!first&&M.a.nc)return false;M.ans[i]=v;if(M.s=='play')G[M.g.id].ev?.(M,i,v);return true}
function collect(){
 const M=MT();if(!M?.a)return false;const r=Net.room?.r?.[M.a.k];let ch=false;
 if(r)for(const[i,v]of Object.entries(r))if(v!=null&&M.a&&answer(+i,v))ch=true;
 return ch;
}
function check(){
 const M=MT();clearTimeout(closing);
 if(M?.a&&!M.a.nc&&!M.a.off&&!miss(M).length){const k=M.a.k;closing=setTimeout(()=>{if(MT()?.a?.k==k){close();up()}},650)}
}
function close(){
 const M=MT(),ans=M.ans||{};if(!M.a)return;M.a=null;
 if(M.s=='role')M.s='menu';else if(M.s=='trib')tribEnd(M,ans);else if(M.s=='fin')betEnd(M,ans);else if(M.s=='play')G[M.g.id].done(M,ans);
}
/* algo ha cambiado en la mesa: guardar, publicar y pintar */
const up=()=>{check();save();pub();draw(true)};
const upTop=()=>{check();save();pub();draw()};
function onRoomT(){
 const M=MT();if(!M)return;let ch=false;
 const j=Net.room?.j||{};
 for(const ci of people(12)){const e=j[ci],w=e?String(e).split('|').slice(1).join('|').trim().slice(0,14):'';if(e){if(M.s=='lobby'&&!M.in.includes(ci)){M.in.push(ci);M.np=M.np.filter(x=>x!=ci);ch=true}if((M.nm[ci]||'')!=w){if(w)M.nm[ci]=w;else delete M.nm[ci];ch=true}if(M.np.includes(ci)){M.np=M.np.filter(x=>x!=ci);ch=true}}
  else if(M.s=='lobby'&&M.in.includes(ci)&&!M.np.includes(ci)){M.in=M.in.filter(x=>x!=ci);delete M.nm[ci];ch=true}}
 if(collect())ch=true;
 if(ch)up();
}
const noPh=(C,i)=>C.np?.includes(C.p[i]);
/* cuántos han contestado, quién falta y cómo contesta quien no tiene móvil */
const prog=(M,verbo)=>{if(!M.a)return'';const m=miss(M),d=M.a.need.length-m.length,sin=m.filter(i=>noPh(M,i));
 return`<div class="prog"><p><b>${d} de ${M.a.need.length}</b> ${verbo}</p><div class="tiles">${M.a.need.map(i=>`<span class="${M.ans[i]!=null?'on':''}" title="${nm(M,i)}">${tile(M,i)}</span>`).join('')}</div>${sin.map(i=>`<button class="go alt sm" data-a="emb:${i}">Sin móvil: ${nm(M,i)} contesta aquí</button>`).join('')}${d&&!M.a.nc&&m.length?lnk('force',m.length<4?`Seguir sin esperar ${join(m.map(i=>aN(M,i)))}`:'Seguir sin esperar a los que faltan'):''}</div>`};

/* ---------- El tribunal: igual para todos los juegos ---------- */
function trib(M){const mx=G[M.g.id].max?G[M.g.id].max(M):kOf(N(M));if(!mx)return cut(M,[]);M.s='trib';M.mx=mx;ask(all(M))}
const votes=(n,ans)=>{const v=Array(n).fill(0);Object.values(ans).forEach(s=>String(s).split('.').filter(x=>/^\d+$/.test(x)).forEach(j=>{if(j<n)v[j]++}));return v};
/* los más votados, hasta mx. Con un empate en el corte, esos se libran: en la duda, fuera */
const most=(v,mx,min)=>{const o=people(v.length).sort((a,b)=>v[b]-v[a]||a-b),cutv=v[o[mx]]??0;return o.slice(0,mx).filter(i=>v[i]>=min&&v[i]>cutv)};
function tribEnd(M,ans){const v=votes(N(M),ans);cut(M,most(v,M.mx,N(M)<6?1:2),v)}
/* fin de un juego: se cuentan los encerrados, pero no se dice quiénes eran. Los puntos se guardan en secreto */
function cut(M,arr,v){
 const g=G[M.g.id],r=role(M),A=arr.filter(i=>r[i]).length;M.last=g.pts(M,arr,A);M.pts=M.pts.map((x,i)=>x+M.last[i]);
 if(g.claims)for(const c of g.claims(M,arr))M.clm.push(c);
 M.hist.push({g:M.g.id,arr,c:A,mx:M.mx||kOf(N(M))});M.arr=arr;M.vt=v||null;M.s='cut';M.a=null;M.t=Date.now();
}
/* reparto normal: quien se queda dentro, nada; los de la casa, 1 y 1 más por infiltrado encerrado; los infiltrados, lo que diga el juego */
const share=(M,arr,A,bad)=>all(M).map(i=>arr.includes(i)?0:role(M)[i]?bad(i):1+A);
const chap=M=>M.hist.slice(M.h0||0);
const board=M=>chap(M).length?`<div class="piz"><h3>La pizarra</h3>${chap(M).map((h,j)=>`<p><b>${j+1}. ${G[h.g].name}</b>${h.arr.length?`Encerrados: ${join(h.arr.map(i=>nN(M,i)))}. ${h.c?(h.c==1?'Uno era infiltrado':cap(num(h.c))+' eran infiltrados'):'Ninguno era infiltrado'}.`:'No encerrasteis a nadie.'}</p>`).join('')}</div>`:'';
/* La última apuesta: los de la casa, BA puntos por cada infiltrado que adivinen; el infiltrado que no esté entre los más señalados, BI */
const BA=2,BI=3;
const goFin=(M,re,bet)=>{M.re=re;M.s='fin';M.g=null;M.a=null;M.mx=kOf(N(M));M.bet=null;if(bet&&chap(M).length){M.fin=0;ask(all(M))}else M.fin=1};
function betEnd(M,ans){
 const r=role(M),v=votes(N(M),ans),out=most(v,kOf(N(M)),1),g=i=>String(ans[i]??'').split('.').filter(x=>/^\d+$/.test(x)&&r[+x]).length;
 M.bet={v,out,w:all(M).map(i=>r[i]?(out.includes(i)?0:BI):BA*g(i))};M.pts=M.pts.map((x,i)=>x+M.bet.w[i]);M.fin=1;
}
const goGame=(M,id)=>{M.g={id};M.a=null;M.s='start';M.arr=null;M.last=null;M.vt=null};

/* ---------- Pantallas de la mesa ---------- */
const T={
 lobby:M=>{const inn=M.in;return`${top('Entrad con el móvil','quit','Salir')}<div class="qr">${qrsvg(link(M.code))}<div><p class="big">Apuntad con la cámara. Si no, abrid <b>${esc(link('').replace(/^https?:\/\//,'').replace(/[/#]+$/,''))}</b> y poned:</p><p class="code">${M.code}</p></div></div><h3>${inn.length?`Ya estáis ${inn.length}`:'Cada uno elige su personaje en su móvil'}</h3><div class="cast lob">${people(12).map(ci=>{const on=inn.includes(ci);return`<button data-a="seat:${ci}" aria-pressed="${on}">${svgT(ci)}<span><b>${on&&M.nm[ci]?esc(M.nm[ci]):CH[ci][0]}</b>${on?M.np.includes(ci)?'Sin móvil':M.nm[ci]?CH[ci][0]:'Dentro':'Libre'}</span></button>`}).join('')}</div><p class="sub">¿Alguien sin móvil? Tocad aquí su personaje: contestará en esta pantalla.</p><button class="go r" data-a="deal"${inn.length<3?' disabled':''}>${inn.length<3?'Hacen falta tres, por lo menos':`Estamos todos: somos ${inn.length}`}</button>`},
 role:M=>`${top('El reparto')}<h1>Mirad vuestro bando</h1><p class="big">Os ha salido en el móvil. Es para toda la partida, así que no se lo digáis a nadie.</p><div class="vs"><div class="note"><b class="num">${N(M)-kOf(N(M))}</b><strong>De la casa</strong>No sabéis en quién confiar.</div><div class="note dark"><b class="num">${kOf(N(M))}</b><strong>${kOf(N(M))>1?'Infiltrados':'Infiltrado'}</strong>${kOf(N(M))>1?'Se conocen entre ellos.':'Va por libre.'}</div></div>${prog(M,'lo han visto')}`,
 menu:M=>`${top(M.hist.length?'¿Y ahora?':'¿Por dónde empezamos?')}<h2>Elegid ${M.hist.length?'el siguiente':'un'} juego</h2><div class="juegos">${GIDS.map(id=>{const g=G[id],ya=M.hist.filter(h=>h.g==id).length;return`<button data-a="pick:${id}">${g.post()}<span><b>${g.name}</b>${g.corto}<small>${g.dur}${ya?` · jugado${ya>1?` ${ya} veces`:''}`:''}</small></span></button>`}).join('')}</div>${board(M)}${M.hist.length?`<p class="big">Los puntos se van sumando en secreto: cada uno ve los suyos en el móvil.</p>${btn('fin','Final de la partida: se descubre todo','r')}${chap(M).length?btn('nuevos','Bandos nuevos, con los mismos puntos','alt'):''}`:''}`,
 start:M=>{const g=G[M.g.id];return`${top(g.name)}<div class="ini"><div class="poster">${g.post()}</div><div><h1>${g.name}</h1><p class="big">${g.tag}</p></div></div>${steps(g.pasos)}<div class="note dark"><b>Los infiltrados</b>${g.pubInf}</div>${g.modos?`<div class="dos">${g.modos.map((m,j)=>btn('begin:'+j,m,'r')).join('')}</div>`:btn('begin','¡A jugar!','r')}${btn('guia:'+M.g.id,'Explicádmelo paso a paso','alt')}${lnk('tomenu','Elegir otro')}`},
 play:M=>G[M.g.id].table(M),
 trib:M=>{const g=G[M.g.id],L=g.badge;return`${top('El tribunal')}<h1>¿A quién encerráis?</h1><p class="big">${g.antes||''} Debatid lo que haga falta y votad en el móvil: hasta ${num(M.mx).replace('uno','una')} ${M.mx==1?'persona':'personas'}. Se encierra a los más votados.</p>${prog(M,'han votado')}${L?`${sus(M,{badge:i=>L(M,i)})}<p class="sub">${g.badgeT}</p>`:''}${g.recap?.(M)||''}`},
 cut:M=>{const h=M.hist.at(-1),n=h.arr.length,k=kOf(N(M)),full=h.c==k;return`${top(G[h.g].name+': el resultado')}${n?`<p class="big">Se ${n>1?'quedan':'queda'} dentro…</p>${chips(M,h.arr,'xl pop')}<p class="who verdict ${h.c?'':'bad'}">${h.c?(h.c==n&&n>1?`¡${n==2?'Los dos':'Los '+num(n)} eran infiltrados!`:h.c==1?(n==1?'¡Era infiltrado!':'Uno era infiltrado'):`${cap(num(h.c))} eran infiltrados`):n==1?'No era infiltrado':'Ninguno era infiltrado'}</p>${n>1&&h.c&&h.c<n?`<p class="big late">No os digo ${h.c>1?'quiénes':'quién'}: queda apuntado en la pizarra, y os servirá en los siguientes juegos.</p>`:''}`:`<p class="who">Nadie se queda dentro</p><p class="big">${h.g=='c'&&!M.vt?'No habéis abierto ningún candado: sin esposas no hay detenidos.':'No hubo votos suficientes o hubo empate. En la duda, fuera.'}</p>`}${M.vt?`<h3>Los votos</h3>${bars(M,M.vt,h.arr)||'<p>Nadie ha señalado a nadie.</p>'}`:''}${note('Los puntos ya están apuntados','Cada uno ve los suyos en el móvil. Quien se ha quedado dentro no suma en este juego. Y ahora, todos otra vez a la mesa.')}${full?`<p class="big">${k>1?'Habéis pillado a todos':'Lo habéis pillado'}, así que ya no hay secreto. Se reparten bandos nuevos y los puntos siguen.</p>${btn('repart','Repartir bandos nuevos','r')}${btn('fin','Final de la partida: ver los puntos','alt')}`:`${btn('tomenu','Elegir el siguiente juego','r')}${btn('fin','Final de la partida: se descubre todo','alt')}`}`},
 fin:M=>{const b=bads(M),f=M.fin,cl=M.clm,k=b.length,hd=top(M.re?'Bandos nuevos':'Final de la partida');
  if(f==0)return`${hd}<h1>¿Quiénes ${k>1?'eran':'era'}?</h1><p class="big">Última apuesta, en el móvil: señalad ${k>1?`a los ${num(k)} que creáis`:'a quien creáis'}. Cada acierto, ${num(BA)} puntos. Y el infiltrado que no esté entre los más señalados se lleva ${num(BI)}.</p>${board(M)}${prog(M,'han apostado')}${lnk('tomenu','Todavía no: otro juego')}`;
  if(f==1)return`${hd}<p class="big">${k>1?'Los infiltrados eran':'El infiltrado era'}…</p>${chips(M,b,'xl verdict')}<div class="late">${M.bet?`<h3>A quién señalabais</h3>${bars(M,M.bet.v,b)||'<p>A nadie.</p>'}`:''}${cl.length?`<h3>El informe</h3><p>Estas misiones de Tirar de la lengua dicen que están cumplidas. Que cuenten cómo. Si la mesa no se lo cree, tocadla y se quita.</p>${cl.map((c,j)=>`<button class="clm" data-a="clm:${j}" aria-pressed="${!c.no}">${tile(M,c.i)}<span><b>${nm(M,c.i)}</b>${c.t}</span><em>${c.no?'Quitada':'+'+c.v}</em></button>`).join('')}`:''}${M.re?btn('redeal','Repartir bandos nuevos','r'):btn('finn','Ver los puntos','r')}</div>`;
  const o=all(M).sort((a,b)=>M.pts[b]-M.pts[a]||a-b),w=o.filter(i=>M.pts[i]==M.pts[o[0]]),rl=!M.h0;
  return`${hd}<div class="ini"><div class="poster">${POSTER(rl?(w.some(i=>role(M)[i])?'inf':'ok'):'')}</div><div><p class="big">${w.length>1?'Ganan':'Gana'}…</p><p class="who pop">${join(w.map(i=>nm(M,i)))}</p></div></div><ol class="rank fin">${o.map(i=>`<li class="${rl&&role(M)[i]?'inf':''}"><b>${M.pts[i]}</b><span>${nm(M,i)}<small>${rl?(role(M)[i]?'Infiltrado':'De la casa'):own(M,i)?CH[M.p[i]][0]:''}</small></span></li>`).join('')}</ol>${btn('rematch','Otra partida, los mismos','r')}${btn('quit','Terminar','alt')}`}
};

/* ---------- Pantallas de cada móvil ---------- */
/* P es lo que sabe ese móvil: la partida (C), quién es (i), de qué bando (inf) y su estado de pantalla (L) */
const isInf=P=>!!role(P.C)[P.i],mates=P=>bads(P.C).filter(i=>i!=P.i);
const need=P=>!!P.C.a&&P.C.a.n.includes(P.i);
const tapa=(t,b,sub='Que no lo vea nadie.')=>`<div class="tapa"><p class="big">${t}</p><p>${sub}</p>${btn('p:open',b)}</div>`;
const mira=(t='Mira la tablet',s='')=>`<div class="mira"><p class="who">${t}</p>${s?`<p class="big">${s}</p>`:''}</div>`;
const card=P=>{const m=mates(P),k=bads(P.C).length;return isInf(P)?`<h2>Eres infiltrado</h2><p class="big">Toda la partida. Que no se note.</p>${m.length?note(m.length>1?'Tus compinches':'Tu compinche',join(m.map(i=>nm(P.C,i)))):note('Vas por libre','Eres el único infiltrado de la mesa.')}${note('Qué ganas','En cada juego tienes ventaja o un encargo. Si no te encierran, te llevas más puntos que nadie.')}`
 :`<h2>Eres de la casa</h2><p class="big">Toda la partida. Dilo, que no te van a creer.</p>${note('Entre vosotros',k>1?`Hay ${num(k)} infiltrados y se conocen entre ellos.`:'Hay un infiltrado.')}${note('Qué ganas','Un punto en cada juego en que no te encierren, y uno más por cada infiltrado que esté dentro.')}`};
const pts1=P=>`<div class="mis"><b>${P.C.pts[P.i]}</b><span>Tus puntos. Solo los ves tú.</span></div>`;
/* papeleta: marcar a varios y enviar; se puede cambiar mientras no hayan votado todos */
const ballot=(P,t,s,v,d)=>{const sel=P.L.sel||(P.L.sel=P.sent&&P.sent!='-'?String(P.sent).split('.').map(Number):[]);
 if(P.sent!=null&&!P.L.edit)return`${mira(d,P.sent=='-'?'A nadie.':cap(join(String(P.sent).split('.').map(i=>nm(P.C,+i))))+'.')}${btn('p:edit','Cambiarlo','alt')}`;
 return`<h2>${t}</h2><p class="big">${s}</p>${sus(P.C,{only:others(P),act:'p:tog',on:sel})}<div class="pie">${sel.length?btn('p:vote',`${v} ${join(sel.map(i=>v=='Votar'?aN(P.C,i):nN(P.C,i)))}`):btn('p:send:-','A nadie','alt')}</div>`};
const PH={
 lobby:P=>`${mira('Estás dentro','Cuando estéis todos, lo decís en la tablet y te saldrá tu bando.')}${btn('p:cambia','Cambiar de nombre o de personaje','alt')}`,
 role:P=>P.sent!=null?mira('Guárdalo bien','En cuanto lo hayan visto todos, elegís juego en la tablet.'):P.L.open?`${card(P)}${btn('p:send:1','Ya lo he visto')}`:tapa('Aquí está tu bando para toda la partida.','Ver mi bando'),
 menu:P=>`${mira('Elegid juego','En la tablet.')}${P.C.h?pts1(P):''}`,
 start:P=>{const g=G[P.C.g.id];return`<p class="big">Ahora toca</p><h2>${g.name}</h2>${steps(g.pasos)}${P.L.open?note(isInf(P)?'Tu encargo':'Lo tuyo',isInf(P)?g.inf:g.bue):btn('p:open','Ver qué me toca a mí','alt')}`},
 play:P=>G[P.C.g.id].phone(P),
 trib:P=>need(P)?ballot(P,'¿A quién encierras?',`Hasta ${num(P.C.mx).replace('uno','una persona')}.`,'Votar','Votado'):mira('El tribunal','Mira la tablet.'),
 cut:P=>{const inn=P.C.arr?.includes(P.i),v=P.C.last?.[P.i]||0;return`${mira(inn?'Te han encerrado':'Estás libre',inn?'En este juego no sumas.':`Sumas ${pl(v,'punto','puntos')}.`)}${pts1(P)}`},
 fin:P=>{const f=P.C.fin;if(f==0)return need(P)?ballot(P,'¿Quiénes eran?',`Señala ${P.C.mx>1?`hasta ${num(P.C.mx)}`:'a uno'}. ${isInf(P)?'Disimula: tú ya lo sabes.':`Cada acierto, ${num(BA)} puntos.`}`,'Apostar por','Apostado'):mira('El final','Mira la tablet.');
  if(f==1)return mira('Se descubre todo','Mira la tablet.');const pt=P.C.pts,v=pt[P.i],pos=1+pt.filter(x=>x>v).length;return mira(pos==1?'¡Has ganado!':`Quedas ${pos}.º`,`Con ${pl(v,'punto','puntos')}.`)}
};
/* lo que pinta un móvil. Sirve también en la tablet, para quien juega sin móvil */
const phoneHtml=P=>`<div class="yo">${tile(P.C,P.i)}<b>${nm(P.C,P.i)}</b>${['role','lobby'].includes(P.C.s)?'':lnk('p:bando',P.L.bando?'Ocultar':'Mi bando')}</div>${P.L.bando?card(P):PH[P.C.s](P)}`;
const stage=C=>[C.x,C.s,C.g?.id,C.g?.r,C.g?.st,C.a?.k,C.h].join('|');
/* quién soy yo ahora mismo: un móvil o alguien sin móvil en la tablet */
function me(){
 if(S.scr=='emb'){const M=MT(),C={...JSON.parse(view(M)),role:role(M)};const k=stage(C);if(L.k!=k)L={k};return{C,i:S.emb,L,emb:1,sent:M.ans?.[S.emb],send:v=>{answer(S.emb,v);S.scr='mesa';L={};upTop()}}}
 const r=Net.room;if(!r||!r.v||!S.me)return null;let C;try{C=JSON.parse(r.v)}catch{return null}
 const k=stage(C);if(L.k!=k){const b=L.k&&C.a;L={k};if(b&&C.a.n.includes(C.p.indexOf(S.me.ci)))try{navigator.vibrate?.(70)}catch{}}
 const i=C.s=='lobby'?0:C.p.indexOf(S.me.ci);if(C.s=='lobby')C.p=[S.me.ci];if(S.me.name&&C.s=='lobby')C.nm={[S.me.ci]:S.me.name};
 return{C,i,L,sent:L.sent??(C.a?r.r?.[C.a.k]?.[i]:null)??null,send:v=>{L.sent=v;L.edit=0;nput('r/'+C.a.k+'/'+i,v);draw(true)}};
}

/* ---------- Pantallas ---------- */
const V={
 home:()=>{const M=S.M,me=S.me;return`<div class="brand">${ICON(72)}<div><h1>${APP}</h1><p>Juegos de mesa con infiltrados</p></div></div>${M?btn('go:mesa','Seguir la partida','r'):''}${me&&!M?btn('go:tel','Volver a la partida','r'):''}${btn('new',M?'Empezar otra partida':'Empezar una partida',M?'alt':'r')}${btn('go:join','Entrar con un código',M||me?'alt':'')}<div class="note"><b>Cómo va</b>Una pantalla en el centro y cada uno con su móvil. Os reparte los bandos y vais saltando de un juego a otro: los infiltrados son los mismos toda la partida y los puntos se suman.</div>${btn('guia:p','Cómo se juega la partida','alt')}<h3>Los juegos, explicados</h3><div class="juegos">${GIDS.map(id=>`<button data-a="guia:${id}">${G[id].post()}<span><b>${G[id].name}</b>${G[id].tag}</span></button>`).join('')}</div><p class="sub"><a href="suelto.html">Juegos sueltos, sin conexión entre móviles</a> · Versión ${VERSION}</p>`},
 join:()=>`${top('Entrar con el móvil','go:home','Volver')}<h2>¿Qué código tenéis?</h2><p class="big">Son cuatro letras. Están en la pantalla de la mesa.</p><form id="f"><input class="in codein" id="cod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Código de la partida"><p id="err" role="alert"></p><button class="go">Entrar</button></form>`,
 who:()=>{const r=Net.room;if(!r)return`${top('Partida '+Net.code,'leave','Salir')}<h2>Buscando la mesa…</h2><p class="big">Un momento.</p>`;let C={};try{C=JSON.parse(r.v)}catch{}const lob=C.s=='lobby',j=r.j||{},L0=lob?people(12):C.p||[];
  return`${top('Partida '+Net.code,'leave','Salir')}<h2>¿Quién eres?</h2><p class="big">${lob?'Pon tu nombre y elige personaje.':'La partida ya ha empezado: toca el tuyo para volver a entrar.'}</p>${lob?`<input class="in" id="nom" maxlength="14" placeholder="Tu nombre (si quieres)" autocomplete="off" value="${esc(S.me?.name||'')}" aria-label="Tu nombre">`:''}<p id="err" role="alert">${L.err||''}</p><div class="cast">${L0.map(ci=>{const e=j[ci],mio=e&&String(e).startsWith(dev()+'|'),ocu=e&&!mio;return`<button data-a="iam:${ci}"${lob&&ocu?' disabled':''}>${svgT(ci)}<span><b>${C.nm?.[ci]&&!lob?esc(C.nm[ci]):CH[ci][0]}</b>${lob&&ocu?'Cogido':CH[ci][1]}</span></button>`}).join('')}</div>`},
 tel:()=>{const P=me();if(!P||P.i<0){const gone=Net.room===null&&Net.seen&&L.loaded;return`<div class="yo">${S.me?svgT(S.me.ci):''}<b>${S.me?esc(S.me.name||CH[S.me.ci][0]):''}</b>${lnk('leave','Salir')}</div>${gone?mira('Partida terminada','La mesa la ha cerrado.')+btn('leave','Volver al inicio','alt'):mira('Conectando…','Si tarda, comprueba la wifi.')}`}return phoneHtml(P)},
 emb:()=>{const P=me();return`<div class="tapaemb">${L.pasa?phoneHtml(P):`<section class="cover"><p class="big">Pasad la pantalla a</p><p class="who">${nm(P.C,P.i)}</p><p class="big">Los demás, a mirar al techo.</p>${btn('pasa',`Soy ${nN(P.C,P.i)}, nadie mira`)}</section>`}${lnk('unemb','Volver a la mesa')}</div>`},
 mesa:()=>T[S.M.s](S.M),
 guia:()=>{const g=GUIA[gid],n=g.length,i=Math.min(gp,n-1);return`<div class="guia"><div class="top"><b>${gid=='p'?'La partida':G[gid].name}</b>${lnk('gend','Cerrar')}</div><section>${g[i]()}</section><div class="snav"><button class="go alt" data-a="gp:-1"${i?'':' disabled'}>Atrás</button><i>${i+1} de ${n}</i>${i<n-1?btn('gp:1','Siguiente'):btn('gend','Entendido')}</div></div>`}
};

/* ---------- Acciones ---------- */
const go=(scr)=>{S.scr=scr;L={};save();draw()};
let back='home';
const freshM=(code,from)=>({code,x:seed(),p:[],in:from?.in||[],nm:from?.nm||{},np:from?.np||[],s:'lobby',g:null,a:null,ak:from?.ak||0,ans:{},pts:[],last:null,hist:[],clm:[],mx:0,arr:null,vt:null,fin:0,t:Date.now()});
async function newRoom(b){
 if(b){b.disabled=true;b.textContent='Poniendo la mesa…'}
 let code='';
 for(let k=0;k<6&&!code;k++){const c=people(4).map(()=>any([...'BCDFGHJKLMNPRSTVWXZ'])).join('');try{const t=await nget('t',c);if(t==null||Date.now()-t>864e5)code=c}catch{break}}
 if(!code){if(b){b.disabled=false;b.textContent='No hay conexión. Probar otra vez'}return}
 if(S.M)nsend('',null,S.M.code).catch(()=>{});
 S.M=freshM(code);S.me=null;lastV=view(S.M);
 try{const r=await nsend('',{t:{'.sv':'timestamp'},v:lastV},code);if(!r.ok)throw 0}catch{S.M=null;if(b){b.disabled=false;b.textContent='No hay conexión. Probar otra vez'}return}
 listenT();go('mesa');
}
const listenT=()=>nopen(S.M.code,()=>{const M=MT();if(!M)return;if(Net.room===null||!Net.room?.v){/* alguien ha borrado la sala: se vuelve a poner */if(Net.room===null||!Net.room.t)nsend('',{t:{'.sv':'timestamp'},v:view(M)},M.code).catch(()=>{});return}if(Net.room.v!==view(M))lastV='';pub();onRoomT()});
/* si mi personaje sale a nombre de otro móvil, se espera un momento antes de rendirse: cuando dos eligen a la vez, lo primero que llega puede ser lo del otro */
let duda=0;
const mio=()=>{const e=Net.room?.j?.[S.me?.ci];return!e||String(e).startsWith(dev()+'|')};
function listenP(code){nopen(code,()=>{L.loaded=1;
 if(S.scr=='tel'&&Net.room&&S.me){let C={};try{C=JSON.parse(Net.room.v)}catch{}
  if(!mio()){if(!duda)duda=setTimeout(()=>{duda=0;if(S.scr!='tel'||!S.me||mio()||Net.q.size)return;L={loaded:1,err:`${CH[S.me.ci][0]} ya lo lleva otro móvil.`};S.scr='who';save();draw()},900)}
  else if(!Net.room.j?.[S.me.ci]&&C.s=='lobby'&&!Net.q.size){S.scr='who';save()}}
 draw(true)})}
async function enter(code,er){
 code=(code||'').toUpperCase().replace(/[^A-Z]/g,'');const bad=t=>{const e=document.getElementById('err');if(e)e.textContent=t};
 if(code.length!=4)return bad('Son cuatro letras. Miradlo en la tablet.');
 try{const t=await nget('t',code);if(t==null)return bad('No encuentro esa partida. Mirad el código en la tablet.')}catch{return bad('No hay conexión. Comprueba la wifi y prueba otra vez.')}
 S.me={...(S.me||{}),code,ci:S.me?.code==code?S.me.ci:-1};S.scr=S.me.ci>=0?'tel':'who';L={};save();listenP(code);draw();
}
const A={
 go(s){if(s=='mesa'&&S.M&&Net.code!=S.M.code)listenT();if(s=='tel'&&S.me&&Net.code!=S.me.code)listenP(S.me.code);go(s)},
 new(b){if(S.M){menu.innerHTML=`<h2>¿Empezar de cero?</h2><p class="big">La partida que tenéis en marcha se borra.</p>${btn('newok','Empezar otra','r')}${btn('close','Seguir con la de ahora','alt')}`;return menu.showModal()}newRoom(b)},
 newok(b){newRoom(b).then(()=>menu.close())},
 close(){menu.close()},
 seat(ci){const M=MT();if(M.in.includes(ci)){if(M.np.includes(ci)){M.in=M.in.filter(x=>x!=ci);M.np=M.np.filter(x=>x!=ci);up()}else{menu.innerHTML=`<h2>${M.nm[ci]?esc(M.nm[ci]):CH[ci][0]}</h2><p class="big">Ha entrado con su móvil.</p>${btn('kick:'+ci,'Quitar de la partida','r')}${btn('close','Dejarlo','alt')}`;menu.showModal()}}else{M.in.push(ci);M.np.push(ci);up()}},
 kick(ci){const M=MT();menu.close();M.in=M.in.filter(x=>x!=ci);delete M.nm[ci];if(Net.room?.j)delete Net.room.j[ci];nput('j/'+ci,null);up()},
 deal(){const M=MT();M.p=M.in.slice().sort((a,b)=>a-b);M.x=seed();M.role=null;M.role=rolesOf(M.x,N(M));M.pts=Array(N(M)).fill(0);M.hist=[];M.h0=0;M.re=0;M.bet=null;M.clm=[];M.s='role';ask(all(M));upTop()},
 force(){close();upTop()},
 tomenu(){if(menu.open)menu.close();const M=MT();M.s='menu';M.g=null;M.a=null;upTop()},
 pick(id){goGame(MT(),id);upTop()},
 begin(m){sound();const M=MT(),g=G[M.g.id];M.g=g.start(M,typeof m=='number'?m:0);M.s='play';M.a=null;g.enter?.(M);upTop()},
 next(){const M=MT();G[M.g.id].next(M);upTop()},
 x(...a){const M=MT();G[M.g.id].act?.(M,...a)!==false&&up()},
 fin(){if(menu.open)menu.close();const M=MT(),h=chap(M).at(-1);goFin(M,0,!(h&&h.c==kOf(N(M))));upTop()},
 nuevos(){if(menu.open)menu.close();goFin(MT(),1,true);upTop()},repart(){const M=MT();if(M.clm.length){goFin(M,1);upTop()}else A.redeal()},
 /* bandos nuevos con los mismos puntos: la pizarra y el informe empiezan de cero */
 redeal(){const M=MT();M.x=seed();M.role=rolesOf(M.x,N(M));M.clm=[];M.h0=M.hist.length;M.re=0;M.bet=null;M.g=null;M.s='role';ask(all(M));upTop()},
 finn(){const M=MT();M.fin++;upTop()},
 clm(j){const M=MT(),c=M.clm[j];c.no=!c.no;M.pts[c.i]+=c.no?-c.v:c.v;up()},
 rematch(){const M=MT(),F=freshM(M.code,M);F.in=M.p.slice();S.M=F;up();A.deal()},
 quit(){menu.innerHTML=`<h2>¿Terminar la partida?</h2><p class="big">Se borra de internet y los móviles se desconectan.</p>${btn('quitok','Terminar','r')}${btn('close','Seguir jugando','alt')}`;menu.showModal()},
 quitok(){menu.close();const c=S.M?.code;nclose();if(c)nsend('',null,c).catch(()=>{});S.M=null;go('home')},
 emb(i){S.emb=i;S.scr='emb';L={};draw()},unemb(){S.scr='mesa';L={};draw()},pasa(){L.pasa=1;draw()},
 tmenu(){const M=MT();hold();menu.innerHTML=`<h2>Menú</h2>${btn('guia:'+(M.g?.id||'p'),'Cómo se juega')}${btn('qr','Ver el código para entrar')}${M.hist.length?btn('piz','La pizarra','alt'):''}${M.g&&M.s!='cut'?btn('tomenu','Dejar este juego sin puntuar','alt'):''}${M.hist.length&&M.s!='fin'?btn('fin','Ir al final de la partida','alt'):''}${chap(M).length&&M.s!='fin'?btn('nuevos','Bandos nuevos, con los mismos puntos','alt'):''}${btn('quit2','Terminar la partida','alt')}${btn('close','Seguir jugando','alt')}`;menu.showModal()},
 quit2(){menu.close();A.quit()},
 qr(){const M=MT();menu.innerHTML=`<h2>Entrad con el móvil</h2><div class="qr">${qrsvg(link(M.code))}<p class="code">${M.code}</p></div><p>Si a alguien se le apaga el móvil, puede volver a entrar con otro y elegir su personaje.</p>${btn('close','Cerrar')}`;menu.scrollTop=0},
 piz(){menu.innerHTML=`${board(MT())}${btn('close','Cerrar')}`;menu.scrollTop=0},
 guia(id){if(menu.open)menu.close();back=S.scr=='guia'?back:S.scr;gid=id;gp=0;S.scr='guia';draw()},
 gp(d){gp=Math.max(0,Math.min(GUIA[gid].length-1,gp+d));draw()},
 gend(){S.scr=back;draw();hold(1)},
 clock(s,b){run(b,s)},pose(s,b){pose(b)},
 leave(){if(S.me&&S.scr=='tel'&&Net.room){let C={};try{C=JSON.parse(Net.room.v)}catch{}if(C.s=='lobby'&&S.me.ci>=0)nsend('j/'+S.me.ci,null,S.me.code).catch(()=>{})}nclose();S.me=null;go('home')},
 iam(ci){const e=Net.room?.j?.[ci];const nom=(document.getElementById('nom')?.value??S.me?.name??'').replace(/[|]/g,'').trim().slice(0,14);let C={};try{C=JSON.parse(Net.room.v)}catch{}if(C.s=='lobby'){const old=S.me?.ci;if(old>=0&&old!=ci&&String(Net.room?.j?.[old]||'').startsWith(dev()+'|'))nput('j/'+old,null)}const name=C.s=='lobby'?nom:C.nm?.[ci]||'';S.me={code:Net.code,ci,name};if(!Net.room.j)Net.room.j={};Net.room.j[ci]=dev()+'|'+name;nput('j/'+ci,dev()+'|'+name);sound();go('tel')},
 /* lo que se toca en un móvil (o en la tablet, para quien no tiene) */
 p(w,...a){const P=me();if(!P)return;
  if(w=='cambia'){S.scr='who';L={loaded:1};save();return draw()}
  if(w=='open')L.open=1;else if(w=='bando'){L.bando=!L.bando}else if(w=='edit'){L.edit=1;L.sel=null}
  else if(w=='tog'){const s=L.sel||(L.sel=[]),j=s.indexOf(a[0]),mx=P.C.s!='play'?P.C.mx:G[P.C.g.id].mx?.(P.C)??1;if(j>=0)s.splice(j,1);else{if(s.length>=mx){if(mx>1)return;s.pop()}s.push(a[0])}}
  else if(w=='vote'){if(L.sel?.length)return P.send(L.sel.join('.'))}
  else if(w=='send')return P.send(a[0]);
  else if(w=='g'){if(G[P.C.g.id].pact(P,...a)===false)return}
  draw(true)}
};

/* ---------- Relojes y sonido ---------- */
let ck=0,ac;
const beep=(f=520,v=.18)=>{try{const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type='square';o.frequency.setValueAtTime(f,n);o.frequency.setValueAtTime(f*.75,n+.25);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+.8);o.connect(g).connect(ac.destination);o.start();o.stop(n+.8)}catch{}};
const sound=()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}};
function run(b,s){
 const was=b.dataset.on,t=b.querySelector('time'),l=b.querySelector('span');clearInterval(ck);b.classList.remove('end');delete b.dataset.on;t.textContent=mmss(s);if(was){l.textContent='Tocad para empezar';return}sound();
 const end=Date.now()+s*1000;b.dataset.on=1;l.textContent='En marcha';
 ck=setInterval(()=>{if(!b.isConnected)return clearInterval(ck);const q=Math.max(0,Math.ceil((end-Date.now())/1000));t.textContent=q?mmss(q):'¡Ya!';if(!q){clearInterval(ck);b.classList.add('end');delete b.dataset.on;l.textContent='Se acabó';beep()}},200);
}
/* gesto: tres, dos, uno, ¡ya!, y cinco segundos de estatua */
function pose(b){
 if(b.dataset.on)return;sound();clearInterval(ck);b.classList.remove('end');b.dataset.on=1;
 const t=b.querySelector('time'),l=b.querySelector('span'),q=[['3','Preparados'],['2','Preparados'],['1','Preparados'],['¡Ya!','Quietos'],['4','Quietos'],['3','Quietos'],['2','Quietos'],['1','Quietos'],['Fin','Ya podéis moveros']];let i=0;
 const st=()=>{if(!b.isConnected)return clearInterval(ck);const s=q[i++];t.textContent=s[0];l.textContent=s[1];if(i==4)beep(880);if(i>=q.length){clearInterval(ck);delete b.dataset.on;b.classList.add('end');beep()}};st();ck=setInterval(st,1000);
}

/* ---------- Pintar y escuchar ---------- */
let html='',stg='',rf=0;
function draw(keep){
 const h=V[S.scr]();const sec=S.scr=='tel'||S.scr=='who'||S.scr=='join'||S.scr=='emb'&&L.pasa,mesa=S.scr=='mesa',cls=(sec?'sec':S.scr=='guia'?'blanco':'')+(mesa||S.scr=='guia'?' wide':'')+(Net.ok?'':' off');
 if(document.body.className!=cls)document.body.className=cls;
 /* en la mesa, un cambio de respuestas no debe parar un reloj en marcha ni repetir una animación */
 const s=S.scr+'|'+(mesa?[S.M.s,S.M.g?.id,S.M.g?.r,S.M.g?.st,S.M.g?.turn,S.M.g?.rdy,S.M.fin,S.M.hist.length].join('|'):S.scr=='tel'||S.scr=='emb'?L.k+'|'+!!L.open+!!L.bando+!!L.pasa:S.scr=='guia'?gid+gp:''),same=keep&&s===stg;
 if(same&&h===html)return after();
 clearTimeout(hide);const y=scrollY,run=same&&app.querySelector('.clock[data-on]'),f=same&&document.activeElement?.dataset?.a;
 if(run){const d=document.createElement('div');d.innerHTML=h;const o=app.querySelectorAll('.clock'),w=d.querySelectorAll('.clock');o.forEach((c,i)=>w[i]?.replaceWith(c));app.replaceChildren(...d.childNodes)}else{clearInterval(ck);app.innerHTML=h}
 app.classList.toggle('quieto',!!same);html=h;stg=s;
 if(same){scrollTo(0,y);if(f)app.querySelector(`[data-a="${f}"]`)?.focus({preventScroll:true})}else{scrollTo(0,0);const e=app.querySelector('h1,h2,.who,.quote');if(e){e.tabIndex=-1;e.focus({preventScroll:true})}}
 if((S.scr=='tel'||S.scr=='emb')&&L.bando)hide=setTimeout(()=>{L.bando=0;draw(true)},9000);
 after();
}
const after=()=>{cancelAnimationFrame(rf);if(S.scr!='guia'&&app.querySelector('.pad'))padPaint();if(S.scr=='mesa'&&S.M?.s=='play')G[S.M.g.id].after?.(S.M)};
const hold=on=>{const M=MT();if(S.scr=='mesa'&&M?.s=='play')G[M.g.id][on?'resume':'pause']?.(M)};
menu.addEventListener('close',()=>hold(1));
let wl;const awake=()=>{if(!wl)try{wl=navigator.wakeLock?.request('screen');wl?.catch(()=>{wl=null})}catch{}};
document.addEventListener('visibilitychange',()=>{wl=null;hold(!document.hidden);if(!document.hidden)awake()});
document.addEventListener('click',e=>{awake();const b=e.target.closest('[data-a]');if(!b||b.disabled||b.closest('[inert]'))return;const[a,...x]=b.dataset.a.split(':');A[a]?.(...x.map(v=>/^-?\d+$/.test(v)?Number(v):v),b)});
document.addEventListener('submit',e=>{e.preventDefault();enter(document.getElementById('cod').value)});
addEventListener('hashchange',()=>{const m=/^#([a-z]{4})$/i.exec(location.hash);if(m){const c=m[1].toUpperCase();if(S.M?.code!=c)enter(c).then(()=>{if(S.scr!='who'&&S.scr!='tel')go('join')})}});
function boot(){
 try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.scr)S={...FRESH(),...s}}catch{}
 if(['emb','guia'].includes(S.scr))S.scr=S.M?'mesa':S.me?'tel':'home';
 if(S.scr=='mesa'&&!S.M||['tel','who'].includes(S.scr)&&!S.me)S.scr='home';
 const m=/^#([a-z]{4})$/i.exec(location.hash||'');
 if(m){const c=m[1].toUpperCase();history.replaceState(null,'',location.pathname+location.search);if(S.M?.code==c){S.scr='mesa'}else if(S.me?.code==c&&S.me.ci>=0)S.scr='tel';else{S.scr='join';draw();document.getElementById('cod').value=c;return enter(c)}}
 if(S.scr=='mesa'){const M=S.M;G[M.g?.id]?.wake?.(M);listenT()}else if(S.scr=='tel'||S.scr=='who')listenP(S.me.code);
 draw();
}
