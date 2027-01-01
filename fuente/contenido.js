/* Sobremesa: dibujos y contenido de los cinco juegos. Lo demás está en red.js, partida.js, juegos.js y guias.js */
const APP='Sobremesa';
const K='#1c1420',Y='#ffcf1f',RD='#d7263d',CR='#fff6dc',SK='#f0b48c';

/* Sobremesa: un dado que cae en la taza del café */
const ICON=s=>`<svg viewBox="0 0 100 100" width="${s}" height="${s}" role="img" aria-label="Icono de ${APP}: un dado cayendo en una taza de café"><rect width="100" height="100" rx="23" fill="${K}"/><path d="M66 55h7q9 0 9 8t-9 8h-9" fill="none" stroke="${CR}" stroke-width="6.500"/><path d="M19 49h50v14q0 22-25 22T19 63z" fill="${CR}"/><path d="M13 91h62" stroke="${CR}" stroke-width="6" stroke-linecap="round"/><g transform="rotate(-16 45 27)"><rect x="31" y="13" width="28" height="28" rx="6.500" fill="${RD}"/><g fill="#fff"><circle cx="38.500" cy="20.500" r="2.900"/><circle cx="51.500" cy="20.500" r="2.900"/><circle cx="45" cy="27" r="2.900"/><circle cx="38.500" cy="33.500" r="2.900"/><circle cx="51.500" cy="33.500" r="2.900"/></g></g></svg>`;
/* Santo y seña: una puerta con la mirilla abierta. mode: '' cartel, 'ok' ganan los leales, 'inf' ganan los infiltrados */
const POSTER=(mode='')=>`<svg viewBox="0 0 400 300" role="img" aria-label="Una puerta con la mirilla abierta: dos ojos desconfiados piden el santo y seña"><circle cx="200" cy="150" r="138" fill="${mode=='inf'?K:RD}"/><path d="M112 300V58q0-20 20-20h136q20 0 20 20v242z" fill="${mode=='inf'?'#7a1a43':K}"/><path d="M132 300V74q0-14 14-14h108q14 0 14 14v226" fill="none" stroke="#ffffff26" stroke-width="4"/><rect x="142" y="100" width="116" height="50" rx="12" fill="${SK}"/><path d="M142 112q0-12 12-12h92q12 0 12 12v6H142z" fill="#dc9670"/><ellipse cx="176" cy="129" rx="13" ry="${mode=='ok'?11:8}" fill="#fff"/><ellipse cx="224" cy="129" rx="13" ry="${mode=='ok'?11:8}" fill="#fff"/><circle cx="${mode?176:181}" cy="129" r="6" fill="${K}"/><circle cx="${mode?224:229}" cy="129" r="6" fill="${K}"/><path d="${mode=='ok'?'M162 111q14-8 28 0M210 111q14-8 28 0':mode=='inf'?'M160 110l32 10M240 110l-32 10':'M160 116l32-6M208 110l32 6'}" stroke="${K}" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="262" cy="214" r="10" fill="${Y}"/><path d="M226 22h152q14 0 14 14v34q0 14-14 14h-88l-30 22 8-22h-42q-14 0-14-14V36q0-14 14-14z" fill="${Y}"/><text x="302" y="62" text-anchor="middle" font-family="Alfa Slab One,Rockwell,serif" font-size="${mode?24:19}" fill="${K}">${mode=='ok'?'¡Adelante!':mode=='inf'?'Je, je, je':'¿Santo y seña?'}</text></svg>`;
/* El crimen de la sobremesa: un candado con una rendija por la que miran. mode: '' cartel, 'ok' caso cerrado, 'inf' se escapan */
const POSTC=(mode='')=>`<svg viewBox="0 0 400 300" role="img" aria-label="Un candado enorme con una rendija por la que miran dos ojos desconfiados"><circle cx="200" cy="150" r="138" fill="${mode=='inf'?K:RD}"/><path d="${mode=='ok'?'M250 152V92a50 50 0 0 0-100 0v12':'M150 152v-42a50 50 0 0 1 100 0v42'}" fill="none" stroke="${mode=='inf'?'#7a1a43':K}" stroke-width="24" stroke-linecap="round"/><rect x="112" y="140" width="176" height="136" rx="22" fill="${mode=='inf'?'#7a1a43':K}"/><rect x="142" y="166" width="116" height="50" rx="12" fill="${SK}"/><path d="M142 178q0-12 12-12h92q12 0 12 12v6H142z" fill="#dc9670"/><ellipse cx="176" cy="195" rx="13" ry="${mode=='ok'?11:8}" fill="#fff"/><ellipse cx="224" cy="195" rx="13" ry="${mode=='ok'?11:8}" fill="#fff"/><circle cx="${mode?176:171}" cy="195" r="6" fill="${K}"/><circle cx="${mode?224:219}" cy="195" r="6" fill="${K}"/><path d="${mode=='ok'?'M162 177q14-8 28 0M210 177q14-8 28 0':mode=='inf'?'M160 176l32 10M240 176l-32 10':'M160 176l32 6M208 182l32-6'}" stroke="${K}" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="200" cy="240" r="9" fill="${Y}"/><path d="M195 242h10l4 18h-18z" fill="${Y}"/><path d="M226 22h152q14 0 14 14v34q0 14-14 14h-88l-30 22 8-22h-42q-14 0-14-14V36q0-14 14-14z" fill="${Y}"/><text x="302" y="62" text-anchor="middle" font-family="Alfa Slab One,Rockwell,serif" font-size="${mode=='inf'?24:mode?20:18}" fill="${K}">${mode=='ok'?'¡Caso cerrado!':mode=='inf'?'Je, je, je':'¿Quién ha sido?'}</text></svg>`;
const PIC=[`<rect x="26" y="6" width="28" height="56" rx="7" fill="#fff"/><path d="M36 53h8"/>`,`<circle cx="40" cy="16" r="9" fill="#fff"/><path d="M40 26v20M40 32L18 20M40 32L62 14M40 46L26 66M40 46L54 66"/>`,`<path d="M8 12h64v36H38L24 62V48H8z" fill="#fff"/><path d="M26 30h28"/>`,`<path d="M27 26a13 13 0 1 1 20 11q-7 4-7 12M40 60v2" stroke-width="6"/>`,`<path d="M10 52q16-34 28-14t30-20" stroke-width="5"/><path d="M62 10l9 9-26 26-13 4 4-13z" fill="#fff"/>`,`<rect x="19" y="30" width="42" height="34" rx="8" fill="#fff"/><path d="M29 30v-9a11 11 0 0 1 22 0v9M40 43v9"/>`].map(d=>`<svg viewBox="0 0 80 70" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`);

/* ojos y bocadillo de los carteles, como los de los otros dos juegos */
const EYES=(y,m)=>`<rect x="142" y="${y}" width="116" height="50" rx="12" fill="${SK}"/><path d="M142 ${y+12}q0-12 12-12h92q12 0 12 12v6H142z" fill="#dc9670"/><ellipse cx="176" cy="${y+29}" rx="13" ry="${m=='ok'?11:8}" fill="#fff"/><ellipse cx="224" cy="${y+29}" rx="13" ry="${m=='ok'?11:8}" fill="#fff"/><circle cx="${m?176:171}" cy="${y+29}" r="6" fill="${K}"/><circle cx="${m?224:219}" cy="${y+29}" r="6" fill="${K}"/><path d="${m=='ok'?`M162 ${y+11}q14-8 28 0M210 ${y+11}q14-8 28 0`:m=='inf'?`M160 ${y+10}l32 10M240 ${y+10}l-32 10`:`M160 ${y+10}l32 6M208 ${y+16}l32-6`}" stroke="${K}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
const BUB=(t,fs)=>`<path d="M226 22h152q14 0 14 14v34q0 14-14 14h-88l-30 22 8-22h-42q-14 0-14-14V36q0-14 14-14z" fill="${Y}"/><text x="302" y="${58+fs/4}" text-anchor="middle" font-family="Alfa Slab One,Rockwell,serif" font-size="${fs}" fill="${K}">${t}</text>`;
const POSTX=(lbl,m,body,bub)=>`<svg viewBox="0 0 400 300" role="img" aria-label="${lbl}"><circle cx="200" cy="150" r="138" fill="${m=='inf'?K:RD}"/>${body(m=='inf'?'#7a1a43':K)}${BUB(...bub[m=='ok'?1:m=='inf'?2:0])}</svg>`;

const POSTL=(m='')=>POSTX('Un espía con sombrero y el cuello de la gabardina subido: solo se le ven los ojos',m,c=>`<path d="M104 300v-96q0-26 26-26h42l28 30 28-30h42q26 0 26 26v96z" fill="${c}"/><path d="M172 178l28 30 28-30" fill="none" stroke="#ffffff26" stroke-width="4"/><path d="M148 100q0-58 52-58t52 58z" fill="${c}"/><rect x="148" y="84" width="104" height="14" fill="${m=='inf'?K:RD}"/><rect x="136" y="100" width="128" height="84" fill="${c}"/><ellipse cx="200" cy="102" rx="98" ry="15" fill="${c}"/>${EYES(122,m)}`,[['¿Qué has dicho?',18],['¡Cazados!',24],['Misión cumplida',18]]);

const POSTQ=(m='')=>POSTX('Alguien asoma los ojos por encima de un examen y mira de reojo',m,c=>`<path d="M124 300V122q0-70 76-70t76 70v178z" fill="${c}"/>${EYES(112,m)}<g transform="rotate(-7 200 240)"><rect x="118" y="188" width="164" height="112" rx="6" fill="${CR}"/><path d="M136 214h86M136 234h128M136 254h104" stroke="${K}" stroke-width="5" stroke-linecap="round" opacity=".35"/><text x="200" y="290" text-anchor="middle" font-family="Alfa Slab One,Rockwell,serif" font-size="26" fill="${RD}">2 · 1 · 3</text></g>`,[['¿Cómo lo sabes?',18],['¡Pillados!',24],['Sobresaliente',20]]);

const POSTF=(m='')=>POSTX('Tres en fila con su número colgado: el del centro mira de reojo',m,c=>`<path d="M34 300v-84q0-40 40-40t40 40v84zM286 300v-84q0-40 40-40t40 40v84z" fill="${c}"/><rect x="55" y="226" width="38" height="30" rx="6" fill="${CR}"/><rect x="307" y="226" width="38" height="30" rx="6" fill="${CR}"/><g font-family="Alfa Slab One,Rockwell,serif" text-anchor="middle" fill="${K}"><text x="74" y="248" font-size="19">12</text><text x="326" y="248" font-size="19">58</text></g><path d="M118 300V126q0-74 82-74t82 74v174z" fill="${c}"/>${EYES(104,m)}<rect x="158" y="192" width="84" height="66" rx="10" fill="${Y}"/><text x="200" y="242" text-anchor="middle" font-family="Alfa Slab One,Rockwell,serif" font-size="44" fill="${K}">37</text>`,[['¡No se cuelen!',18],['¡Todos en fila!',18],['Yo ya estaba',21]]);
const RINGI=`<svg viewBox="0 0 80 70" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="40" cy="35" r="24" fill="#fff" stroke="${K}" stroke-width="4"/><path d="M40 11a24 24 0 0 1 20.800 36" stroke="${RD}" stroke-width="8"/></svg>`;



/* ---------- Personajes ---------- */
const CH=[
 ['La Portera','Lo sabe todo. Y lo que no, lo supone.','<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M16 16l3-3M19 19l2-2"/>'],
 ['El Cura','Guarda secretos. Casi siempre.','<path d="M12 3v18M6 9h12"/>'],
 ['La Peluquera','Corta, tiñe y sonsaca.','<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L18 3M16 16L6 3"/>'],
 ['El Sargento','Manda callar a gritos.','<path d="M4 9l8-4 8 4M4 14l8-4 8 4M4 19l8-4 8 4"/>'],
 ['La Marquesa','Ella no cotillea: se informa.','<path d="M3 18h18L20 7l-5 5-3-7-3 7-5-5z"/>'],
 ['El Taxista','Opina de todo sin que le pregunten.','<path d="M3 17v-4l3-6h12l3 6v4zM6 17v3M18 17v3M9 7V4h6v3M3 13h18"/>'],
 ['La Farmacéutica','Sabe quién compra qué.','<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'],
 ['El Cartero','Solo lee las postales. Dice.','<path d="M3 6h18v12H3zM3 6l9 7 9-7"/>'],
 ['La Churrera','Madruga más que las noticias.','<path d="M8 21c8-6 10-10 9-14a5 5 0 0 0-10 0c-1 4 1 8 9 14"/>'],
 ['El Alcalde','Promete que él no ha sido.','<circle cx="12" cy="9" r="5"/><path d="M9 13l-2 8 5-3 5 3-2-8"/>'],
 ['La Abuela','Oye mal, pero lo oye todo.','<circle cx="7" cy="13" r="4"/><circle cx="17" cy="13" r="4"/><path d="M11 13h2M3 12L2 8M21 12l1-4"/>'],
 ['El Sereno','De noche se entera de lo mejor.','<path d="M19 14A8 8 0 1 1 10 5a6 6 0 0 0 9 9z"/>']
];
const COL=['#d7263d','#1f5fbf','#18763f','#c65a00','#7b2fa8','#0b7f8a','#d03a98','#6b3d16','#1c1420','#7a7400','#64748b','#4f8a10'];

/* ---------- Santo y seña ---------- */
/* Cada vez se gasta un trío de parejas: una contraseña buena y su prima hermana */
const TRIOS=[
 [['Papá Noel','Rey Mago'],['vaca','toro'],['uvas','aceitunas']],
 [['buzo','astronauta'],['caracol','tortuga'],['fregona','escoba']],
 [['torero','bailaor'],['tiburón','delfín'],['cava','sidra']],
 [['bombero','jardinero'],['murciélago','búho'],['guitarra','violín']],
 [['vampiro','fantasma'],['burro','caballo'],['roscón','dónut']],
 [['árbitro','policía'],['mosquito','abeja'],['bicicleta','moto']],
 [['payaso','mago'],['canguro','conejo'],['botijo','porrón']],
 [['pescador','cazador'],['pulpo','medusa'],['tambor','pandereta']],
 [['cocinero','camarero'],['elefante','rinoceronte'],['martillo','hacha']],
 [['bruja','hada'],['jirafa','avestruz'],['micrófono','helado']],
 [['futbolista','tenista'],['gallina','pavo'],['turrón','chocolate']],
 [['pirata','capitán'],['cangrejo','langosta'],['tijeras','cuchillo']],
 [['esquiador','patinador'],['loro','tucán'],['trompeta','flauta']],
 [['dentista','médico'],['mono','gorila'],['hamaca','columpio']],
 [['boxeador','karateka'],['gato','tigre'],['plancha','secador']],
 [['fotógrafo','pintor'],['oveja','cabra'],['cometa','globo']]
];

/* ---------- El crimen ---------- */
/* Tres candados. En cada uno, ocho llaves puestas en corro: cada llave se parece a sus dos vecinas.
   Diez detalles por llave: del 0 al 3 son solo suyos; del 4 al 6 valdrían también para la vecina anterior; del 7 al 9, para la siguiente. */
const CAT=[
 {q:'¿Dónde fue?',w:'Del lugar sabes esto',o:[
  ['La bodega',['Olía a corcho.','Todo estaba tumbado y en fila.','Había madera con aros de hierro.','Allí lo viejo vale más.','Se bajaba para llegar.','El suelo estaba frío y húmedo.','La voz hacía eco.','No había ni una ventana.','Se estaba más fresco que en el resto de la casa.','Había cristal lleno por todas partes.']],
  ['La despensa',['Había estantes llenos hasta el techo.','No cabían dos personas a la vez.','Había sacos en el suelo.','Colgaba algo del techo.','Estaba oscuro y fresquito.','Había botellas sin abrir.','Las cosas esperaban allí meses.','Olía a ajo y pimentón.','Había aceite para todo el año.','Había harina pisada en el suelo.']],
  ['La cocina',['Hacía más calor que en el resto de la casa.','Algo hervía.','Las paredes eran de azulejo.','Goteaba un grifo.','Había tarros de especias.','Había una ristra de ajos.','Había un cesto de patatas.','Había platos apilados.','Había cubiertos para un regimiento.','Olía a guiso recién hecho.']],
  ['El comedor',['Había una mesa muy larga.','Había más sillas que gente.','El mantel tenía una mancha de vino.','Quedaban servilletas arrugadas.','Había platos sin recoger.','Todavía olía a comida.','Quedaba pan en una cesta.','Había una lámpara de araña.','Había un reloj de pared.','Había cortinas hasta el suelo.']],
  ['El salón',['Había un sofá hundido.','Había una chimenea.','Había cojines por el suelo.','Había un piano que nadie toca.','Había copas de licor.','Había una bandeja de dulces.','Cabía toda la familia sentada.','Había un sillón de orejas.','Había una lámpara de pie.','Solo se oía un reloj.']],
  ['La biblioteca',['Olía a papel viejo.','Había una escalera con ruedas.','Todo estaba ordenado por letras.','Había una lupa en la mesa.','Había una butaca junto a la ventana.','La alfombra se comía los pasos.','Había retratos serios en la pared.','Había polvo de años.','Crujía la madera al pisar.','Había papeles amarillos.']],
  ['El desván',['Había que agachar la cabeza.','Se subía para llegar.','La luz entraba por el techo.','Se oía la lluvia muy cerca.','Había libros metidos en cajas.','Había álbumes de fotos antiguos.','Olía a cerrado.','Había trastos amontonados.','Había una bici vieja.','Había cajas de cartón hasta arriba.']],
  ['El garaje',['Olía a gasolina.','Había una mancha de aceite en el suelo.','La puerta era más grande que la pared.','Había herramientas colgadas por tamaños.','Había cosas que nadie se atreve a tirar.','Había muebles tapados con sábanas.','Había juguetes de otra época.','El suelo era de cemento frío.','Había poca luz y mucho frío.','Estaba por debajo de la calle.']]
 ]},
 {q:'¿Con qué?',w:'Del arma sabes esto',o:[
  ['El cuchillo jamonero',['Era largo, fino y flexible.','Corta lonchas que se transparentan.','Se guarda en una funda.','Solo lo maneja el que sabe.','Olía a curado.','Solo aparece en las fiestas.','Estaba grasiento.','Tenía el filo recién hecho.','El filo brillaba.','Con eso te cortas sin querer.']],
  ['Las tijeras de podar',['Tenía dos mangos.','Tenía un muelle.','Hacía clac al cerrarse.','Tenía restos verdes.','Cortaba de un golpe.','Pide piedra de afilar cada año.','La punta pinchaba.','Era de hierro y tenía óxido.','Se usa con guantes.','Manchaba las manos.']],
  ['El atizador',['Tenía un gancho en la punta.','Estaba manchado de hollín.','Era largo como un bastón.','Todavía estaba tibio.','Era de hierro negro.','Acababa en punta.','Tiznaba las manos.','Siempre está cerca del fuego.','Vive en el salón.','Lleva en la familia cien años.']],
  ['El candelabro',['Tenía varios brazos.','Tenía gotas de cera.','Era de plata, o lo parecía.','Solo se enciende cuando hay visita.','Tiene que ver con las llamas.','Estaba sobre la chimenea.','Era alto y de metal.','Pesaba más de lo que parece.','Brillaba de tanto frotarlo.','Estaba de adorno.']],
  ['El almirez',['Suena como una campana.','Tiene una mano suelta.','En Navidad se toca.','Tenía forma de vaso gordo.','Era de bronce.','Estaba de adorno en una repisa.','Pesaba mucho para su tamaño.','Es de la cocina de siempre.','Ha visto mucho ajo.','Un golpe y retumba.']],
  ['La sartén',['Tenía el fondo negro.','Era redonda y plana.','Tenía un mango largo.','Estaba colgada de un gancho.','Al golpear, sonó a gong.','Era de hierro.','Olía a ajo frito.','Es cosa de la abuela.','Se agarra por el mango.','Dura toda la vida.']],
  ['El rodillo',['Era de madera clara.','Rodaba.','Tenía dos asas.','Estaba enharinado.','Vive en un cajón de la cocina.','Huele a cocina de pueblo.','Es más de abuela que de chef.','Tenía forma alargada y daba respeto.','Se agarra bien con una mano.','No cortaba ni pinchaba.']],
  ['La pata de jamón',['Tenía pezuña.','Estaba a medio empezar.','Costó un dineral.','Tenía hueso.','Pesaba como un garrote.','Se agarra por la parte fina.','No tenía filo.','Olía que alimentaba.','Estaba en su soporte de madera.','Es la estrella de la Navidad.']]
 ]},
 {q:'¿Quién fue?',w:'Del asesino sabes esto',o:[
  ['El mayordomo',['Llevaba una bandeja.','Andaba muy tieso.','Contesta siempre: “Sí, señor”.','Acude cuando suena la campanilla.','Llevaba guantes blancos.','Entró sin hacer ruido.','Conoce los secretos de la familia.','Iba de uniforme.','Abre la puerta a los demás.','Lleva media vida al servicio de la casa.']],
  ['El chófer',['Llevaba gorra de plato.','Olía a motor.','Hacía sonar unas llaves.','Siempre espera fuera.','Llevaba botones dorados.','Viste de oscuro y bien planchado.','Está siempre a las órdenes del señor.','Trabaja fuera de la casa.','Tenía las manos manchadas.','Llevaba botas.']],
  ['El jardinero',['Olía a hierba recién cortada.','Llevaba sombrero de paja.','Tenía tierra en las uñas.','Habla con las plantas.','Pasa el día al aire libre.','Entra por la puerta de atrás.','Tenía la piel curtida.','Llevaba un mandil con bolsillos.','Sabe cuándo están buenos los tomates.','Se levanta antes que el sol.']],
  ['La cocinera',['Olía a sofrito.','Tenía harina en las manos.','Manda más que la señora.','Lo prueba todo con una cuchara.','Tiene las manos ásperas.','Entiende de hierbas.','Madruga mucho.','Llevaba delantal blanco.','Llevaba el pelo recogido.','Se entera de todo sin salir de casa.']],
  ['La doncella',['Llevaba un plumero.','Llevaba cofia.','Tiene llave de todos los dormitorios.','Escucha detrás de las puertas.','Llevaba las mangas remangadas.','No para en todo el día.','Canta mientras trabaja.','Duerme en el piso de arriba.','Viste de oscuro.','Es joven y muy formal.']],
  ['La institutriz',['Llevaba un moño apretado.','Corrige a todo el mundo.','Tenía tiza en los dedos.','Habla francés.','Tiene un cuarto pequeño en la casa.','Vestía con mucho recato.','Sube y baja escaleras todo el día.','Llevaba gafas.','Lo apunta todo.','Tiene una letra perfecta.']],
  ['El notario',['Llevaba una carpeta con sellos.','Habló de la herencia.','Cobra por firmar.','Llevaba reloj de bolsillo.','Llevaba las gafas en la punta de la nariz.','Escribe con pluma.','Habla como un libro.','Llevaba un maletín.','Estaba de visita.','Todos le llaman “don”.']],
  ['El médico',['Olía a alcohol de farmacia.','Su letra no la entiende nadie.','Pregunta: “¿Dónde le duele?”.','Llevaba algo colgado del cuello.','Cobra por cada visita.','Llevaba traje y prisa.','Firma sin parar.','Tiene las manos muy limpias.','Es discreto por oficio.','Ha visto a la familia en pijama.']]
 ]}
];

/* ---------- Tirar de la lengua ---------- */
/* Temas de palabras (rondas 1 y 2): las ocho primeras salen casi solas al hablar del tema; las ocho últimas hay que meterlas */
const LT=[
 {t:'¿Qué haríais si os tocara el Gordo?',e:['¿Qué es lo primero que harías?','¿A quién se lo contarías y a quién no?','¿Seguirías trabajando?'],
  w:['casa','coche','viaje','hipoteca','trabajo','hijos','banco','familia','jefe','Hacienda','barco','playa','pueblo','cuñado','jamón','fiesta']},
 {t:'¿Cómo son vuestras vacaciones perfectas?',e:['¿Con quién no te irías nunca?','¿Qué es lo que peor llevas de viajar?','¿Cuál ha sido tu mejor verano?'],
  w:['mar','hotel','montaña','sol','piscina','avión','siesta','amigos','maleta','sombrilla','paella','suegra','mosquito','chiringuito','tren','museo']},
 {t:'¿Cómo sería la casa de vuestros sueños?',e:['¿Qué no puede faltar?','¿En el centro o en las afueras?','¿Qué no soportas de tu casa de ahora?'],
  w:['jardín','cocina','terraza','vecinos','salón','baño','campo','garaje','chimenea','ascensor','perro','sofá','bodega','huerto','bañera','trastero']},
 {t:'¿Qué es lo mejor y lo peor de las comidas de Navidad?',e:['¿Qué plato no puede faltar?','¿Quién cocina mejor en tu familia?','¿Qué tradición quitarías?'],
  w:['turrón','regalos','cena','mesa','niños','langostinos','cava','postre','cordero','sobras','polvorón','uvas','sopa','mantel','lavavajillas','villancico']},
 {t:'¿Cómo erais en el colegio?',e:['¿Qué asignatura se te daba peor?','¿Cuál fue tu peor trastada?','¿De qué profesor te acuerdas más?'],
  w:['profesor','recreo','deberes','clase','notas','examen','matemáticas','patio','pizarra','bocadillo','castigo','mochila','uniforme','autobús','balón','gimnasia']},
 {t:'¿Cuál ha sido vuestro mejor o vuestro peor trabajo?',e:['¿Cuál fue tu primer trabajo?','¿Qué querías ser de pequeño?','¿Qué harías si no tuvieras que trabajar?'],
  w:['sueldo','horario','compañeros','oficina','vacaciones','clientes','dinero','empresa','despertador','corbata','reunión','café','nómina','lunes','ordenador','jubilación']},
 {t:'¿Qué os llevaríais a una isla desierta?',e:['¿Qué tres cosas te llevarías?','¿A quién de esta mesa te llevarías?','¿Cuánto aguantarías sin móvil?'],
  w:['móvil','agua','comida','libro','música','cuchillo','fuego','cama','mechero','radio','cuerda','cerveza','hamaca','guitarra','sombrero','tortilla']},
 {t:'¿Cuál ha sido vuestro peor viaje en coche?',e:['¿Quién conduce mejor de tu familia?','¿Qué se oía en el coche de tus padres?','¿Te has perdido alguna vez?'],
  w:['carretera','gasolina','calor','curvas','rueda','atasco','mapa','lluvia','multa','maletero','peaje','grúa','mareo','tractor','túnel','camión']}
];
/* Temas de datos (ronda 3): cosas que se pueden averiguar de alguien preguntando con maña */
const LF=[
 {t:'Manías y costumbres',e:['¿Qué manía tuya saca de quicio a los demás?','¿Cómo es tu mañana perfecta?','¿Qué haces siempre antes de dormir?'],
  w:['¿Duerme con calcetines?','¿A qué hora se levanta?','¿Canta en la ducha?','¿Se ducha por la mañana o por la noche?','¿Hace la cama todos los días?','¿Duerme la siesta?','¿De qué lado de la cama duerme?','¿Habla solo?','¿Deja la ropa en una silla?','¿Pone varias alarmas para despertarse?','¿Mira el móvil nada más despertarse?','¿Llega pronto o llega tarde?','¿Se come las uñas?','¿Ordenado o desordenado?']},
 {t:'Comer y beber',e:['¿Cuál sería tu última cena?','¿Qué es lo más raro que has comido?','¿Qué cocinas cuando quieres quedar bien?'],
  w:['¿Tortilla con cebolla o sin cebolla?','¿Qué desayuna?','¿Le gusta el picante?','¿Pizza con piña: sí o no?','¿Cuál es su postre favorito?','¿Qué comida no soporta?','¿Café solo o con leche?','¿Sabe hacer paella?','¿La carne, poco hecha o muy hecha?','¿Moja pan en la salsa?','¿Dulce o salado?','¿Qué pide siempre en un bar?','¿Ha comido caracoles?','¿Qué plato le sale mejor?']},
 {t:'Cuando erais pequeños',e:['¿Cómo eras de pequeño?','¿Cuál es tu primer recuerdo?','¿Qué trastada no te perdonaron?'],
  w:['¿Cómo le llamaban de pequeño?','¿Qué quería ser de mayor?','¿Cuál era su juguete favorito?','¿A qué le tenía miedo?','¿Tuvo alguna mascota?','¿Dónde pasaba los veranos?','¿Le castigaban mucho?','¿Qué dibujos animados veía?','¿Se subía a los árboles?','¿A qué jugaba en el recreo?','¿Qué chuche le gustaba más?','¿Con quién se peleaba?','¿Quién le contaba cuentos?','¿Qué comida odiaba de niño?']},
 {t:'Gustos y aficiones',e:['¿Qué harías con una tarde libre?','¿Qué te gustaría aprender?','¿Qué afición tuya no entiende nadie?'],
  w:['¿Perro o gato?','¿Playa o montaña?','¿Cuál es su película favorita?','¿Qué canción canta siempre?','¿Sabe bailar?','¿De qué equipo es?','¿Cuál es su color favorito?','¿Qué ciudad le ha gustado más?','¿Toca algún instrumento?','¿Verano o invierno?','¿Cuál fue su primer concierto?','¿Colecciona algo?','¿Qué deporte ha practicado?','¿Qué juego de mesa prefiere?']},
 {t:'Primeras veces',e:['¿De qué primera vez te acuerdas mejor?','¿Qué te costó más aprender?','¿Qué te gustaría hacer por primera vez?'],
  w:['¿Cuál fue su primer coche?','¿Adónde fue su primer viaje en avión?','¿Cuál fue su primer trabajo?','¿Cuál fue su primer móvil?','¿Cuál fue el primer disco que compró?','¿Qué fue lo primero que aprendió a cocinar?','¿Quién le enseñó a nadar?','¿Quién le enseñó a montar en bici?','¿Cuál fue la primera película que vio en el cine?','¿Dónde vivió al irse de casa?','¿En qué se gastó su primer sueldo?','¿Cuándo vio el mar por primera vez?','¿Aprobó el carné a la primera?','¿Cuál fue su primer ordenador?']}
];

/* ---------- La chuleta ---------- */
/* [pregunta, respuestas, la buena, dificultad (0 fácil, 1 media, 2 difícil), dato]. Todo comprobado; nada que cambie con los años */
const QQ=[
 ['¿Cuántas patas tiene una araña?',['Seis','Ocho','Diez'],1,0,'Ocho. Por eso no es un insecto: los insectos tienen seis.'],
 ['¿Cuál es el planeta más grande del sistema solar?',['Saturno','Júpiter','Neptuno'],1,0,'En Júpiter cabrían más de mil Tierras.'],
 ['¿Quién pintó «Las meninas»?',['Goya','Velázquez','El Greco'],1,0,'Velázquez, en 1656. Está en el Prado.'],
 ['¿Cuál es el océano más grande?',['El Atlántico','El Pacífico','El Índico'],1,0,'El Pacífico ocupa casi un tercio del planeta.'],
 ['¿Cuántas cuerdas tiene una guitarra española?',['Cinco','Seis','Siete'],1,0,''],
 ['¿En qué año llegó el hombre a la Luna?',['En 1967','En 1969','En 1971'],1,0,'En julio de 1969, con el Apolo 11.'],
 ['¿Cuál es el país más pequeño del mundo?',['Mónaco','El Vaticano','San Marino'],1,0,'El Vaticano no llega a medio kilómetro cuadrado.'],
 ['¿Cuántas casillas tiene un tablero de ajedrez?',['49','64','81'],1,0,'Ocho por ocho.'],

 ['¿Cuántos huesos tiene un adulto?',['186','206','226'],1,1,'Un recién nacido tiene bastantes más: muchos se sueldan al crecer.'],
 ['¿Cuántos corazones tiene un pulpo?',['Uno','Dos','Tres'],2,1,'Dos bombean la sangre a las branquias y el tercero, al resto del cuerpo.'],
 ['¿Cuántas teclas tiene un piano?',['76','88','96'],1,1,'52 blancas y 36 negras.'],
 ['¿Cuánto tarda la luz del Sol en llegar a la Tierra?',['Unos 8 segundos','Unos 8 minutos','Unas 8 horas'],1,1,'Ocho minutos y veinte segundos, más o menos.'],
 ['¿Cuántas provincias tiene España?',['48','50','52'],1,1,'Cincuenta. Ceuta y Melilla son ciudades autónomas, no provincias.'],
 ['¿Qué comunidad autónoma tiene más provincias?',['Andalucía','Castilla y León','Castilla-La Mancha'],1,1,'Castilla y León tiene nueve. Andalucía, ocho.'],
 ['¿Cuál es el pico más alto de la Península?',['El Aneto','El Mulhacén','El Veleta'],1,1,'El Mulhacén, en Sierra Nevada. El Teide es más alto, pero está en Tenerife.'],
 ['¿De qué está hecho el cuerno del rinoceronte?',['De hueso','De queratina','De marfil'],1,1,'De queratina, como las uñas y el pelo.'],
 ['¿En qué museo está el «Guernica»?',['En el Prado','En el Reina Sofía','En el Thyssen'],1,1,'En el Reina Sofía de Madrid, desde 1992.'],
 ['¿Cómo se llamaba el caballo del Cid?',['Rocinante','Babieca','Bucéfalo'],1,1,'Rocinante era el de don Quijote y Bucéfalo, el de Alejandro Magno.'],
 ['¿Cuántos kilómetros mide una maratón?',['40,195','42,195','44,195'],1,1,''],
 ['¿Cuál es la capital de Australia?',['Sídney','Canberra','Melbourne'],1,1,''],
 ['¿Cuál es la capital de Canadá?',['Toronto','Ottawa','Montreal'],1,1,''],
 ['¿Cuál es el planeta más caliente del sistema solar?',['Mercurio','Venus','Marte'],1,1,'Venus: su atmósfera retiene el calor. Mercurio está más cerca del Sol, pero es menos caliente.'],
 ['¿De dónde es originario el café?',['De Colombia','De Etiopía','De Brasil'],1,1,''],
 ['¿Cuántas fichas tiene un dominó?',['24','28','32'],1,1,'Del doble blanco al doble seis.'],
 ['¿Cuántas letras tiene el abecedario español?',['26','27','29'],1,1,'Veintisiete: la che y la elle dejaron de contarse como letras en 2010.'],
 ['¿En qué año cayó el Muro de Berlín?',['En 1987','En 1989','En 1991'],1,1,'El 9 de noviembre de 1989.'],
 ['¿En qué año se hundió el Titanic?',['En 1909','En 1912','En 1921'],1,1,'En abril de 1912, en su primer viaje.'],
 ['¿Cuál es la isla más grande de España?',['Mallorca','Tenerife','Gran Canaria'],0,1,'Mallorca. Tenerife es la segunda.'],
 ['¿De qué leche se hace el queso manchego?',['De vaca','De cabra','De oveja'],2,1,'De oveja de raza manchega.'],
 ['¿Cuántas sinfonías compuso Beethoven?',['Siete','Nueve','Doce'],1,1,''],
 ['¿A cuántos grados Fahrenheit se congela el agua?',['A 0','A 32','A 100'],1,1,''],
 ['¿Qué gas hay más en el aire que respiramos?',['Oxígeno','Nitrógeno','Dióxido de carbono'],1,1,'Casi cuatro quintas partes del aire son nitrógeno.'],
 ['¿Cuál es la provincia más grande de España?',['Badajoz','Cáceres','Ciudad Real'],0,1,'Badajoz. Cáceres es la segunda.'],
 ['¿Quién diseñó el logotipo de Chupa Chups?',['Dalí','Picasso','Miró'],0,1,'Salvador Dalí, en 1969.'],
 ['¿De qué color es la caja negra de un avión?',['Negra','Naranja','Amarilla'],1,1,'Naranja chillón, para encontrarla entre los restos.'],

 ['¿Cuántas pesetas valía un euro?',['160,386','166,386','168,386'],1,2,''],
 ['¿Cuántos metros mide una milla náutica?',['1.609','1.852','2.000'],1,2,'1.609 metros es la milla terrestre.'],
 ['¿Cuántos kilos pesa una arroba castellana?',['Unos 9 y medio','Unos 11 y medio','Unos 14 y medio'],1,2,'Once kilos y medio: la cuarta parte de un quintal.'],
 ['¿Cuántas unidades tiene una gruesa?',['100','144','200'],1,2,'Doce docenas.'],
 ['¿Cuántos ojos tiene una abeja?',['Dos','Cinco','Ocho'],1,2,'Dos grandes a los lados y tres pequeños encima de la cabeza.'],
 ['¿Cuántas lunas tiene Marte?',['Ninguna','Una','Dos'],2,2,'Fobos y Deimos.'],
 ['¿Cuánto dura el embarazo de una elefanta?',['Unos 12 meses','Unos 22 meses','Unos 30 meses'],1,2,'Casi dos años: el más largo entre los mamíferos terrestres.'],
 ['¿Cuántos años duró la guerra de los Cien Años?',['99','100','116'],2,2,'De 1337 a 1453, con treguas.'],
 ['¿Cuál es el desierto más grande del mundo?',['El Sáhara','La Antártida','El Gobi'],1,2,'Un desierto es un sitio donde casi no llueve ni nieva, haga frío o calor.'],
 ['¿De qué idioma viene la palabra «izquierda»?',['Del árabe','Del euskera','Del latín'],1,2,'De «ezkerra». Lo dice el diccionario de la RAE.'],
 ['Para un botánico, ¿cuál de estas frutas es una baya?',['La fresa','El plátano','La frambuesa'],1,2,'El plátano lo es. La fresa y la frambuesa, aunque lo parezcan, no.'],
 ['¿De qué color es la piel del oso polar, debajo del pelo?',['Blanca','Negra','Rosa'],1,2,'Negra. Y el pelo no es blanco: es transparente.'],
 ['¿Cuántas casillas tiene el juego de la oca?',['54','63','72'],1,2,'Sesenta y tres. La última es el jardín de la oca.'],
 ['¿A cuántos kilómetros está la Luna?',['A unos 38.000','A unos 384.000','A unos 3.840.000'],1,2,''],
 ['¿Qué país tiene más husos horarios, contando sus territorios?',['Rusia','Estados Unidos','Francia'],2,2,'Francia tiene doce, gracias a sus territorios de ultramar.'],
 ['¿A qué temperatura hierve el agua en la cima del Everest?',['A unos 70 grados','A 100 grados','A unos 120 grados'],0,2,'Con tan poca presión hierve mucho antes: a unos 70 grados.'],
 ['¿Cuántos segundos tiene un día?',['64.800','86.400','108.000'],1,2,'24 horas por 3.600 segundos.'],
 ['¿Cuántos brazos y tentáculos suma un calamar?',['Ocho','Diez','Doce'],1,2,'Ocho brazos y dos tentáculos más largos.']
];
