/* ================= Los cinco juegos =================
   Cada juego dice cómo empieza (start, enter), qué pinta la mesa (table), qué pinta cada móvil (phone), qué pasa cuando han contestado todos (done),
   qué hace el botón de seguir (next), a cuántos se puede encerrar (max) y cómo puntúa (pts). El bando sale siempre de la partida, no del juego. */
const GIDS=['s','c','l','q','f'],G={};
/* Premio del infiltrado que se libra, por juego. Salen de la simulación: ver pruebas/puntos.mjs */
const PS=3,PB=3,LV=2,QB=1,FB=3;
const el=g=>g.el+(g.t0?Date.now()-g.t0:0);
const others=P=>all(P.C).filter(i=>i!=P.i);
const bars=(M,v,on=[])=>{const m=Math.max(1,...v),o=all(M).filter(i=>v[i]).sort((a,b)=>v[b]-v[a]||a-b);return o.length?`<div class="bars">${o.map(i=>`<div class="${on.includes(i)?'on':''}">${tile(M,i)}<span><b>${nm(M,i)}</b><i style="width:${Math.round(100*v[i]/m)}%"></i></span><em>${v[i]}</em></div>`).join('')}</div>`:''};
/* Sospechas: un toque por persona y ronda. Salen en la tablet según llegan, sin decir de quién son */
const pollAsk=M=>{const g=M.g;g.mk=g.mk||Array(N(M)).fill(0);g.rk=Array(N(M)).fill(0);g.rv=g.rk;ask(all(M),true)};
/* las barras se ponen al día de tres en tres, para que no se vea a quién acaba de señalar cada uno */
const pollEv=(M,i,v)=>{const g=M.g;if(v!=='-'&&g.mk[v]!=null){g.mk[v]++;g.rk[v]++}if(Object.keys(M.ans).length%3==0||!miss(M).length)g.rv=g.rk.slice()};
const pollT=(M,t)=>`<h3>${t}</h3><p>Tocad en el móvil a quien os huela mal. Sale aquí enseguida, sin decir quién lo ha tocado.</p>${bars(M,M.g.rv||M.g.rk)}${prog(M,'han contestado')}`;
const pollP=(P,t)=>!need(P)?mira():P.sent!=null?mira('Apuntado','Ahora, a debatir.'):`<h2>${t}</h2><p class="big">Toca a una persona. Nadie sabrá que has sido tú.</p>${sus(P.C,{only:others(P),act:'p:send'})}${btn('p:send:-','A nadie en especial','alt')}`;
const badgeS={badge:(M,i)=>mk(M.g.mk?.[i]),badgeT:'Los números rojos son las sospechas que se ha llevado cada uno en este juego.'};
const visto=(P,b)=>btn('p:send:1',P.emb?'Ya está: ocultar':b);

/* ---------- Garabatos: se dibujan en el móvil y salen en la tablet ---------- */
/* Un garabato es texto: dos letras por punto en una cuadrícula de 64 x 64, y un punto entre trazos */
const B64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const inkD=s=>String(s).split('.').map(t=>{const p=[];for(let i=0;i+1<t.length;i+=2){const x=B64.indexOf(t[i]),y=B64.indexOf(t[i+1]);if(x>=0&&y>=0)p.push([x+.5,y+.5])}if(!p.length)return'';if(p.length==1)return`M${p[0][0]} ${p[0][1]}l.01 0`;let d=`M${p[0][0]} ${p[0][1]}`;for(let i=1;i<p.length-1;i++)d+=`Q${p[i][0]} ${p[i][1]} ${(p[i][0]+p[i+1][0])/2} ${(p[i][1]+p[i+1][1])/2}`;return d+`L${p.at(-1)[0]} ${p.at(-1)[1]}`}).join('');
const ink=s=>`<svg class="ink" viewBox="0 0 64 64" role="img" aria-label="Garabato"><path d="${inkD(s)}" fill="none" stroke="${K}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const padPaint=()=>{const p=app.querySelector('.pad path');if(p)p.setAttribute('d',inkD(L.dr||''));const b=app.querySelector('[data-a="p:g:dib"]');if(b)b.disabled=!L.dr};
let pen=null;
document.addEventListener('pointerdown',e=>{const s=e.target.closest?.('.pad');if(!s||pen!=null)return;e.preventDefault();pen=e.pointerId;try{s.setPointerCapture(pen)}catch{}L.dr=(L.dr?L.dr+'.':'');penAt(s,e)});
document.addEventListener('pointermove',e=>{if(e.pointerId!==pen)return;const s=app.querySelector('.pad');if(!s)return;e.preventDefault();const v=e.getCoalescedEvents?.();for(const q of v?.length?v:[e])penAt(s,q)},{passive:false});
for(const t of['pointerup','pointercancel'])document.addEventListener(t,e=>{if(e.pointerId===pen)pen=null});
function penAt(s,e){
 const r=s.getBoundingClientRect(),c=v=>Math.max(0,Math.min(63,Math.floor(v*64))),x=c((e.clientX-r.left)/r.width),y=c((e.clientY-r.top)/r.height),d=L.dr||'';
 if(d.length>1380)return;
 const t=d.split('.').at(-1);if(t){const a=B64.indexOf(t.at(-2)),b=B64.indexOf(t.at(-1));if(Math.abs(a-x)+Math.abs(b-y)<2)return}
 L.dr=d+B64[x]+B64[y];padPaint();
}

/* ================= Santo y seña ================= */
const FMT=[
 {t:'Con un gesto',d:'Mirad la contraseña en el móvil e id pensando el gesto.',v:'la han visto'},
 {t:'Con un garabato',d:'Dibujadla en el móvil, tapándolo bien: hay copiones. Cuando estén todos, salen aquí a la vez.',v:'han dibujado'},
 {t:'Con una palabra',d:'Escribid en el móvil una sola palabra que pegue con la contraseña. No vale la contraseña ni nada de su familia.',v:'han escrito'}
];
const drvS=C=>{const g=C.g,r=rng(g.x),fm=r.shuf([0,1,2]),pr=r.shuf([0,1,2]);return[0,1,2].map(i=>{const w=TRIOS[g.t][pr[i]],f=r.R()<.5;return{f:fm[i],good:w[f?1:0],fake:w[f?0:1]}})};
const gal=(M,j)=>{const g=M.g,f=drvS(M)[j].f,a=g.give[j];return f&&a?`<div class="gal ${f==2?'pal':''}">${all(M).map(i=>`<div>${a[i]==null?'<em>—</em>':f==1?ink(a[i]):`<em>${esc(a[i])}</em>`}<span>${tile(M,i)}${nm(M,i)}</span></div>`).join('')}</div>`:''};
G.s={name:'Santo y seña',corto:'Una contraseña. Los infiltrados la tienen casi igual.',tag:'Todos saben la contraseña. O eso dicen.',dur:'10 minutos',post:m=>POSTER(m),
 pasos:[['Mirad la contraseña','Os sale en el móvil, en secreto.'],['Dadla todos a la vez','Con un gesto, con un garabato o con una palabra.'],['Señalad sospechosos','¿Quién no la tenía?']],
 pubInf:'Tienen otra contraseña, casi igual que la buena. Y lo saben.',
 inf:'Tu contraseña es casi la buena, pero no es. Haz algo que valga para las dos.',bue:'Tienes la buena. Demuéstralo con algo concreto y fíjate en quién va a ciegas.',
 start:M=>({id:'s',x:seed(),t:take(S.used.s,people(TRIOS.length),1)[0],r:0,st:0,give:[null,null,null]}),
 enter:M=>ask(all(M)),pub:g=>({id:'s',x:g.x,t:g.t,r:g.r,st:g.st}),
 table:M=>{const g=M.g,R=drvS(M)[g.r],F=FMT[R.f],hd=top(`Ronda ${g.r+1} de 3`);
  if(!g.st)return`${hd}<h1>${F.t}</h1><p class="big">${F.d}</p>${prog(M,F.v)}`;
  if(g.st==1)return`${hd}<h1>A la de tres</h1><p class="big">Todos a la vez: haced el gesto de vuestra contraseña y quedaos de estatua. Vale ajustar un segundo mirando a los demás.</p><button class="clock" data-a="pose:0"><time>3</time><span>Tocad cuando estéis listos</span></button>${btn('next','Hecho: a debatir','r')}`;
  return`${hd}${gal(M,g.r)}<h1>¿Quién no la tenía?</h1><p class="big">Preguntaos, pero sin decir la contraseña.</p>${clock(60,'Tocad para debatir un minuto','clock','sm')}${pollT(M,'Sospechosos de esta ronda')}${btn('next',g.r<2?'Siguiente ronda':'Al tribunal','r')}`},
 phone:P=>{const g=P.C.g,R=drvS(P.C)[g.r],w=isInf(P)?R.fake:R.good,ver=`<p class="big">Tu contraseña</p><p class="quote">«${w}»</p><p class="sub">${isInf(P)?'Es la falsa. La buena se le parece.':'Es la buena.'}</p>`;
  if(!g.st){
   if(P.sent!=null)return P.L.open==2?`${ver}${btn('p:g:ver','Ocultar','alt')}`:`${mira('Hecho',R.f?'Cuando estén todos, salen en la tablet.':'Ahora, a la de tres, en la tablet.')}${btn('p:g:ver','Ver otra vez mi contraseña','alt')}`;
   if(!P.L.open)return tapa(`Ronda ${g.r+1}. Tu contraseña está aquí.`,'Verla');
   if(R.f==1)return`${ver}<p>Dibújala aquí con el dedo:</p><svg class="pad" viewBox="0 0 64 64" role="img" aria-label="Papel para dibujar"><path fill="none" stroke="${K}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="dos">${btn('p:g:bor','Borrar','alt')}${btn('p:g:dib','Enviar')}</div>`;
   if(R.f==2)return`${ver}<label for="pal">Una palabra que pegue con ella:</label><input class="in" id="pal" maxlength="18" autocomplete="off" autocapitalize="off" spellcheck="false"><p id="err" role="alert"></p>${btn('p:g:pal','Enviar')}`;
   return`${ver}<p class="big">Piensa un gesto. Lo haréis todos a la vez.</p>${visto(P,'La tengo')}`}
  if(g.st==1)return P.L.open?`${ver}${btn('p:g:ver','Ocultar','alt')}`:`${mira('¡Atentos!','A la de tres, todos a la vez. Mira la tablet.')}${btn('p:open','Ver otra vez mi contraseña','alt')}`;
  return pollP(P,'¿Quién no la tenía?')},
 pact:(P,w)=>{if(w=='ver')P.L.open=P.L.open==2||P.C.g.st==1&&P.L.open?0:2;
  else if(w=='bor')P.L.dr='';else if(w=='dib'){if(P.L.dr)P.send(P.L.dr);return false}
  else if(w=='pal'){const v=(document.getElementById('pal')?.value||'').trim().replace(/\s+/g,' ').slice(0,18),R=drvS(P.C)[P.C.g.r],e=document.getElementById('err'),z=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(!v){if(e)e.textContent='Escribe una palabra.';return false}if([R.good,R.fake].some(c=>z(v).includes(z(c))||z(c)==z(v))){if(e)e.textContent='Esa es la contraseña. Busca otra que pegue.';return false}P.send(v);return false}},
 done:(M,ans)=>{const g=M.g,f=drvS(M)[g.r].f;g.give[g.r]=f?ans:null;if(f){g.st=2;pollAsk(M)}else g.st=1},
 ev:(M,i,v)=>{if(M.g.st==2)pollEv(M,i,v)},
 next:M=>{const g=M.g;if(g.st==1){g.st=2;return pollAsk(M)}if(g.r<2){g.r++;g.st=0;ask(all(M))}else trib(M)},
 ...badgeS,recap:M=>`<h3>Las contraseñas eran…</h3>${drvS(M).map((R,j)=>`<p>Ronda ${j+1}: <b>«${R.good}»</b>. Los infiltrados tenían <b>«${R.fake}»</b>.</p>${gal(M,j)}`).join('')}`,
 pts:(M,arr,A)=>share(M,arr,A,()=>PS)};

/* ================= El crimen de la sobremesa ================= */
/* De la semilla y del bando sale el detalle de cada uno: verdadero para los de la casa, de una respuesta vecina para los infiltrados */
const drvC=C=>{const g=C.g,r=rng(g.x),n=N(C),inn=goods(C),com=bads(C),tr=g.tr,fk=tr.map(t=>(t+(r.R()<.5?1:7))%8);
 const det=tr.map(()=>{const k=inn.length,s=Math.max(2,Math.min(4,Math.round(k*.4))),ids=r.shuf([...r.shuf([0,1,2,3]).slice(0,s),...r.shuf([4,5,6,7,8,9]).slice(0,Math.max(0,k-s))]),o=Array(n).fill(-1);inn.forEach((p,j)=>o[p]=ids[j]);return o});
 const fake=tr.map((t,c)=>{const right=(t-fk[c]+8)%8==1,to=r.shuf(right?[7,8,9]:[4,5,6]),aw=r.shuf(right?[4,5,6]:[7,8,9]),sp=r.shuf([0,1,2,3]),o=Array(n).fill(null);com.forEach((p,j)=>o[p]=r.shuf([to[j],aw[j],sp[j]]));return o});
 return{fk,det,fake}};
const opn=(c,i)=>CAT[c].o[i][0];
const lockI=s=>`<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M7.500 11V7.500a4.500 4.500 0 0 1 9 0${s=='ok'?'':'V11'}" fill="none" stroke="${s=='ko'?RD:K}" stroke-width="2.600" stroke-linecap="round"/><rect x="4.500" y="11" width="15" height="10.500" rx="3" fill="${s=='ok'?K:s=='ko'?RD:'none'}" stroke="${s=='ko'?RD:K}" stroke-width="2.600"/></svg>`;
const locks=g=>`<div class="locks" role="img" aria-label="${g.res.filter(Boolean).length} candados abiertos">${g.res.map(x=>lockI(x==null?'':x?'ok':'ko')).join('')}<span>${pl(g.res.filter(Boolean).length,'abierto','abiertos')}</span></div>`;
const keysC=(c,o={})=>`<div class="keys ${o.act?'pick':''}">${CAT[c].o.map((x,i)=>{const v=o.v?.[i];return o.act?`<button data-a="${o.act}:${i}" aria-pressed="${o.on==i}"><i>${i+1}</i>${x[0]}</button>`:`<span class="${o.ok==i?'si':''}${o.ko==i?' no':''}"><i>${i+1}</i><span>${x[0]}${v?`<small>${pl(v,'voto','votos')}</small>`:''}</span></span>`}).join('')}</div>`;
G.c={name:'El crimen de la sobremesa',corto:'Tres candados y un detalle para cada uno.',tag:'A don Próspero lo han matado entre el postre y el café.',dur:'15 minutos',post:m=>POSTC(m),
 pasos:[['Leed vuestro detalle','Uno cada uno, tal cual sale en el móvil.'],['Votad la llave','¿Dónde fue? ¿Con qué? ¿Quién? Un intento por candado.'],['Señalad sospechosos','¿Qué detalle no encajaba?']],
 pubInf:'Sus detalles son de otra respuesta, parecida a la buena.',
 inf:'Tus detalles son falsos: eliges uno de tres. El que pueda valer para varias respuestas.',bue:'Tu detalle es verdadero. Léelo tal cual y fíjate en los que no encajan.',
 start:M=>({id:'c',x:seed(),tr:[0,1,2].map(c=>take(S.used.c[c],people(8),1)[0]),r:0,st:0,res:[null,null,null],ans:[null,null,null],kv:[null,null,null],first:[0,1,2].map(()=>any(all(M)))}),
 enter:M=>ask(all(M)),pub:g=>({id:'c',x:g.x,tr:g.tr,r:g.r,st:g.st}),
 table:M=>{const g=M.g,c=g.r,X=CAT[c],hd=top(`Candado ${c+1} de 3`)+locks(g);
  if(!g.st)return`${hd}<h1>${X.q}</h1><p class="big">Leed vuestro detalle en voz alta, tal cual. Empieza <b>${nN(M,g.first[c])}</b> y seguís hacia su derecha.</p>${keysC(c)}${prog(M,'lo han leído')}`;
  if(g.st==1)return`${hd}<h1>¿Qué llave probáis?</h1><p class="big">${X.q} Debatid y votad en el móvil. Se prueba la más votada y solo hay un intento.</p>${keysC(c)}${clock(90,'Tocad si queréis poner tiempo','clock','sm')}${prog(M,'han votado')}`;
  const ok=g.res[c];return`${hd}<p class="big">Probáis con ${low(opn(c,g.ans[c]))}…</p><p class="who verdict ${ok?'':'bad'}">${ok?'¡Clic! Abierto':'Bloqueado'}</p><div class="late"><p class="big">${ok?'Ganáis unas esposas para el tribunal.':`La buena era <b>${low(opn(c,g.tr[c]))}</b>. Este candado no da esposas.`}</p>${keysC(c,{v:g.kv[c],ok:g.tr[c],ko:ok?-1:g.ans[c]})}${pollT(M,`¿Quién leyó algo que no encaja con ${low(opn(c,g.tr[c]))}?`)}${btn('next',c<2?'Siguiente candado':'Al tribunal','r')}</div>`},
 phone:P=>{const g=P.C.g,c=g.r,X=CAT[c];
  if(!g.st){const D=drvC(P.C),inf=isInf(P),F=X.o[D.fk[c]];
   if(P.sent!=null)return mira('Leído','Ahora, a debatir qué llave es.');
   if(!P.L.open)return tapa(`Candado ${c+1}. ${X.q} Tu detalle está aquí.`,'Verlo');
   if(inf&&P.L.ch==null)return`<p class="big">${X.q}</p><h2>Elige tu detalle falso</h2><p class="big">Los tuyos son de <b>${low(F[0])}</b>. La buena es otra que se le parece.</p><div class="opts">${D.fake[c][P.i].map(d=>`<button data-a="p:g:ch:${d}">«${F[1][d]}»</button>`).join('')}</div>`;
   const t=inf?F[1][P.L.ch]:X.o[g.tr[c]][1][D.det[c][P.i]];
   return`<p class="big">${X.q}</p><p>${X.w}:</p><p class="quote">«${t}»</p><p class="big sub">Léelo tal cual cuando te toque. Si te lo piden, enseña esta pantalla.</p>${visto(P,'Ya lo he leído en voz alta')}`}
  if(g.st==1)return P.sent!=null&&!P.L.edit?`${mira('Votado',opn(c,P.sent)+'.')}${btn('p:edit','Cambiar mi voto','alt')}`:`<h2>${X.q}</h2><p class="big">Vota la llave que probarías.</p>${keysC(c,{act:'p:send',on:P.sent??-1})}`;
  return pollP(P,'¿Quién leyó algo que no encajaba?')},
 pact:(P,w,d)=>{if(w=='ch')P.L.ch=d},
 done:(M,ans)=>{const g=M.g,c=g.r;if(!g.st){g.st=1;return ask(all(M))}
  const v=Array(8).fill(0);Object.values(ans).forEach(x=>v[x]!=null&&v[x]++);const m=Math.max(...v),top=people(8).filter(i=>v[i]==m);g.kv[c]=v;g.ans[c]=m?any(top):any(people(8));g.res[c]=g.ans[c]==g.tr[c];g.st=2;pollAsk(M)},
 ev:(M,i,v)=>{if(M.g.st==2)pollEv(M,i,v)},
 next:M=>{const g=M.g;if(g.r<2){g.r++;g.st=0;ask(all(M))}else trib(M)},
 max:M=>Math.min(M.g.res.filter(Boolean).length,kOf(N(M))),antes:'Tantas esposas como candados habéis abierto.',
 ...badgeS,recap:M=>`<div class="note"><b>El caso</b>${M.g.res.map((x,c)=>`${CAT[c].q} ${opn(c,M.g.tr[c])}${x?', y lo acertasteis':''}.`).join('<br>')}</div>`,
 pts:(M,arr,A)=>share(M,arr,A,()=>PB)};

/* ================= Tirar de la lengua ================= */
const LM=[
 {n:'Colar',s:'Decir una palabra sin que se note.',pub:'Cada infiltrado tiene que decir su palabra, en su pregunta o en una respuesta.',
  m:'Di esta palabra, en tu pregunta o en una respuesta:',how:'Que suene a frase normal. Vale en singular o en plural.',good:'Alguien va a colar una palabra en lo que diga. Quédate con las que entren con calzador.',
  q:'¿Qué palabras eran misión?',hint:'las que sonaron metidas con calzador',lib:'¿Quién coló su palabra?'},
 {n:'Sonsacar',s:'Conseguir que la diga otro.',pub:'Cada infiltrado tiene que conseguir que otro diga su palabra. Si la dice él, no vale.',
  m:'Consigue que diga esta palabra alguien que no sea infiltrado:',how:'Tienes una pregunta y una repregunta. Si la dices tú, no vale.',good:'Alguien va a intentar que digas una palabra. Contesta de verdad, pero fíjate en qué te quieren sacar.',
  q:'¿Qué palabras querían sonsacar?',hint:'las que salieron porque alguien tiró del hilo',lib:'¿Quién tiraba del hilo?'},
 {n:'Averiguar',s:'Enterarse de un dato de alguien.',pub:'Cada infiltrado tiene que enterarse de un dato de alguien, sin que se note cuál busca.',
  m:'Entérate de esto de alguien que no sea infiltrado:',how:'Que no se note qué buscabas. Al final tendrás que contar la respuesta.',good:'Alguien busca un dato de otro. Fíjate en las preguntas que van a por algo concreto.',
  q:'¿Qué datos buscaban?',hint:'los que alguien fue a buscar con su pregunta',lib:'¿Quién iba a por un dato?'}
];
const drvL=(C,j)=>{const g=C.g,B=(j<2?LT:LF)[g.top[j]],r=rng(g.x+j*7919),cand=r.shuf(people(B.w.length)).slice(0,12),mi=r.shuf(cand.slice()),mis=Array(N(C)).fill(-1);bads(C).forEach((s,x)=>mis[s]=mi[x]);return{B,cand,mis,ord:r.shuf(all(C))}};
const itL=(D,j,x)=>j<2?`«${D.B.w[x]}»`:D.B.w[x];
const misH=(P,j)=>{const D=drvL(P.C,j),m=mates(P);return isInf(P)?`<p>${LM[j].m}</p><p class="quote">${itL(D,j,D.mis[P.i])}</p><p class="big sub">${LM[j].how}</p>${m.length?note(m.length>1?'Tus compinches llevan':'Tu compinche lleva',m.map(i=>`${nm(P.C,i)}: ${itL(D,j,D.mis[i])}`).join('<br>')+'<br>Si puedes, échales un cable.'):''}`
 :`<p>Tu misión en esta ronda:</p><p class="quote">Escucha</p><p class="big sub">${LM[j].good}</p>`};
const paidL=(M,i)=>[0,1,2].filter(j=>M.g.ok[i+'_'+j]&&!M.g.pick[j].includes(drvL(M,j).mis[i]));
G.l={name:'Tirar de la lengua',corto:'Preguntas con segundas y palabras coladas.',tag:'Los infiltrados hablan con segundas. ¿Sabréis con cuáles?',dur:'20 minutos',post:POSTL,
 pasos:[['Una pregunta cada uno','A quien queráis, sobre el tema que salga.'],['Cazad las misiones','Doce candidatas: marcad las que os suenen raras.'],['Tres rondas','Colar una palabra, sonsacarla y averiguar un dato.']],
 pubInf:'En cada ronda llevan una misión secreta y tienen que cumplirla sin que se note.',
 inf:'En cada ronda te sale una misión. Cobras las que cumplas sin que te las cacen… si no te encierran.',bue:'Pregunta, contesta con frases y escucha: las palabras metidas con calzador son de alguien.',
 start:M=>({id:'l',x:seed(),top:[...take(S.used.l,people(LT.length),2),take(S.used.d,people(LF.length),1)[0]],r:0,st:0,turn:0,res:[null,null,null],pick:[[],[],[]],ok:{}}),
 enter:M=>ask(all(M)),pub:g=>({id:'l',x:g.x,top:g.top,r:g.r,st:g.st,turn:g.turn}),mx:C=>kOf(N(C)),
 table:M=>{const g=M.g,j=g.r,X=LM[j],D=drvL(M,j),k=kOf(N(M)),hd=top(`Ronda ${j+1} de 3 · ${X.n}`);
  if(!g.st)return`${hd}<p class="big">El tema</p><h1>${D.B.t}</h1>${note(`Los infiltrados intentan ${['colar una palabra','sonsacar una palabra','averiguar un dato'][j]}`,X.pub)}<p class="big">Mirad todos el móvil, también los que no sois infiltrados.</p>${prog(M,'lo han visto')}`;
  if(g.st==1){const i=D.ord[g.turn],last=g.turn==N(M)-1;return`${hd}<p class="big">${D.B.t}</p><p>Pregunta ${g.turn+1} de ${N(M)}</p><div class="turno">${tile(M,i,'xl')}<p class="who">${nm(M,i)}</p></div><p class="big">pregunta a quien quiera, sobre el tema. Vale una repregunta.</p>${note('Para romper el hielo',D.B.e.map(x=>`«${x}»`).join(' · '))}${btn('force',last?'Se acabó la ronda: a cazar':'Siguiente pregunta',last?'r':'')}${last?'':lnk('x:corta','Ya vale de preguntas: a cazar')}`}
  if(g.st==2)return`${hd}<h1>${X.q}</h1><p class="big">${k>1?`Hay ${num(k)}`:'Hay una'} entre estas doce. Marcad en el móvil ${X.hint}.</p><div class="keys">${D.cand.map((x,i)=>`<span><i>${i+1}</i>${D.B.w[x]}</span>`).join('')}</div>${prog(M,'han marcado')}`;
  const c=g.res[j];return`${hd}<p class="big">La mesa ha marcado ${join(g.pick[j].map(x=>itL(D,j,x)))}…</p><p class="who verdict ${c?'':'bad'}">${c==k?'¡Pleno!':c?`Cazadas: ${c} de ${k}`:'Ni una'}</p><div class="late"><p class="big">${c==k?'Esas ya no cuentan para los infiltrados.':c?`No os digo ${c==1?'cuál':'cuáles'}: ${c==1?'esa ya no cuenta':'esas ya no cuentan'} para los infiltrados.`:'Ninguna de esas era misión.'}</p>${pollT(M,X.lib)}${btn('next',j<2?'Siguiente ronda':'Al tribunal','r')}</div>`},
 phone:P=>{const g=P.C.g,j=g.r,D=drvL(P.C,j),k=kOf(N(P.C)),ver=P.L.open?`${misH(P,j)}${btn('p:g:ver','Ocultar','alt')}`:btn('p:open','Ver otra vez mi misión','alt');
  if(!g.st)return P.sent!=null?mira('Móvil boca abajo','Te avisará cuando te toque preguntar.'):P.L.open?`<p class="big">Ronda ${j+1} · ${LM[j].n}</p>${misH(P,j)}${visto(P,'Visto')}`:tapa(`Ronda ${j+1}: ${LM[j].n.toLowerCase()}. Tu misión está aquí.`,'Verla');
  if(g.st==1)return need(P)&&P.sent==null?`<h2>Te toca preguntar</h2><p class="big">${D.B.t}</p><p>A quien quieras. Vale una repregunta.</p>${note('Ideas',D.B.e.map(x=>`«${x}»`).join('<br>'))}${btn('p:send:1','Ya he preguntado')}${ver}`:`${mira(`Pregunta ${nN(P.C,D.ord[g.turn])}`,'Si te pregunta a ti, contesta con una frase.')}${ver}`;
  if(g.st==2){if(P.sent!=null&&!P.L.edit)return`${mira('Marcado','A ver qué dice la mesa.')}${btn('p:edit','Cambiarlo','alt')}`;const s=P.L.sel||(P.L.sel=[]);
   return`<h2>${LM[j].q}</h2><p class="big">Marca ${k>1?num(k):'una'}: ${LM[j].hint}.</p><div class="keys pick uno">${D.cand.map((x,i)=>`<button data-a="p:tog:${x}" aria-pressed="${s.includes(x)}"><i>${i+1}</i>${D.B.w[x]}</button>`).join('')}</div>${isInf(P)?`<div class="note"><b>Tu misión: ${itL(D,j,D.mis[P.i])}</b><button class="chip" data-a="p:g:cl" aria-pressed="${!!P.L.cl}">${P.L.cl?'Cumplida':'¿La has cumplido? Toca aquí'}</button></div>`:''}<button class="go" data-a="p:g:caza"${s.length==k?'':' disabled'}>${s.length==k?'Enviar':`Te ${k-s.length>1?'faltan':'falta'} ${num(k-s.length).replace('uno','una')}`}</button>`}
  return pollP(P,LM[j].lib)},
 pact:(P,w)=>{if(w=='ver')P.L.open=0;else if(w=='cl')P.L.cl=!P.L.cl;else if(w=='caza'){P.send(P.L.sel.join('.')+(P.L.cl?'+':''));return false}},
 act:(M,w)=>{if(w=='corta'){const g=M.g;g.st=2;ask(all(M))}},
 done:(M,ans)=>{const g=M.g,j=g.r,n=N(M),D=drvL(M,j);
  if(!g.st){g.st=1;g.turn=0;return ask([D.ord[0]])}
  if(g.st==1){if(g.turn<n-1){g.turn++;return ask([D.ord[g.turn]])}g.st=2;return ask(all(M))}
  const v={};for(const[i,a]of Object.entries(ans)){const s=String(a);if(s.endsWith('+')&&role(M)[i])g.ok[i+'_'+j]=1;s.replace('+','').split('.').forEach(x=>{if(D.cand.includes(+x))v[x]=(v[x]||0)+1})}
  const r=rng(g.x+j);g.pick[j]=r.shuf(D.cand.slice()).sort((a,b)=>(v[b]||0)-(v[a]||0)).slice(0,kOf(n)).filter(x=>v[x]);g.res[j]=g.pick[j].filter(x=>D.mis.includes(x)).length;g.st=3;pollAsk(M)},
 ev:(M,i,v)=>{if(M.g.st==3)pollEv(M,i,v)},
 next:M=>{const g=M.g;if(g.r<2){g.r++;g.st=0;g.turn=0;ask(all(M))}else trib(M)},
 ...badgeS,pts:(M,arr,A)=>share(M,arr,A,i=>LV*paidL(M,i).length),
 claims:(M,arr)=>bads(M).filter(i=>!arr.includes(i)).flatMap(i=>paidL(M,i).map(j=>({i,t:`${LM[j].n}: ${itL(drvL(M,j),j,drvL(M,j).mis[i])}`,v:LV})))};

/* ================= La chuleta ================= */
const QT=45; /* segundos para contestar cada pregunta */
const optQ=(M,show)=>{const g=M.g,q=g.qs[g.r],Q=QQ[q.i];return`<div class="qopt">${q.o.map((x,i)=>`<div${show?` class="${x==Q[2]?'ok':'no'}"`:''}><i>${'ABC'[i]}</i><span>${Q[1][x]}${show?`<span class="tiles">${all(M).filter(p=>g.an[g.r][p]==i).map(p=>tile(M,p)).join('')}</span>`:''}</span></div>`).join('')}</div>`};
const hitQ=(g,i)=>g.hit.filter(h=>h.includes(i)).length;
G.q={name:'La chuleta',corto:'Un concurso con copiones.',tag:'Quien sabe demasiado, acaba encerrado.',dur:'10 minutos',post:POSTQ,
 pasos:[['Contestad en el móvil','Seis preguntas, tres respuestas.'],['Mirad quién acierta','Sale en la tablet: cada acierto, un punto.'],['¿Y tú cómo lo sabías?','Quien sabe demasiado, al tribunal.']],
 pubInf:'Les sale marcada la respuesta buena.',
 inf:'La respuesta buena te sale con un puntito. No las aciertes todas: canta.',bue:'Contesta lo que sepas y pide explicaciones a quien acierte las difíciles.',
 start:M=>{const by=(d,n)=>take(S.used.q,people(QQ.length).filter(i=>QQ[i][3]==d),n),r=rng(seed());return{id:'q',r:0,st:0,qs:[...by(0,1),...r.shuf([...by(1,3),...by(2,2)])].map(i=>({i,o:r.shuf([0,1,2])})),hit:[],an:[],el:0,t0:null}},
 enter:M=>{M.g.el=0;M.g.t0=Date.now();ask(all(M))},pub:g=>({id:'q',r:g.r,st:g.st,qs:g.qs,hit:g.hit}),
 pause:M=>{const g=M.g;if(g.t0){g.el=el(g);g.t0=null}},resume:M=>{const g=M.g;if(!g.st&&!g.t0){g.t0=Date.now();after()}},wake:M=>{const g=M.g;if(!g.st){g.el=0;g.t0=Date.now()}},
 after:M=>{const b=app.querySelector('#tq'),g=M.g;if(!b||g.st)return;const s=()=>{if(!b.isConnected||MT()?.g!==g||g.st)return;const l=Math.max(0,1-el(g)/(QT*1000));b.style.transform=`scaleX(${l})`;if(!l)return A.force();rf=requestAnimationFrame(s)};rf=requestAnimationFrame(s)},
 table:M=>{const g=M.g,q=g.qs[g.r],Q=QQ[q.i],hd=top(`Pregunta ${g.r+1} de 6`);
  if(!g.st)return`${hd}<h1>${Q[0]}</h1>${optQ(M)}<div class="tq"><i id="tq"></i></div>${prog(M,'han contestado')}`;
  const h=g.hit[g.r];return`${hd}<p class="big">${Q[0]}</p>${optQ(M,1)}<p class="big">${Q[4]||`La buena era «${Q[1][Q[2]]}».`}</p>${h.length?note('¿Y tú cómo lo sabías?',`Que se ${h.length>1?'expliquen':'explique'} ${join(h.map(i=>nN(M,i)))}.`,'dark'):note('Nadie lo ha acertado','Ni siquiera quien llevaba la chuleta. Qué listos.','dark')}<h3>Aciertos hasta ahora</h3>${bars(M,all(M).map(i=>hitQ(g,i)))}${btn('next',g.r<5?'Siguiente pregunta':'Al tribunal','r')}`},
 phone:P=>{const g=P.C.g,q=g.qs[g.r],Q=QQ[q.i];
  if(!g.st)return P.sent!=null?mira('Contestado',`«${Q[1][q.o['ABC'.indexOf(P.sent)]]}».`):`<h2 class="preg">${Q[0]}</h2><div class="qopt">${q.o.map((x,i)=>`<button data-a="p:send:${'ABC'[i]}"><i>${'ABC'[i]}</i><span>${Q[1][x]}${isInf(P)&&x==Q[2]?'<u class="pt" title="La buena"></u>':''}</span></button>`).join('')}</div>`;
  const ok=g.hit[g.r]?.includes(P.i),t=hitQ(g,P.i);return mira(ok?'¡Bien!':'No era',`Llevas ${pl(t,'acierto','aciertos')}.`)},
 done:(M,ans)=>{const g=M.g,q=g.qs[g.r],b='ABC'[q.o.indexOf(QQ[q.i][2])];g.an[g.r]=Object.fromEntries(Object.entries(ans).map(([i,v])=>[i,'ABC'.indexOf(v)]));g.hit[g.r]=all(M).filter(i=>ans[i]==b);g.t0=null;g.st=1},
 next:M=>{const g=M.g;if(g.r<5){g.r++;g.st=0;g.el=0;g.t0=Date.now();ask(all(M))}else trib(M)},
 badge:(M,i)=>mk(hitQ(M.g,i),'n'),badgeT:'Los números son los aciertos de cada uno. Quien se quede dentro los pierde todos.',
 pts:(M,arr,A)=>all(M).map(i=>arr.includes(i)?0:hitQ(M.g,i)+(role(M)[i]?QB:A))};

/* ================= En fila ================= */
const FD=[60,50,40]; /* segundos que tarda el anillo en cada ronda */
/* números repartidos del 1 al 100 y siempre separados por tres o más */
const drvF=C=>{const r=rng(C.g.x),n=N(C),R=100-(n-1)*2;return[0,1,2].map(()=>{const s=new Set();while(s.size<n)s.add(1+r.ri(R));return r.shuf([...s].sort((a,b)=>a-b).map((v,i)=>v+i*2))})};
const pendF=(M,r=M.g.r)=>all(M).filter(i=>!M.g.said[r].includes(i)&&!M.g.out[r].includes(i));
const fallF=(g,r)=>g.ev[r].filter(e=>e.sk.length).length,invF=(g,i)=>g.ev.flat().filter(e=>e.sk.length&&(e.by==i||e.sk.includes(i))).length;
/* El anillo no lleva marcas a propósito: hay que calcular a ojo, y así un despiste y una trampa se parecen. Sin anillo solo se ve el último número */
const ringF=M=>{const g=M.g,C=2*Math.PI*50,p=Math.min(1,el(g)/(FD[g.r]*1000)),X=drvF(M)[g.r],s=g.said[g.r],t=s.length?Math.max(...s.map(i=>X[i])):'';
 return`<svg viewBox="0 0 120 120" role="img" aria-label="${g.an?'Un anillo que se va llenando del 1 al 100':'El último número que se ha dicho'}"><circle cx="60" cy="60" r="50" fill="${g.an?'none':CR}" stroke="${CR}" stroke-width="16"/>${g.an?`<circle id="arc" cx="60" cy="60" r="50" fill="none" stroke="${RD}" stroke-width="16" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(1-p)).toFixed(2)}" transform="rotate(-90 60 60)"/>`:''}<text x="60" y="${t===''&&!g.an?66:73}" text-anchor="middle" font-family="Alfa Slab One,Rockwell,serif" font-size="${t===''&&!g.an?15:36}" fill="${K}">${t===''&&!g.an?'Del 1 al 100':t}</text></svg>`};
const banF=M=>{const g=M.g,X=drvF(M)[g.r],e=g.ev[g.r].at(-1);
 if(!e)return`<div class="ev">${g.t0||!g.an?'Silencio. Quien crea que le toca, que pulse y lo diga.':'En pausa.'}</div>`;
 if(!e.sk.length)return`<div class="ev"><b>${nm(M,e.by)}: el ${X[e.by]}</b>En orden.${g.t0||!g.an?'':' En pausa.'}</div>`;
 return`<div class="ev bad"><b>¡${nm(M,e.by)} se ha colado con el ${X[e.by]}!</b>${e.sk.length>1?'Tenían':'Tenía'} menos ${join(e.sk.map(j=>`${nN(M,j)} (${X[j]})`))}. En esta ronda ya no ${e.sk.length>1?'hablan':'habla'}.${g.wait?' Seguimos enseguida.':''}</div>`};
const evF=(M,r)=>{const g=M.g,X=drvF(M)[r];return g.ev[r].filter(e=>e.sk.length).map(e=>e.by<0?`Se llenó el anillo sin que hablara${e.sk.length>1?'n':''} ${join(e.sk.map(j=>`${nN(M,j)} (${X[j]})`))}.`:`${cap(nN(M,e.by))} dijo el ${X[e.by]} y se saltó ${join(e.sk.map(j=>`${aN(M,j)} (${X[j]})`))}.`)};
const finF=M=>{const g=M.g;g.el=el(g);g.t0=null;g.wait=0;g.st=2;M.a=null};
function sayF(M,i){
 const g=M.g,r=g.r,X=drvF(M)[r];if(g.st!=1||!pendF(M).includes(i))return;
 const now=el(g),low=pendF(M).filter(j=>X[j]<X[i]);g.said[r].push(i);g.out[r].push(...low);g.ev[r].push({by:i,sk:low});
 if(low.length){if(g.an){g.el=now;g.t0=null;g.wait=Date.now()+4500}beep(300)}else beep(700,.06);
 if(!pendF(M).length)finF(M);
}
G.f={name:'En fila',corto:'Del 1 al 100 y en silencio.',tag:'Del 1 al 100 y sin hablar. Con listillos en la cola.',dur:'10 minutos',post:POSTF,
 pasos:[['Mirad vuestro número','Del 1 al 100, en el móvil.'],['Decidlos en orden','De menor a mayor, sin hablar ni haceros señas.'],['Pulsad cuando os toque','Con un anillo que se va llenando, o a ojo.']],
 pubInf:'Tienen que provocar algún fallo: colarse o callarse para que se los salten.',
 inf:'Líala al menos una vez: cuélate o deja que te salten, y por poco. Si no, no cobras.',bue:'Clava tu número y fíjate en quién se cuela y por cuánto.',
 modos:['Con anillo','Sin anillo, a ojo'],
 start:(M,m)=>({id:'f',an:m?0:1,x:seed(),r:0,st:0,rdy:0,said:[[],[],[]],out:[[],[],[]],ev:[[],[],[]],el:0,t0:null,wait:0}),
 enter:M=>ask(all(M)),pub:g=>({id:'f',an:g.an,x:g.x,r:g.r,st:g.st,said:g.said[g.r],out:g.out[g.r],rdy:g.rdy}),
 pause:M=>{const g=M.g;if(g.an&&g.st==1&&(g.t0||g.wait)){g.el=el(g);g.t0=null;g.wait=0;save();draw(true)}},wake:M=>{const g=M.g;if(g.an&&g.st==1){g.t0=null;g.wait=0}},
 after:M=>{const g=M.g;if(g.st!=1||!g.an)return;const arc=app.querySelector('#arc'),C=2*Math.PI*50,D=FD[g.r]*1000;
  const s=()=>{if(MT()?.g!==g||g.st!=1||!arc?.isConnected)return;if(g.wait&&Date.now()>=g.wait){g.wait=0;g.t0=Date.now();return up()}if(!g.t0&&!g.wait)return;const e=el(g);arc.setAttribute('stroke-dashoffset',(C*(1-Math.min(1,e/D))).toFixed(2));
   if(e>=D){const p=pendF(M);if(p.length){g.out[g.r].push(...p);g.ev[g.r].push({by:-1,sk:p})}beep();finF(M);return upTop()}rf=requestAnimationFrame(s)};rf=requestAnimationFrame(s)},
 table:M=>{const g=M.g,r=g.r,X=drvF(M)[r],hd=top(`Ronda ${r+1} de 3`);
  if(!g.st)return`${hd}<h1>${(g.an?['Con calma','Más deprisa','A toda mecha']:['A ojo','Otra vez, a ojo','La última'])[r]}</h1><p class="big">Cada uno tiene en el móvil un número del 1 al 100. ${g.an?`El anillo va del 1 al 100 en ${FD[r]} segundos. Cuando creáis que ha llegado a vuestro número, pulsad y decidlo en voz alta.`:'Hay que decirlos en orden, de menor a mayor. Cuando creáis que os toca, pulsad y decidlo en voz alta.'}</p>${g.rdy?`<p class="big">Listos todos. Ni palabras ni señas.</p>${btn('x:go',g.an?'Que empiece el anillo':'¡Empezamos!','r')}`:prog(M,'han visto su número')}`;
  if(g.st==1)return`${hd}<div class="fila"><div class="ring">${ringF(M)}</div><div>${banF(M)}${g.t0||g.wait||!g.an?'':btn('x:seguir','Seguir','r')}${all(M).filter(i=>noPh(M,i)&&pendF(M).includes(i)).map(i=>btn('x:di:'+i,`Sin móvil: ${nm(M,i)} dice su número`,'alt sm')).join('')}${sus(M,{badge:i=>g.said[r].includes(i)?mk(X[i],'n'):g.out[r].includes(i)?mk(X[i]):'',cls:i=>g.said[r].includes(i)?'done':g.out[r].includes(i)?'out':''})}${g.an&&g.t0?lnk('x:pausa','Pausa'):''}</div></div>`;
  const f=fallF(g,r),ev=evF(M,r);return`${hd}<p class="who ${f?'bad':''}">${f?(f==1?'Un fallo':cap(num(f))+' fallos'):'¡Ni un fallo!'}</p>${ev.length?note('Lo que ha pasado',ev.join('<br>')):''}<h3>La fila, en orden</h3><ol class="rank">${all(M).sort((a,b)=>X[a]-X[b]).map(i=>{const e=g.ev[r].find(e=>e.by==i&&e.sk.length),o=g.ev[r].find(e=>e.sk.includes(i));return`<li${o||e?' class="ko"':''}><b>${X[i]}</b><span>${nm(M,i)}<small>${o?(o.by<0?'No lo dijo a tiempo':`Se le coló ${nN(M,o.by)}`):e?'Se coló':'En orden'}</small></span></li>`}).join('')}</ol>${note('¿Despiste o infiltrado?','Cada infiltrado tiene que estar metido en algún fallo. Mirad por cuánto se coló cada uno… y cuánto tardó el que se calló.','dark')}${btn('next',r<2?'Siguiente ronda':'Al tribunal','r')}`},
 phone:P=>{const g=P.C.g,X=drvF(P.C)[g.r],x=X[P.i],m=mates(P),co=note('Recuerda',isInf(P)?(m.length?m.map(i=>`${nm(P.C,i)}: el ${X[i]}`).join('<br>')+'<br>':'')+'Líala una vez, y por poco.':'Solo tu número, en voz alta.<br>Ni palabras ni señas.');
  if(!g.st)return P.sent!=null||g.rdy&&P.L.open?`<p class="big">Tu número</p><p class="bignum">${x}</p>${co}<p class="big sub">No lo digas todavía. Espera a que empiece la ronda.</p>`:P.L.open?`<p class="big">Ronda ${g.r+1}. Tu número</p><p class="bignum">${x}</p>${co}${visto(P,'Lo tengo')}`:tapa(`Ronda ${g.r+1}. Tu número está aquí.`,'Verlo');
  if(g.st==1)return g.said.includes(P.i)||P.sent!=null&&!g.out.includes(P.i)?mira('Dicho',`Tu número era el ${x}.`):g.out.includes(P.i)?mira('Te han saltado',`Tenías el ${x}. En esta ronda ya no hablas.`):`<p class="bignum">${x}</p><button class="ya" data-a="p:send:1">¡Ahora!</button><p class="big sub">${g.an?'Pulsa cuando el anillo llegue a tu número':'Pulsa cuando creas que te toca'}, y dilo en voz alta.</p>${co}`;
  return mira('Mira la tablet','A ver quién se ha colado.')},
 act:(M,w,i)=>{const g=M.g;if(w=='go'){sound();g.st=1;g.rdy=0;g.el=0;g.wait=0;g.t0=Date.now();ask(all(M),true)}else if(w=='seguir'){g.t0=Date.now();g.wait=0}else if(w=='pausa'){G.f.pause(M);return false}else if(w=='di'){M.ans[i]=1;sayF(M,i)}},
 done:M=>{M.g.rdy=1},ev:(M,i)=>{if(M.g.st==1)sayF(M,i)},
 next:M=>{const g=M.g;if(g.r<2){g.r++;g.st=0;g.rdy=0;g.el=0;g.t0=null;g.wait=0;ask(all(M))}else trib(M)},
 badge:(M,i)=>mk(invF(M.g,i)),badgeT:'Los números rojos son los fallos en los que ha estado metido cada uno.',
 recap:M=>note('Los fallos',[0,1,2].map(r=>`Ronda ${r+1}: ${evF(M,r).join(' ')||'ni uno.'}`).join('<br>')),
 pts:(M,arr,A)=>share(M,arr,A,i=>invF(M.g,i)?FB:0)};
