/* Dibujar con el dedo de verdad (toques del sistema, no eventos inventados) y ver el garabato en la tablet */
import{nav,letras}from'./navegador.mjs';import{server}from'./servidor.mjs';
const PORT=9980;await new Promise(r=>server.listen(PORT,r));const U=`http://localhost:${PORT}/prueba.html`,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const{b,c}=await nav({viewport:{width:1180,height:820}});const init=`window.__DB='http://localhost:${PORT}'`;await c.addInitScript(init);const T=await c.newPage();
const click=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.disabled)return false;e.click();return true},s),S=()=>T.evaluate(()=>{const M=window.__S().M;return{s:M.s,g:M.g&&{r:M.g.r,st:M.g.st,f:M.g.t!=null?window.__drv.s(M)[M.g.r].f:null},a:M.a}});
await T.goto(U);await click(T,'[data-a="new"]');await T.waitForSelector('.code');const code=(await T.textContent('.code')).trim(),P=[];
for(let i=0;i<3;i++){const x=await b.newContext({viewport:{width:390,height:740},hasTouch:true,isMobile:true,deviceScaleFactor:2});await letras(x);await x.addInitScript(init);const p=await x.newPage();await p.goto(U+'#'+code);await p.waitForSelector('[data-a="iam:'+i+'"]');await click(p,'[data-a="iam:'+i+'"]');P.push([p,await x.newCDPSession(p)])}
await sleep(500);await click(T,'[data-a="deal"]');
const all=async f=>{for(const[p,d]of P)await f(p,d)};
await sleep(400);await all(async p=>{await click(p,'.tapa [data-a="p:open"]');await sleep(50);await click(p,'[data-a="p:send:1"]')});await sleep(1500);await click(T,'[data-a="pick:s"]');await sleep(200);await click(T,'[data-a="begin"]');
for(let n=0;n<14;n++){await sleep(500);const s=await S();if(s.s!='play')break;
 if(s.g.st==0){await all(async p=>{await click(p,'.tapa [data-a="p:open"]')});await sleep(200);
  if(s.g.f==1){let k=0;await all(async(p,d)=>{const r=await p.evaluate(()=>{const r=document.querySelector('.pad').getBoundingClientRect();return[r.left,r.top,r.width,scrollY]});const at=(x,y)=>[{x:r[0]+x*r[2],y:r[1]+y*r[2]}];
    /* una cara: círculo, dos ojos y la sonrisa */
    const st=async v=>{await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at(...v[0])});for(const q of v.slice(1))await d.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:at(...q)});await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
    await st([...Array(37).keys()].map(i=>[.5+.36*Math.cos(i/36*6.283),.5+.36*Math.sin(i/36*6.283)]));await st([[.38,.4],[.385,.405]]);await st([[.62,.4],[.625,.405]]);await st([...Array(15).keys()].map(i=>[.34+.32*i/14,.6+.12*Math.sin(i/14*3.1416)*(k?1:-1)+(k?0:.08)]));
    const sy=await p.evaluate(()=>scrollY);if(sy!=r[3])console.log('✗ la página se mueve al dibujar');await p.screenshot({path:`/tmp/dib_m${k++}.png`});await click(p,'[data-a="p:g:dib"]')});await sleep(1500);await T.screenshot({path:'/tmp/dib_t.png'});console.log('trazos',await T.evaluate(()=>window.__S().M.g.give[window.__S().M.g.r]?.[0]?.length),'letras');break}
  if(s.g.f==2)await all(async p=>{await p.fill('#pal','prueba');await click(p,'[data-a="p:g:pal"]')});else await all(async p=>click(p,'[data-a="p:send:1"]'))}
 else await click(T,'[data-a="next"]')}
await b.close();process.exit(0);
