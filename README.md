# BioFactory — prototipo educativo

Juego estático en español sobre transcripción y traducción. Para publicar en GitHub Pages, subir los tres archivos HTML/JS y este README a la raíz del repositorio; activar Settings → Pages → Deploy from a branch → main / root. No requiere instalación ni dependencias externas.

Para probar localmente: `python -m http.server 8000` y abrir http://localhost:8000.

Incluye seis misiones, juego libre, edición de tripletes, código genético y panel externo de retrotraducción. Modelo simplificado de fragmentos codificantes, sin iniciación ni procesamiento del ARN. El progreso se guarda localmente.

Estado: prototipo de desarrollo, no versión final validada. Se ha usado JavaScript nativo en lugar de Phaser. Pendiente: pruebas finales de arrastre, operaciones inválidas, juego libre, panel de diseño y animaciones a velocidad normal; revisión visual y móvil. Publicado como prototipo en GitHub Pages.

## Recursos gráficos

La estética botánica incorpora un atlas original de seis sprites en pixel art en `assets/molecular-sprites.webp` (núcleo, ARN polimerasa, ribosoma, ARNt, cadena peptídica y cloroplasto). El diseño se adapta a pantallas de ordenador y móvil. Los sprites son ilustraciones educativas simplificadas; no son modelos estructurales a escala.
