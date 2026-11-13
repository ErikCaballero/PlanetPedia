# ¿Qué especie soy? — PlanetPedia

Juego de preguntas basado en la **historia de las fichas de especies**.

- Entrada: `Web/Juegos.html` → «¿Qué especie soy?».
- Página: `Web/juegos/AdivinaEspecie/index.html`.
- Catálogo de imágenes, nombres y enlaces: `../Gruposgame/species.js` (compartido con Desafío de Especies).
- Pistas, seis por especie: `pistas.js` (50 especies, 300 pistas).
- Mecánica, puntuación y temporizador: `game.js`.
- Diseño: `style.css`.

## Reglas

- **Normal**: 5 especies, sin límite de tiempo.
- **Contrarreloj**: 5 especies, 180 segundos para toda la partida (no se reinicia entre rondas).
- Se selecciona una especie al azar con reemplazo en **cada** ronda. Pueden repetirse dentro de una misma partida y entre partidas.
- Pistas de más difíciles a fáciles: comportamiento, historia, cultura, relaciones, capacidades y origen/aspecto.
- Puedes escribir el nombre desde el principio; se ignoran mayúsculas, artículos iniciales y tildes.
- Al mostrar cuatro pistas puedes desbloquear una pregunta de cuatro opciones por 15 puntos.
- Puntos posibles según la cantidad de pistas: 100 / 80 / 65 / 50 / 35 / 20, menos 10 por fallo y 15 por activar opciones. Tres errores terminan la ronda.
- Al concluir se muestra la especie, una referencia a su lore y el enlace a su expediente.
- Récords y estadísticas acumulados por modo se guardan localmente en el navegador mediante `localStorage`, cuando está permitido.

## Actualizar las pistas

Edita las seis entradas del identificador correspondiente en `pistas.js`. Asegúrate de que ninguna pista inicial revele el nombre de su propia especie, y de comprobar su contenido en `Web/razas/*.html`.

En el futuro, al añadir especies a `../Gruposgame/species.js`, crea también sus seis pistas en `pistas.js` para que entren en el sorteo. Las fichas que no tienen seis pistas todavía se excluyen del juego.
