# BioFactory — prototipo educativo

Juego estático en español sobre el flujo ADN → ARNm → péptido. Publicado en GitHub Pages: https://javierbuezo.github.io/BioFactory/

## Cómo se juega
- Pulsa A, G, T y C para construir tripletes de ADN. Al introducir la tercera base se añade automáticamente el triplete. Selecciona un triplete existente para sustituirlo.
- Transcribe el ADN con la ARN polimerasa; traduce el ARNm con el ribosoma. Las cadenas se desplazan a través de la maquinaria y el ARNt recoge automáticamente el aminoácido en el citoplasma.
- Completa los seis encargos de dificultad progresiva: síntesis de ARNm, síntesis de péptidos y reparación de mutaciones. El juego distingue el objetivo, el resultado y la finalización del ejercicio. Hay opción de saltar y laboratorio libre.
- La herramienta de retrotraducción es un recurso informático separado de la célula. La degeneración del código se respeta: se aceptan tripletes sinónimos que produzcan el objetivo.

## Desarrollo
HTML, CSS y JavaScript nativo, sin dependencias externas. El progreso de nivel se guarda localmente. Para probar en local: `python -m http.server 8000` y abrir http://localhost:8000. El modelo representa fragmentos codificantes de forma simplificada, sin simular iniciación ni procesamiento completo del ARN; las ilustraciones no son modelos estructurales a escala. El avance por triplete es de aproximadamente un segundo, con pausa y cancelación al reiniciar. Atlas original en `assets/molecular-sprites.webp`.

Pendiente: validación con estudiantes y en dispositivos táctiles reales.

## Moléculas y sonido
El ADN es una única doble hebra antiparalela con pares de bases unidos. Las moléculas completas (ADN, ARNm, péptido) son cadenas arrastrables con un modelo sencillo de partículas y restricciones de longitud. Arrastrar una cadena compatible a una máquina inicia el proceso; las combinaciones incompatibles se rechazan. El ADN nuclear no queda depositado en el citoplasma. Las cadenas pueden recogerse con el botón correspondiente. Hay acceso alternativo pulsando las máquinas. Los efectos de interfaz se sintetizan con Web Audio y se pueden desactivar.

## Transcripción y limpieza
La animación representa una burbuja local: las hebras se separan al entrar en la ARN polimerasa, la hebra molde se lee de 3′ a 5′, el ARNm crece de 5′ a 3′ y las hebras de ADN se reúnen detrás de la enzima. El dibujo de la burbuja y la salida del ARN son esquemáticos, no a escala. «Limpiar ADN» cancela la síntesis, retira todas las cadenas y el triplete pendiente, pero conserva la misión actual. «Repetir ejercicio» recupera el estado inicial del ejercicio; «Reiniciar juego» vuelve al nivel 1 y guarda ese progreso. En juego libre, «Limpiar laboratorio» mantiene el modo libre.

## Célula explorable y transporte nuclear
La vista general ofrece un mapa original en pixel art con vacuola, núcleo, cloroplastos, mitocondrias, retículo y Golgi; los botones de núcleo y ribosomas acercan las zonas de trabajo, conservando ambas accesibles. Antes de traducir, el ARNm debe atravesar el poro nuclear: arrástralo al poro o pulsa el botón. El ADN permanece en el núcleo. El ARNm exportado tiene su propia zona en el citoplasma. Cambiar de vista recoge las cadenas en sus zonas correspondientes sin perder la secuencia ni el compartimento. La traducción muestra las dos subunidades, el apareamiento codón-anticodón y la salida del péptido. La vista plegada es una ilustración, no una predicción de estructura ni una simulación molecular.

### v7 — Compartimentos y dos idiomas
- El núcleo tiene su propia vista: allí solo se construye y transcribe ADN. El ARNm se exporta por el poro nuclear y aparece como cadena desplazable en la célula completa.
- La traducción ocurre directamente en el mapa citoplasmático. Los ARNt cargados se acercan desde posiciones del citoplasma.
- Las misiones de ARNm requieren además la exportación; las de péptido, la traducción. Los orgánulos no interactivos quedan atenuados.
- Interfaz completa en español e inglés (preferencia local). Las banderas permiten cambiar sin perder la partida; durante una animación el cambio queda bloqueado.

### v8 — Poro nuclear, terminación y tipografía
- Complejo del poro de ocho lóbulos, con canal, anillos y filamentos representados mediante arte pixelado original; transporte a través del icono.
- Los tres codones STOP detienen explícitamente la lectura. Se resalta el triplete, entra un factor de liberación (no un ARNt) y se visualiza la liberación y separación de subunidades. No se traducen codones posteriores. El resultado muestra el STOP encontrado, incluso si es el primer triplete.
- Tipografía de interfaz sans-serif del sistema, con monoespaciada reservada para bases y codones.

### v9 — Ensamblaje y polaridad molecular
- La subunidad pequeña se aproxima al ARNm y después se ensambla la grande. Un fragmento que empieza por AUG muestra un ARNt iniciador cargado con Met antes de completar el ensamblaje. Los otros fragmentos de los ejercicios conservan su traducción directa; no se modela el reconocimiento de la caperuza ni el escaneo de regiones 5′ no traducidas.
- Las aminoacil-ARNt sintetasas aparecen de forma automatizada en distintas zonas del citoplasma. Un aminoácido se une al ARNt descargado, y este se desplaza al ribosoma; la sintetasa no viaja con él. Se usa una representación esquemática de las enzimas (sin simular ATP, edición ni factores auxiliares).
- La ARN polimerasa se une al ADN, abre la burbuja, recibe ribonucleótidos individualmente y se separa después de finalizar el fragmento.
- Las etiquetas 5′/3′ (incluida la hebra complementaria antiparalela) y N/C permanecen unidas a los extremos físicos de las cadenas desplazables.
- Movimiento ambiental muy discreto. Las animaciones mantienen el reloj de pausa y cancelación, y todas las indicaciones nuevas están en español e inglés.
- v9.1: los segmentos rotan con la tangente local de la cadena, de modo que sus extremos mantienen la polaridad al doblarlos; los caracteres se mantienen legibles.

### v9.2 — Reinicio inequívoco
- El botón de reinicio vuelve al primer nivel desde cualquier modo, cancela animaciones, limpia las moléculas y restablece el progreso local. El idioma y el sonido se conservan. Se ofrece una acción separada para repetir el ejercicio o limpiar el laboratorio libre sin perder el progreso de las misiones.
