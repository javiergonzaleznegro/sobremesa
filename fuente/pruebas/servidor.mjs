/* Firebase de mentira para las pruebas: lo justo de su API REST (leer, escribir y escuchar) con las reglas de verdad.
   También sirve la app en /. Uso: node servidor.mjs [puerto] */
import http from 'http';import fs from 'fs';import path from 'path';import{createRequire}from'module';
const here=path.dirname(new URL(import.meta.url).pathname),root=path.join(here,'../..');
const req=createRequire(process.env.TARGARYEN||'/home/claude/rtdb/');const targ=req('targaryen'); /* npm i targaryen@3 */
const rules=JSON.parse(fs.readFileSync(path.join(here,'../reglas.json'),'utf8'));
let db={};const subs=new Set();export const stats={w:0,deny:[],maxv:0,bytes:0,down:false};
const keys=p=>p.split('/').filter(Boolean).map(decodeURIComponent);
const get=p=>keys(p).reduce((o,k)=>o==null?null:o[k]??null,db);
/* como el de verdad: un objeto con claves 0,1,2… se devuelve como lista */
const conv=o=>{if(!o||typeof o!='object')return o;const k=Object.keys(o);if(!k.length)return null;const r={};k.forEach(x=>r[x]=conv(o[x]));if(k.every(x=>/^\d+$/.test(x))){const m=Math.max(...k.map(Number));if(k.length>m/2){const a=[];for(let i=0;i<=m;i++)a.push(r[i]??null);return a}}return r};
const clean=o=>{if(!o||typeof o!='object')return o;for(const k in o){o[k]=clean(o[k]);if(o[k]==null)delete o[k]}return Object.keys(o).length?o:null};
const ts=o=>o&&typeof o=='object'?('.sv'in o?Date.now():Object.fromEntries(Object.entries(o).map(([k,v])=>[k,ts(v)]))):o;
function set(p,v){const k=keys(p);let o=db;for(const x of k.slice(0,-1))o=o[x]&&typeof o[x]=='object'?o[x]:(o[x]={});if(v==null)delete o[k.at(-1)];else o[k.at(-1)]=v;db=clean(db)||{}}
function allowed(p,v){const now=Date.now();return targ.database(rules,JSON.parse(JSON.stringify(db)),now).as(null).write('/'+keys(p).join('/'),v,undefined,now).allowed}
const tell=(s,path,data)=>{const m=`event: put\ndata: ${JSON.stringify({path,data:conv(data)})}\n\n`;stats.bytes+=m.length;/* con retraso, pero siempre en orden, como el de verdad */s.at=Math.max((s.at||0)+1,Date.now()+20+Math.random()*120);setTimeout(()=>{if(subs.has(s))s.res.write(m)},s.at-Date.now())};
export const server=http.createServer((q,r)=>{
 const u=new URL(q.url,'http://x');r.setHeader('Access-Control-Allow-Origin','*');
 if(q.method=='OPTIONS'){stats.pre=(stats.pre||0)+1;r.setHeader('Access-Control-Allow-Methods','*');return r.end()}
 if(!u.pathname.endsWith('.json')){let f=u.pathname=='/'||u.pathname=='/prueba.html'?'/index.html':u.pathname;const a=path.join(root,path.normalize(f));if(!a.startsWith(root)||!fs.existsSync(a)){r.statusCode=404;return r.end()}r.setHeader('Content-Type',{'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json'}[path.extname(a)]||'application/octet-stream');let c=fs.readFileSync(a);if(u.pathname=='/prueba.html'){/* igual, pero deprisa y con una ventana al estado */let h=c.toString().replace('FD=[60,50,40]','FD=[14,12,10]').replace('Date.now()+4500','Date.now()+900').replace('\nboot();\n','\nwindow.__S=()=>S;window.__L=()=>L;window.__role=C=>role(C);window.__drv={s:drvS,c:drvC,l:drvL,f:drvF,QQ,hitQ,invF,paidL,kOf,votes,most};window.__net=Net;\nboot();\n');c=h}return r.end(c)}
 const p=u.pathname.replace(/\.json$/,'');
 if(stats.down){r.statusCode=503;return r.end('{}')}
 if((q.headers.accept||'').includes('text/event-stream')){r.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});const s={p:keys(p),res:r};subs.add(s);q.on('close',()=>subs.delete(s));const m=`event: put\ndata: ${JSON.stringify({path:'/',data:conv(get(p))})}\n\n`;stats.bytes+=m.length;r.write(m);return}
 const met=u.searchParams.get('x-http-method-override')||q.method;let b='';q.on('data',c=>b+=c);q.on('end',()=>setTimeout(()=>{
  r.setHeader('Content-Type','application/json');
  if(met=='GET')return r.end(JSON.stringify(conv(get(p))));
  if(met!='PUT'){r.statusCode=405;return r.end('{}')}
  const v=ts(JSON.parse(b));stats.w++;if(p.endsWith('/v'))stats.maxv=Math.max(stats.maxv,String(v).length);if(v?.v)stats.maxv=Math.max(stats.maxv,v.v.length);
  if(!allowed(p,v)){stats.deny.push(p+' '+b.slice(0,80));r.statusCode=401;return r.end('{"error":"Permission denied"}')}
  set(p,v);const k=keys(p);
  for(const s of subs){if(s.p.every((x,i)=>k[i]==x))tell(s,'/'+k.slice(s.p.length).join('/'),get(p));else if(k.every((x,i)=>s.p[i]==x))tell(s,'/',get(s.p.join('/')))}
  if(u.searchParams.get('print')=='silent'){r.statusCode=204;return r.end()}r.end(JSON.stringify(v))},10+Math.random()*60))});
export const peek=()=>db,kill=()=>{for(const s of subs)s.res.destroy();subs.clear()},down=x=>{stats.down=x;if(x)kill()};
if(process.argv[1]==new URL(import.meta.url).pathname)server.listen(+process.argv[2]||9555,()=>console.log('en marcha'));
