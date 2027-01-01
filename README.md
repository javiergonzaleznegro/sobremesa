# Sobremesa

Juegos de mesa con infiltrados para grupos de 3 a 12 personas: una tablet en el centro y cada uno con su móvil.

**Para jugar:** https://javiergonzaleznegro.github.io/sobremesa/

**Versión actual: 2.1**

## Cómo va

- En la tablet, «Empezar una partida». Sale un QR y un código de cuatro letras.
- Cada uno entra con su móvil, elige personaje y ve en secreto si es de la casa o infiltrado.
- Los bandos son los mismos toda la partida y los puntos se suman, saltando de un juego a otro: Santo y seña, El crimen de la sobremesa, Tirar de la lengua, La chuleta y En fila.
- Se contesta y se vota desde el móvil, y sale al momento en la tablet.
- Las explicaciones están dentro de la app, con ejemplos.

`suelto.html` tiene los mismos juegos sueltos, como eran antes: sin conexión entre móviles y con un código por partida.

## Cómo está hecha

- Una página, sin librerías. Se publica con GitHub Pages desde la rama `main`, carpeta raíz.
- Los móviles se hablan con la tablet a través de Firebase Realtime Database (proyecto «sobremesa», plan gratuito). Cada partida es una sala, `salas/ABCD`, que se borra al terminar.
- En la sala solo viajan la partida en marcha y los nombres que se pongan. Las reglas de la base están en `fuente/reglas.json`: solo dejan escribir salas con esa forma.
- La tablet lleva la partida y la guarda en su propio navegador.

## Cambiar algo

Las piezas están en `fuente/`:

| Archivo | Qué es |
|---|---|
| `contenido.js` | Dibujos, personajes, palabras, preguntas y detalles |
| `red.js` | La conexión con la base de datos |
| `partida.js` | La partida: bandos, tribunal, puntos, menú y pantallas comunes |
| `juegos.js` | Los cinco juegos |
| `guias.js` | Las explicaciones |
| `estilo.css` | El aspecto |
| `build.py` | Lo junta todo en `index.html` |
| `pruebas/` | Partidas simuladas con varios aparatos a la vez |

Después de tocar algo: subir `VERSION` en `partida.js`, `python3 fuente/build.py` y publicar.

## Versiones

| Versión | Cambios |
|---|---|
| 2.1 | Santo y seña: los dibujos, más fiables en cualquier móvil. Las sospechas no delatan a quien señala. Botón de seguir siempre a mano. Se puede cambiar de nombre o personaje en la sala. Dos que eligen lo mismo a la vez ya no se quedan fuera. |
| 2.0 | Partida en directo: una sola partida con los mismos bandos y puntos, saltando entre los cinco juegos. Votos, respuestas y dibujos desde el móvil. Explicaciones dentro de la app. |
| 1.0 | Los cinco juegos sueltos, con códigos y sin conexión entre aparatos (`suelto.html`). |
