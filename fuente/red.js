/* ================= Red: la sala =================
   Cada partida es una sala de Firebase con un código de cuatro letras: salas/ABCD
     t  cuándo se creó · v  lo que tienen que pintar los móviles (texto) · j  quién lleva cada personaje · r  lo que contesta cada uno
   La tablet manda: escribe v y borra la sala al acabar. Los móviles solo escriben su sitio en j y sus respuestas en r.
   Sin librerías: se escucha con EventSource y se escribe con fetch. */
const DB=window.__DB||'https://sobremesa-53712-default-rtdb.europe-west1.firebasedatabase.app';
const Net={code:'',es:null,room:null,on:null,seen:0,ok:true,q:new Map,busy:false};
const nurl=(p,code=Net.code)=>`${DB}/salas/${code}${p?'/'+p:''}.json`;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* El método va en la dirección: así el navegador no pregunta permiso antes de cada envío y la respuesta llega antes */
const nsend=(p,v,code)=>{const c=new AbortController,t=setTimeout(()=>c.abort(),7000);return fetch(nurl(p,code)+'?x-http-method-override=PUT&print=silent',{method:'POST',body:JSON.stringify(v),signal:c.signal,cache:'no-store'}).finally(()=>clearTimeout(t))};
const nget=async(p,code)=>{const c=new AbortController,t=setTimeout(()=>c.abort(),7000);try{const r=await fetch(nurl(p,code),{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error('red '+r.status);return await r.json()}finally{clearTimeout(t)}};
const netOk=x=>{if(Net.ok!==x){Net.ok=x;document.body.classList.toggle('off',!x)}};
/* Cola de envíos: de cada sitio solo importa lo último, y si no hay cobertura se reintenta hasta que entre */
function nput(p,v){Net.q.delete(p);Net.q.set(p,v);nflush()}
async function nflush(){
 if(Net.busy)return;Net.busy=true;
 while(Net.q.size&&Net.code){
  const[p,v]=Net.q.entries().next().value;
  try{const r=await nsend(p,v);if(r.ok||(r.status>=400&&r.status<500&&r.status!=429)){if(!r.ok)console.warn('la base no lo admite',p,r.status);if(Net.q.get(p)===v)Net.q.delete(p);netOk(true)}else throw 0}
  catch{netOk(false);await wait(1100)}
 }
 Net.busy=false;
}
const nset=(path,data)=>{const k=path.split('/').filter(Boolean);if(!k.length){Net.room=data;return}let o=Net.room&&typeof Net.room=='object'?Net.room:(Net.room={});for(const x of k.slice(0,-1)){if(!o[x]||typeof o[x]!='object')o[x]={};o=o[x]}const z=k.at(-1);if(data===null)delete o[z];else o[z]=data};
function nopen(code,on){
 if(code){nclose();Net.code=code;Net.room=null;Net.q.clear();Net.on=on}
 if(!Net.code)return;Net.es?.close();
 const es=Net.es=new EventSource(nurl(''));Net.seen=Date.now();
 const put=e=>{if(Net.es!==es)return;Net.seen=Date.now();netOk(true);const{path,data}=JSON.parse(e.data);if(e.type=='patch')for(const k in data)nset(path+'/'+k,data[k]);else nset(path,data);Net.on?.()};
 es.addEventListener('put',put);es.addEventListener('patch',put);es.addEventListener('keep-alive',()=>{Net.seen=Date.now();netOk(true)});
 es.onerror=()=>{if(Net.es!==es)return;netOk(false);if(es.readyState==2)setTimeout(()=>Net.es===es&&nopen(),1500)};
}
function nclose(){Net.es?.close();Net.es=null;Net.code='';Net.room=null;Net.on=null}
/* Un móvil que se bloquea pierde la conexión sin enterarse: al volver, o si lleva mucho callada, se abre otra */
setInterval(()=>{if(Net.code&&!document.hidden&&Date.now()-Net.seen>45000)nopen()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Net.code&&Date.now()-Net.seen>1500)nopen()});
addEventListener('online',()=>Net.code&&nopen());
