const t=require(process.env.TARGARYEN?process.env.TARGARYEN+'node_modules/targaryen':'targaryen'),rules=require('../reglas.json');const now=Date.now();
const room={t:now-1000,v:'{}',j:{3:'abc|Ana'},r:{q0:{3:2}}},db=()=>t.database(rules,{salas:{ABCD:room}},now);
const W=(p,v,who=null)=>db().as(who).write(p,v,undefined,now).allowed,R=p=>db().as(null).read(p).allowed;
const big='x'.repeat(3001),T=[
 ['crear sala',W('/salas/WXYZ',{t:{'.sv':'timestamp'},v:'{}'}),true],['rehacer sala',W('/salas/ABCD',{t:{'.sv':'timestamp'},v:'{"a":1}'}),true],['borrar sala',W('/salas/ABCD',null),true],
 ['cambiar vista',W('/salas/ABCD/v','{"s":"quiz"}'),true],['vista enorme',W('/salas/ABCD/v',big),false],['vista que no es texto',W('/salas/ABCD/v',{a:1}),false],
 ['entrar',W('/salas/ABCD/j/5','dev123|Luis'),true],['entrar con número raro',W('/salas/ABCD/j/abc','x'),false],['nombre larguísimo',W('/salas/ABCD/j/5','x'.repeat(41)),false],['salir',W('/salas/ABCD/j/3',null),true],
 ['responder',W('/salas/ABCD/r/q1/4',3),true],['votar',W('/salas/ABCD/r/t/11','0.5.10'),true],['clave rara',W('/salas/ABCD/r/hola/1',1),false],['texto largo',W('/salas/ABCD/r/q1/4','x'.repeat(1501)),false],['objeto en respuesta',W('/salas/ABCD/r/q1/4',{a:1}),false],
 ['hijo inventado',W('/salas/ABCD/zzz','x'),false],['sala con nombre malo',W('/salas/abcd',{t:now,v:'{}'}),false],['sala larga',W('/salas/ABCDE',{t:now,v:'{}'}),false],['sala sin vista',W('/salas/WXYZ',{t:now}),false],['hora futura',W('/salas/WXYZ',{t:now+9e6,v:'{}'}),false],
 ['entrar en sala que no existe',W('/salas/QQQQ/j/1','x|y'),false],['escribir fuera',W('/otra',1),false],['borrar todas',W('/salas',null),false],['escribir en la raíz',W('/',{a:1}),false],
 ['leer la sala',R('/salas/ABCD'),true],['leer la vista',R('/salas/ABCD/v'),true],['listar todas las salas',R('/salas'),false],['leer la raíz',R('/'),false]];
let mal=0;for(const[n,a,b]of T){if(a!==b){mal++;console.log('MAL',n,a)}}console.log(T.length-mal+'/'+T.length,'reglas bien');
