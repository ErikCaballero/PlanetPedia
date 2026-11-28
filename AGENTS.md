# PlanetPedia

PlanetPedia es una enciclopedia web en español sobre un universo original de ciencia ficción. Reúne expedientes ilustrados de especies alienígenas, planetas, amenazas, personajes y facciones, además de relatos, realidades alternativas y juegos. La portada presenta el universo como un archivo galáctico en construcción. Este documento orienta a quien trabaje en el repositorio. Las fichas y los relatos contienen el detalle del lore.

## Cómo funciona el sitio

- `index.html` es el punto de entrada. Los catálogos están en `Web/` y las fichas viven en sus respectivas subcarpetas. El sitio es estático y funciona con HTML, CSS y JavaScript en el navegador. Las herramientas Python se usan durante la edición.
- Para probarlo, ejecutar `python -m http.server 8000` desde la raíz de PlanetPedia y abrir `http://localhost:8000/`. Servir por HTTP permite comprobar las funciones que cargan contenido con `fetch`, como los datos de cazarrecompensas y ciertas consultas del control por voz.
- `Especies alienigenas/` y `Planetas/` guardan ilustraciones y recursos por entidad. `iconos/` contiene iconos. `Web/img/`, `Web/audios/` y `Web/Fuentes/` reúnen recursos utilizados por las páginas. El archivo de imágenes también contiene material sin ficha publicada.

## Diseño visual

- La identidad del sitio combina fondos azul oscuro, paneles azul grisáceo, texto claro y acentos turquesa y violeta. `Web/plantilla.css` define la base compartida, con variables como `--bg-space`, `--bg-card`, `--accent-neon` y `--accent-purple`, y usa una pila tipográfica de sistema encabezada por Segoe UI.
- Los catálogos suelen presentar fichas en cuadrículas de tarjetas con ilustración, nombre y un enlace al expediente. Según la sección, incluyen filtros, búsqueda o información como el planeta de origen. Las fichas combinan cabeceras ilustradas, bloques de texto, galerías y paneles de datos. La portada y algunas páginas conservan estilos propios dentro del HTML.
- Las hojas locales desarrollan el estilo de cada apartado. Por ejemplo, `Web/razas/especiesindiv.css` da formato a los expedientes de especies, `Web/planetas/planetasindiv.css` a los planetarios y `Web/universos/articulo.css` a las páginas narrativas del multiverso. El mapa tiene su propia interfaz sobre un lienzo y los relatos cuentan con estilos de biblioteca y lectura.
- Al editar una tarjeta, mantener coherentes el título, el enlace, la ilustración y su texto alternativo. Para una imagen de especie, usar el nombre de la especie en `alt`. Revisar el encuadre de la ilustración y la legibilidad tanto en escritorio como en móvil.

## Componentes e interacciones

| Área | Archivos y responsabilidades |
| --- | --- |
| Cabecera compartida | `components/header.js` inserta la navegación en el contenedor `planetpedia-header` y resuelve las rutas a partir de la ubicación del script. Los estilos base están en `Web/plantilla.css`. |
| Buscador | `components/search.js` y `components/search.css` manejan la interfaz de búsqueda. `components/search-index.js` contiene el índice generado a partir del contenido HTML. |
| Control por voz | `components/voiceController.js` gestiona reconocimiento, navegación por comandos y lectura en voz alta con las funciones de voz del navegador. Guarda preferencias de lectura en `localStorage`. `CONTROL_POR_VOZ.md` documenta su uso. |
| Volver arriba | `components/backToTop.js` añade el acceso para regresar al comienzo de la página donde se carga. |
| Fichas | `Web/razas/` contiene expedientes y scripts para estadísticas, especialidades, dificultad y enlaces tipo wiki. Los planetas cuentan con `desplegar.js` y las amenazas con `imgamenazas.js` para sus interacciones con imágenes. Consultar los scripts enlazados en cada ficha antes de cambiar su marcado. |
| Mapa galáctico | `Web/MapaGalactico/MapaGalactico.html` presenta el lienzo y los controles. `universo.js` aporta los datos y `mapa.js` dibuja el mapa y gestiona la interacción. |
| Personajes y facciones | `Web/Personajes.html` y `Web/Grupos.html` son los catálogos. Los expedientes, estilos y scripts de cada apartado están en `Web/personajes/` y `Web/grupos/`. |
| Cazarrecompensas | `Web/cazarrecompensas/Cazarrecompensas.html` presenta el apartado. Su JavaScript consulta los JSON de perfiles y contratos en `Web/cazarrecompensas/datos/`, donde también hay plantillas. |
| Relatos | `Web/Historias.html` presenta la biblioteca, con lógica en `Web/historias/catalogo.js`. Las páginas de lectura están en esa misma carpeta. `lectura.js` usa almacenamiento local para el estado de lectura. |
| Multiverso | `Web/Multiverso.html` muestra el catálogo y `Web/universos/selector.js` gestiona su búsqueda y filtros. Los datos se mantienen en `universos.json` y el generador produce las fichas y `catalogo.js`. |
| Juegos | `Web/Juegos.html` enlaza el juego de cartas, el de agrupación, «¿Qué especie soy?» y el de parejas. Cada juego vive en su carpeta dentro de `Web/juegos/`, con sus reglas, estilos y datos. También existe un HTML de Versus en esa carpeta. |

## Herramientas y mantenimiento

Ejecutar los comandos desde la raíz de PlanetPedia cuando el cambio los requiera.

| Herramienta | Uso |
| --- | --- |
| `python herramientas/generar_buscador.py` | Lee los HTML, genera `components/search-index.js` y puede añadir los cargadores compartidos a las páginas. Revisar el diff después de ejecutarlo, especialmente cuando solo se pretende editar una ficha. |
| `python herramientas/actualizar_planetpedia.py` | Punto de entrada que llama al generador del buscador. |
| `python herramientas/generar_universos.py` | Valida `Web/universos/universos.json` y regenera el catálogo y los HTML individuales. La opción `--nuevo` registra una nueva divergencia. Los capítulos y correcciones se escriben en el JSON para que persistan al regenerar. Después, si cambió el contenido indexado, se puede regenerar el buscador. Ver `Web/universos/README.md`. |
| `herramientas/convertir_imagenes_webp.py` | Usa Pillow para convertir imágenes a WebP. Puede reescribir referencias en el proyecto y eliminar originales tras procesarlos. Ejecutarlo únicamente cuando el trabajo incluya una migración de imágenes. |

Los nombres de archivos y carpetas incluyen mayúsculas, espacios y apóstrofos. Conservarlos al enlazar fichas y recursos, y comprobar las rutas desde páginas anidadas. Para ampliar un catálogo, revisar su ficha, la tarjeta y el índice de búsqueda si corresponde. Si el proyecto presenta una discrepancia de lore, indicar las fuentes implicadas y resolverla solo cuando el cambio lo requiera.

## Lore y secciones

### Especies alienígenas

`Web/Especies.html` da acceso a los expedientes en `Web/razas/`. Las fichas pueden reunir anatomía, planeta natal, idioma, sociedad, habilidades, nivel de amenaza, creencias, jerarquía, figuras conocidas e historia.

- Los **Brainiacs** son humanoides de gran cráneo procedentes de Neuron Prime. Sus experimentos tienen un archivo propio dentro de su expediente.
- Los **Invasores X** tienen origen y apariencia primitiva desconocidos. Se los describe por sus armaduras nanotecnológicas metálicas con destellos azules.
- El **Enjambre Vork** es una especie insectoide del Planeta X, con exoesqueleto, alas y un solo ojo. Cuenta con su propio expediente de especie.
- Los **Ultramitas** son humanoides de Ultra Prime. Cleimus y el Emperador Ultramita figuran en el archivo de personajes, y el destino de Cleimus es el punto de partida de una realidad alternativa.
- Los **Foxers** son pequeños humanoides de aspecto vulpino originarios de Aetheria. Faid Foxer tiene una ficha de personaje.
- Los **Antiguos Reptilianos** son bípedos escamosos originarios de Lizeria. Los **Karlikos** son humanoides anaranjados de cuatro ojos y cresta craneal, originarios de Marium 7 según su expediente.
- El catálogo también reúne, entre otros, a Ceruleanos, Orrs, Kaelish, Drexales, Kothars y Avathors. Consultar la ficha correspondiente para sus rasgos y relaciones.

### Planetas y mapa

`Web/Planetas.html` incluye **Ultra Prime**, **Planeta X**, **Sapphire Crest**, **Aetheria**, **Zenith Kael** y **Kalagor**. Ultra Prime es el mundo natal de los Ultramitas, Planeta X es el origen de los Vork y Aetheria es el hogar de los Foxers. Sapphire Crest está vinculado a los Ceruleanos y a los Orrs, y sirve de escenario para «La campana bajo las raíces» y para la divergencia de «El Pacto de Sapphire». Los expedientes de `Web/planetas/` y los datos de `Web/MapaGalactico/universo.js` amplían la información sobre mundos y sistemas.

### Amenazas

`Web/Amenazas.html` funciona como registro clasificado de entidades, fenómenos y fuerzas de gran peligrosidad. Las fichas ilustradas pueden recoger historia, castas, capacidades, debilidades, organización y galerías.

- **El CROPT** aparece en el registro como una bacteria ficticia con mente colmena, capaz de apoderarse de sistemas biológicos. El catálogo es la referencia de esta descripción.
- Los **Insectrumidos** forman colonias de insectoides gigantes con castas especializadas. La reina dirige la colonia y coordina su actividad colectiva.
- La **Colmena Carmesí** es una especie insectoide parasitoide que conquista planetas mediante colonias numerosas y una jerarquía encabezada por una reina.

### Facciones, personajes y cosmología

- El catálogo de **Grupos y Facciones** contempla imperios, federaciones, alianzas, corporaciones, órdenes y redes criminales. Incluye tarjetas de ejemplo y una entrada de alianza planetaria. La **Unión de Planetas Independientes** forma parte del trasfondo del multiverso y tiene una ficha en `Web/grupos/UnionPLanetasInde.html`.
- **Personajes** reúne figuras como Cleimus, Grimlon, Faid Foxer, Karkinox, Ungoliath y el Soberano Secreto. El apartado de **Cazarrecompensas** añade perfiles y contratos.
- Los **Pilares de la Creación** son fuerzas ancestrales que sostienen el cosmos. Muerte rige el final de los ciclos, Universe gobierna el universo, Life está vinculada a la creación y restauración de la vida, y el Guardián del Tiempo porta una esencia que se transmite entre guardianes.
- **Información adicional** reúne metales, fenómenos naturales, habilidades y escalas de estadísticas. La **Línea temporal** sitúa acontecimientos del universo y da acceso al multiverso.

### Relatos y realidades alternativas

- La biblioteca distingue relatos disponibles y anunciados. **«La campana bajo las raíces»** sigue a una reparadora ceruleana y un guardabosques orr que investigan una señal imposible en Sapphire Crest. `Web/historias/` contiene también `ElCrecimiento.html`.
- El **Multiverso** parte de acontecimientos que cambian de resultado respecto al universo principal. **«La Unión Rota»** imagina qué ocurre si la Unión de Planetas Independientes nunca se forma. **«El Trono de Cleimus»** explora el aislamiento de los Ultramitas si Cleimus conserva el poder. **«El Pacto de Sapphire»** desarrolla una tregua que lleva a los bandos de Sapphire Crest a compartir el gobierno. Cada realidad se desarrolla en capítulos a partir de su divergencia.

### Discrepancias detectadas

- La ficha de Karlikos identifica Marium 7 como mundo natal. Su tarjeta de `Web/Especies.html` enlaza a Karlikos y utiliza su imagen, pero muestra «Avathors» y «Dimus».
- `Web/Amenazas.html` identifica a El CROPT por separado. El HTML `Web/amenazas/CROPT.html` contiene encabezados de Colmena Carmesí y texto de plantilla. Para redactar lore del CROPT, conviene cotejar el registro de amenazas y confirmar cualquier ampliación.
