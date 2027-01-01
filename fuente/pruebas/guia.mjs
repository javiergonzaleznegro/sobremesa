/* Todas las páginas de las explicaciones, en móvil y en tablet: que se pinten, que no se salgan y que no haya fallos */
import{nav}from'./navegador.mjs';import fs from'fs';import{server}from'./servidor.mjs';
const PORT=9950;await new Promise(r=>server.listen(PORT,r));const errs=[];fs.rmSync('/tmp/guia',{recursive:true,force:true});fs.mkdirSync('/tmp/guia',{recursive:true});
for(const[n,w,h]of[['m',390,800],['t',1180,820]]){
 const{b,c}=await nav({viewport:{width:w,height:h},deviceScaleFactor:1});await c.addInitScript(`window.__DB='http://localhost:${PORT}'`);const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));
 await p.goto(`http://localhost:${PORT}/index.html`);await p.waitForSelector('[data-a="guia:p"]');
 for(const id of process.argv[2]||'psclqf'){await p.evaluate(id=>document.querySelector(`[data-a="guia:${id}"]`).click(),id);
  for(let k=0;k<30;k++){await p.waitForTimeout(40);const o=await p.evaluate(()=>{const W=document.documentElement.clientWidth,bad=[...document.querySelectorAll('.guia *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1)}).length,cut=[...document.querySelectorAll('.pant>div')].filter(e=>e.scrollWidth>e.clientWidth+2).length,t=document.querySelector('.guia section').innerText;return{bad,cut,und:/undefined|NaN|null|\[object/.test(t),h:document.querySelector('.guia section').scrollHeight}});
   if(o.bad||o.cut||o.und)errs.push(`${n} ${id}${k+1} ${JSON.stringify(o)}`);await p.screenshot({path:`/tmp/guia/${n}_${id}${String(k+1).padStart(2,'0')}.png`,fullPage:true});
   const nx=await p.evaluate(()=>{const e=document.querySelector('[data-a="gp:1"]');if(!e)return false;e.click();return true});if(!nx)break}
  await p.evaluate(()=>document.querySelector('[data-a="gend"]').click());await p.waitForTimeout(40)}
 await b.close()}
console.log('ERRORES',JSON.stringify(errs,null,1),fs.readdirSync('/tmp/guia').length,'páginas');process.exit(0);
