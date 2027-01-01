/* Playwright, esté donde esté instalado */
import{createRequire}from'module';
const d=[process.env.NODE_PATH,'/opt/npm-tools/node_modules/',process.cwd()+'/'].filter(Boolean);let pw;
for(const x of d)try{pw=createRequire(x.endsWith('/')?x:x+'/')('playwright');break}catch{}
if(!pw)throw Error('Falta Playwright: npm i playwright');
export const{chromium}=pw;
import fs from'fs';
/* si hay una hoja con los tipos de letra (LETRAS=/ruta/letras.css), se usa en vez de pedirlos fuera */
const css=process.env.LETRAS&&fs.existsSync(process.env.LETRAS)?fs.readFileSync(process.env.LETRAS,'utf8'):'';
export const letras=c=>c.route(/fonts\.googleapis/,r=>r.fulfill({contentType:'text/css',body:css}));
export const nav=async o=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext(o);await letras(c);return{b,c}};
