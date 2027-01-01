# Junta las piezas de esta carpeta en ../index.html. Uso: python3 build.py
import os,re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
R=lambda f:open(f,encoding='utf8').read()
s=R('pagina.html')
code='\n'.join(R(f) for f in('contenido.js','red.js','partida.js','juegos.js','guias.js'))
for t,v in(('/*ESTILO*/',R('estilo.css')),('/*QR*/',R('qr.min.js')),('/*CODIGO*/',code)):
    assert s.count(t)==1 and '</script' not in v and '</style' not in v,t
    s=s.replace(t,v)
open('../index.html','w',encoding='utf8').write(s)
v=re.search(r"const VERSION='([\d.]+)'",code).group(1)
# la versión también va en la copia que guarda cada aparato
if os.path.exists('../sw.js'):
    w=R('../sw.js');w=re.sub(r"const CACHE='[^']*'","const CACHE='sobremesa-v%s'"%v,w);open('../sw.js','w',encoding='utf8').write(w)
print('index.html',len(s.encode('utf8')),'versión',v)
