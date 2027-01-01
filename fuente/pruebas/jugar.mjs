/* Partidas completas: una tablet y varios móviles a la vez contra la base de mentira.
   Uso: node jugar.mjs [n jugadores] [sin móvil] [fotos 0/1] [semilla] [juegos] */
import{nav,letras}from'./navegador.mjs';import fs from'fs';
import{server,stats,peek,kill,down}from'./servidor.mjs';
const[,,n=6,np=0,fotos=0,sem=1,orden='sclqf']=process.argv,NN=+n,NP=+np,PORT=9600+Math.floor(Math.random()*300);
let a=+sem*7919;const R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=v=>v[Math.floor(R()*v.length)];
await new Promise(r=>server.listen(PORT,r));
const U=`http://localhost:${PORT}/prueba.html`,errs=[],sleep=ms=>new Promise(r=>setTimeout(r,ms));
const{b,c}=await nav({viewport:process.env.VERTICAL?{width:800,height:1180}:{width:1180,height:820},deviceScaleFactor:1});
const init=`window.__DB='http://localhost:${PORT}'`;
const watch=(p,w)=>{p.on('pageerror',e=>errs.push(w+': '+e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/Failed to load resource|ERR_|vibrate/.test(m.text()))errs.push(w+' consola: '+m.text())})};
await c.addInitScript(init);const T=await c.newPage();watch(T,'tablet');
const phones=[];for(let i=0;i<NN-NP;i++){const x=await b.newContext({viewport:{width:process.env.LARGO?360:390,height:780},deviceScaleFactor:1,hasTouch:true,isMobile:true});await letras(x);await x.addInitScript(init);const p=await x.newPage();watch(p,'móvil '+i);phones.push(p)}
const ancho=async(p,f)=>{const o=await p.evaluate(()=>{const W=document.documentElement.clientWidth,m=[...document.querySelectorAll('#app *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>W+1});return m.length?m.slice(0,2).map(e=>e.className+' '+e.textContent.slice(0,30)).join(' | '):''});if(o)errs.push('se sale: '+f+' '+o)};
const foto=async(p,f)=>{await ancho(p,f);if(+fotos){fs.mkdirSync('/tmp/fotos',{recursive:true});await p.screenshot({path:`/tmp/fotos/${f}.png`,fullPage:true})}};
const txt=p=>p.evaluate(()=>document.getElementById('app').innerText),has=(p,s)=>p.evaluate(s=>!!document.querySelector(s),s);
const click=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.disabled)return false;e.click();return true},s);
const until=async(f,ms,what)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await sleep(60)}errs.push('no llega: '+what+' | '+(await txt(T)).slice(0,160).replace(/\n/g,' / '));return false};
const St=()=>T.evaluate(()=>{const M=window.__S().M;return M&&{s:M.s,id:M.g?.id,r:M.g?.r,st:M.g?.st,t:M.g?.turn,rdy:M.g?.rdy,ak:M.a?.k,need:M.a?.need,ans:Object.keys(M.ans||{}).length,pts:M.pts,last:M.last,arr:M.arr,hist:M.hist,fin:M.fin,role:M.p.length?window.__role(M):[],t0:!!M.g?.t0,mx:M.mx}});
/* un jugador cualquiera: mira su pantalla y hace lo que toque */
async function act(p,w,scope=''){
 return p.evaluate(([rnd,rnd2,scope])=>{
  const q=s=>[...document.querySelectorAll(scope+s)].filter(e=>!e.disabled),pk=(v,r=rnd)=>v[Math.floor(r*v.length)];let e;
  if((e=q('[data-a="pasa"]')[0])){e.click();return'pasa'}
  if(q('.pad').length){const P=document.querySelector('.pad'),b=P.getBoundingClientRect(),ev=(t,x,y)=>P.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,clientX:b.left+x*b.width,clientY:b.top+y*b.height}));if(!window.__L().dr){for(let k=0;k<3;k++){ev('pointerdown',.2+k*.2,.2);for(let i=0;i<26;i++)ev('pointermove',.2+k*.2+.18*Math.sin(i/3+k),.2+i/26*.6);ev('pointerup',.5,.8)}return'dibuja'}q('[data-a="p:g:dib"]')[0].click();return'envía dibujo'}
  if((e=q('#pal')[0])){e.value=pk(['agua','noche','ruido','abuela','piedra','verde']);q('[data-a="p:g:pal"]')[0].click();return'palabra'}
  if((e=q('.tapa [data-a="p:open"]')[0])){e.click();return'abre'}
  if((e=q('[data-a^="p:g:ch:"]')).length){pk(e).click();return'elige detalle'}
  if(q('.bignum').length&&q('.ya').length)return'anillo';
  const tog=q('[data-a^="p:tog:"]');if(tog.length){const on=tog.filter(x=>x.getAttribute('aria-pressed')=='true'),send=q('[data-a="p:g:caza"]')[0]||(on.length?q('[data-a="p:vote"]')[0]:null);if(send&&(q('[data-a="p:g:caza"]').length||rnd2<.45)){const cl=q('[data-a="p:g:cl"][aria-pressed="false"]')[0];if(cl&&rnd<.7){cl.click();return'cumplida'}send.click();return'vota'}const off=tog.filter(x=>x.getAttribute('aria-pressed')!='true');pk(off).click();return'marca'}
  const s=q('[data-a^="p:send:"]');if(s.length){pk(s).click();return'contesta'}
  return''},[R(),R(),scope]);
}
errs.push=function(x){console.log('  ✗',x);return Array.prototype.push.call(this,x)};
const t0=Date.now(),log=(...x)=>console.log(((Date.now()-t0)/1000).toFixed(1)+'s',...x);
await T.goto(U);await T.waitForSelector('[data-a="new"]');await foto(T,'t00_inicio');await click(T,'[data-a="new"]');await until(()=>has(T,'.code'),8000,'sala');
const code=(await T.textContent('.code')).trim();log('sala',code);
const NAMES=process.env.LARGO?['Maricarmen Luz','Wenceslao José','Mª Encarnación','Francisco Jav.','Guillermina M.','WWWWWWWWWWWWWW','Inmaculada Con','Bartolomé Luis','Purificación G','Hermenegildo X','Ana','Maximiliano Q.']:['Lola','Paco','','Maricarmen','Ñoño','','Ana','Luis','','Tere','Juan','Mar'];
await Promise.all(phones.map(async(p,i)=>{await sleep(i*130);await p.goto(U+'#'+code);await p.waitForSelector('[data-a^="iam:"]',{timeout:9000});if(i==0)await foto(p,'m01_quien');if(NAMES[i])await p.fill('#nom',NAMES[i]);for(let k=0,bien=0;k<20&&bien<2;k++){const ok=await p.evaluate(i=>{const v=[...document.querySelectorAll('[data-a^="iam:"]')].filter(e=>!e.disabled);if(!v.length)return false;v[i%v.length].click();return true},Math.floor(R()*12));bien=ok?0:bien+1;await sleep(900)}}));
await until(async()=>(await T.evaluate(()=>window.__S().M.in.length))==NN-NP,15000,'todos dentro');
for(let k=0;k<NP;k++)await T.evaluate(()=>{const v=[...document.querySelectorAll('[data-a^="seat:"][aria-pressed="false"]')];v[v.length-1].click()});
await sleep(300);await foto(T,'t01_sala');await foto(phones[0],'m02_dentro');
await click(T,'[data-a="deal"]');await until(async()=>(await St()).s=='role',3000,'reparto');
let shots=new Set;const shot=async(p,k)=>{if(!shots.has(k)){shots.add(k);await foto(p,k)}};
/* que cada móvil esté en la misma partida y que su bando sea el que dice la tablet */
await sleep(500);
const mp=await T.evaluate(()=>window.__S().M.p),idx=await Promise.all(phones.map(async p=>mp.indexOf(await p.evaluate(()=>window.__S().me.ci))));if(idx.includes(-1))errs.push('un móvil no está en la partida');
async function everyone(stop,ms,what){
 const t=Date.now();while(Date.now()-t<ms){
  if(await stop())return true;
  const s=await St();
  await Promise.all(phones.map(async(p,i)=>{if(R()<.75){const w=await act(p,'m'+i);if(w){const inf=s.role[idx[i]];await sleep(30);await shot(p,`m_${s.id||s.s}_${s.s=='play'?s.r+'_'+s.st:''}_${inf?'inf':'casa'}_${w}`)}}}));
  /* quien no tiene móvil contesta en la tablet */
  if(s.id=='l'&&s.st==1&&s.need&&!idx.includes(s.need[0])){await shot(T,'t_l_turno_sinmovil');await click(T,'[data-a="force"]')}
  const e=await T.evaluate(()=>{const x=document.querySelector('[data-a^="emb:"]');if(!x)return 0;x.click();return 1});
  if(e){await shot(T,'t_sinmovil');for(let k=0;k<14&&await T.evaluate(()=>window.__S().scr=='emb');k++){await act(T,'t','.tapaemb ');await sleep(15)}if(await T.evaluate(()=>window.__S().scr=='emb')){errs.push('atascado sin móvil: '+(await txt(T)).slice(0,200));await click(T,'[data-a="unemb"]')}}
  await sleep(40);
 }const fa=await T.evaluate(()=>{const M=window.__S().M;return M.a?M.a.need.filter(i=>M.ans[i]==null):[]});for(const i of fa){const k=idx.indexOf(i);console.log('  falta',i,k<0?'(sin móvil)':JSON.stringify((await txt(phones[k])).slice(0,160)),k<0?'':JSON.stringify(await phones[k].evaluate(()=>({me:window.__S().me,scr:window.__S().scr,L:window.__L(),q:[...window.__net.q.keys()],j:window.__net.room?.j,r:window.__net.room?.r,v:window.__net.room?.v?.slice(0,160)}))))}errs.push('no llega: '+what+' | '+JSON.stringify(await St())+' | '+(await txt(T)).slice(0,140).replace(/\n/g,' / '));return false}
await everyone(async()=>(await St()).s=='menu',15000,'menú');await foto(T,'t02_menu');
/* todos los móviles saben su bando */
await sleep(600);
for(let i=0;i<phones.length;i++){await click(phones[i],'[data-a="p:bando"]');const t=await txt(phones[i]),s=await St();if(s.role[idx[i]]!=(/Eres infiltrado/.test(t)?1:0))errs.push('bando distinto en el móvil '+i);if(!+fotos||i>3);else await foto(phones[i],'m03_bando_'+(s.role[idx[i]]?'inf':'casa'));await click(phones[i],'[data-a="p:bando"]')}
let total=Array(NN).fill(0);
for(const id of orden){
 log('juego',id);await click(T,`[data-a="pick:${id}"]`);await sleep(350);await foto(T,`t_${id}_0inicio`);await shot(phones[0],`m_${id}_inicio`);
 const t=Date.now(),sinAnillo=id=='f'&&R()<.5;await click(T,id=='f'?`[data-a="begin:${sinAnillo?1:0}"]`:'[data-a="begin"]');
 while(Date.now()-t<240000){
  const s=await St();if(s.s=='trib'||s.s=='cut')break;
  await shot(T,`t_${id}_${s.r}_${s.st}`);
  if(id=='f'&&s.st==0&&s.rdy){await shot(T,`t_f_${s.r}_lista`);await click(T,'[data-a="x:go"]');await sleep(300);continue}
  if(id=='f'&&s.st==1){/* cada uno pulsa más o menos cuando toca */
   const D=[14,12,10][s.r]*1000,st=Date.now();const nums=await T.evaluate(()=>window.__drv.f(window.__S().M)[window.__S().M.g.r]);const jit=nums.map(x=>Math.max(1,x+(R()-.5)*14));let foto1=0;
   while(Date.now()-st<D+40000){const z=await St();if(z.st!=1)break;
    const pos=await T.evaluate(D=>{const g=window.__S().M.g;return g.an?100*(g.el+(g.t0?Date.now()-g.t0:0))/D:-1},D);const now=pos<0?100*(Date.now()-st)/D:pos;
    for(let i=0;i<phones.length;i++)if(jit[idx[i]]<=now)await click(phones[i],'.ya');
    await T.evaluate(([jit,now])=>{for(const b of document.querySelectorAll('[data-a^="x:di:"]')){const i=+b.dataset.a.split(':')[2];if(jit[i]<=now){b.click();break}}},[jit,now]);
    if(now>45&&!foto1){foto1=1;await shot(T,`t_f_${s.r}_mitad`);await shot(phones[0],'m_f_anillo');for(let i=0;i<phones.length;i++)if(z.role[idx[i]])await shot(phones[i],'m_f_anillo_inf')}
    if(z.t0===false&&pos>=0&&(await has(T,'[data-a="x:seguir"]')))await click(T,'[data-a="x:seguir"]');
    await sleep(60)}
   continue}
  /* botón de seguir: cuando han contestado todos, o cuando no se espera a nadie */
  const nx=await has(T,'[data-a="next"]');
  if(nx&&(!s.need||s.ans>=s.need.length)){await sleep(60);await shot(T,`t_${id}_${s.r}_${s.st}_lleno`);await shot(phones[1],`m_${id}_${s.r}_${s.st}_espera`);await click(T,'[data-a="next"]');await sleep(120);continue}
  const k=[s.s,s.r,s.st,s.t,s.ak].join();await everyone(async()=>{const z=await St();return[z.s,z.r,z.st,z.t,z.ak].join()!=k||(z.need&&z.ans>=z.need.length&&await has(T,'[data-a="next"]'))},25000,`${id} ${k}`);
 }
 let s=await St();await sleep(200);if(s.s=='trib'){await foto(T,`t_${id}_trib`);await everyone(async()=>(await St()).s=='cut',25000,'votos '+id)}
 s=await St();await sleep(150);await foto(T,`t_${id}_cut`);await shot(phones[0],`m_${id}_cut`);
 /* las cuentas, hechas aparte */
 const ch=await T.evaluate(id=>{const M=window.__S().M,r=window.__role(M),A=M.arr.filter(i=>r[i]).length,d=window.__drv,V={s:3,c:3,l:2,q:1,f:3};return{exp:M.p.map((_,i)=>M.arr.includes(i)?0:id=='q'?d.hitQ(M.g,i)+(r[i]?V.q:A):r[i]?(id=='l'?V.l*d.paidL(M,i).length:id=='f'?(d.invF(M.g,i)?V.f:0):V[id]):1+A),last:M.last,pts:M.pts,A,c:M.hist.at(-1).c,mx:M.hist.at(-1).mx,arr:M.arr,k:d.kOf(M.p.length)}},id);
 if(JSON.stringify(ch.exp)!=JSON.stringify(ch.last))errs.push(`puntos ${id}: ${ch.exp} / ${ch.last}`);total=total.map((x,i)=>x+ch.last[i]);if(JSON.stringify(total)!=JSON.stringify(ch.pts))errs.push(`suma ${id}: ${total} / ${ch.pts}`);if(ch.A!=ch.c||ch.arr.length>ch.mx)errs.push('encerrados '+id);
 log(id,'encerrados',ch.arr.length,'eran',ch.c,'puntos',ch.last.join(' '));
 const ph=await txt(phones[0]);if(!ph.includes(String(ch.pts[idx[0]])))errs.push('el móvil no ve sus puntos en '+id);
 if(ch.c==ch.k){log('todos pillados: bandos nuevos');await click(T,'[data-a="repart"]');await sleep(250);await shot(T,'t_repart');if((await St()).s=='fin'){await foto(T,'t_informe_nuevos');await click(T,'[data-a="redeal"]')}await everyone(async()=>(await St()).s=='menu',15000,'menú tras bandos nuevos')}
 else await click(T,'[data-a="tomenu"]');
 await sleep(250);
}
await foto(T,'t03_menu_pizarra');await click(T,'[data-a="fin"]');await sleep(300);
if((await St()).fin==0){await foto(T,'t04_apuesta');await everyone(async()=>(await St()).fin==1,20000,'apuesta')}
await sleep(300);await foto(T,'t05_descubre');const cl=await has(T,'[data-a="clm:0"]');if(cl){const p0=(await St()).pts.join();await click(T,'[data-a="clm:0"]');const p1=(await St()).pts.join();if(p0==p1)errs.push('quitar misión no cambia puntos');await click(T,'[data-a="clm:0"]');if((await St()).pts.join()!=p0)errs.push('devolver misión no cuadra')}
await click(T,'[data-a="finn"]');await sleep(400);await foto(T,'t06_puntos');await foto(phones[0],'m_final');
log('final',(await St()).pts.join(' '));
/* otra partida con los mismos y cerrar */
await click(T,'[data-a="rematch"]');await sleep(500);const s2=await St();if(s2.s!='role'||s2.pts.some(Boolean)||s2.pts.length!=NN)errs.push('otra partida '+JSON.stringify(s2));await everyone(async()=>(await St()).s=='menu',15000,'menú de la segunda');
await click(T,'[data-a="tmenu"]');await sleep(100);await foto(T,'t07_menu');await click(T,'[data-a="quit2"]');await sleep(100);await click(T,'[data-a="quitok"]');await sleep(700);
if(Object.keys(peek().salas||{}).length)errs.push('la sala sigue en la base');const fin=await txt(phones[0]);if(!/terminada/i.test(fin))errs.push('el móvil no se entera del final: '+fin.slice(0,80));await foto(phones[0],'m_cerrada');
log('escrituras',stats.w,'rechazadas',stats.deny.length,stats.deny.slice(0,4),'mayor v',stats.maxv,'bajado',Math.round(stats.bytes/1024)+' KB','preguntas previas',stats.pre||0);
if(stats.deny.length)errs.push('la base rechaza escrituras');if(stats.maxv>2700)errs.push('v muy largo');
console.log('ERRORES',JSON.stringify(errs,null,1));await b.close();process.exit(errs.length?1:0);
