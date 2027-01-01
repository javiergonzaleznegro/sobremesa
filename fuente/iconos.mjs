/* Dibuja los iconos de la app a partir de su SVG. Uso: node iconos.mjs */
import{chromium}from'./pruebas/navegador.mjs';import fs from'fs';import path from'path';
const here=path.dirname(new URL(import.meta.url).pathname),src=fs.readFileSync(path.join(here,'contenido.js'),'utf8');
const{ICON,K}=new Function(src+';return{ICON,K}')();
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const[f,s,esc]of[['icono-180',180,.9],['icono-192',192,1],['icono-512',512,1],['icono-512-entero',512,.74]]){
 const p=await b.newPage({viewport:{width:s,height:s}}),k=Math.round(s*esc),m=(s-k)/2;
 await p.setContent(`<body style="margin:0;background:${esc<1?K:'transparent'}"><div style="position:absolute;left:${m}px;top:${m}px;width:${k}px;height:${k}px">${ICON(k)}</div>`);
 await p.screenshot({path:path.join(here,'..',f+'.png'),omitBackground:true});await p.close()}
await b.close();
