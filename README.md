# BioFactory · Laboratorio molecular vegetal

**Autor / Author:** Javier Buezo Bravo  
**Versión / Version:** 1.0-beta.1 · 28/12/2026

**[Jugar / Play (GitHub Pages)](https://javierbuezo.github.io/BioFactory/)**

Videojuego educativo de biología molecular, concebido para alumnado universitario de primer curso, especialmente Ingeniería Agronómica. En una célula vegetal interactiva de estilo pixel art, el estudiante experimenta con el flujo de información genética: ADN → ARNm → péptido. El objetivo es comprender la función de la maquinaria molecular, la direccionalidad de las secuencias y la compartimentación celular.

An educational game for introductory university biology, especially agricultural engineering. Explore a plant cell, build DNA, transcribe and export mRNA, and translate peptides. Six missions and free play; available in Spanish and English.

## Documentación / Documentation

| Recurso / Resource | Contenido / Contents |
| --- | --- |
| [Guía rápida / Quick guide (ES/EN)](https://javierbuezo.github.io/BioFactory/docs/) | Instrucciones de juego sin soluciones / Spoiler-free instructions |
| [Guía docente](docs/PROFESORADO.md) | Objetivos, sugerencias de uso, soluciones y límites del modelo (incluye respuestas) |
| [Protocolo de pruebas beta / Beta testing](docs/BETA_TESTING.md) | Escenarios de prueba, criterios de aceptación y plantilla de incidencias |
| [Pruebas automatizadas / Automated tests](tests/engine.test.js) | Motor de transcripción, traducción, código genético y misiones |

## Características / Features

- Seis misiones progresivas: construir ARNm, sintetizar péptidos y corregir secuencias defectuosas. Modo libre, salto, repetición y reinicio.
- Núcleo y citoplasma diferenciados: el ARNm debe atravesar el poro nuclear antes de traducirse. Doble hebra antiparalela, burbuja de transcripción, ensamblaje y separación de subunidades ribosómicas, ARNt y codones STOP.
- Moléculas desplazables, animaciones paso a paso, sonido sintetizado y controles alternativos por clic.
- Tabla del código genético y herramienta informática de retrotraducción. Se aceptan codones sinónimos que cumplan el objetivo peptídico.
- Español e inglés, sin registro, dependencias externas ni servidor de aplicación.

## Desarrollo / Development

HTML, CSS y JavaScript nativo; Canvas para las animaciones y Web Audio para los sonidos. Servido como sitio estático. Para ejecutar una copia local:

```sh
python -m http.server 8000
```

Abrir http://localhost:8000. Desde la raíz del proyecto, ejecutar las pruebas del motor con Node.js 18 o posterior:

```sh
node --test tests/engine.test.js
```

| Archivo | Función |
| --- | --- |
| `index.html`, `style.css` | Interfaz, diseño, disposiciones de la célula |
| `game.js` | Estado, misiones, eventos y secuencia de animaciones |
| `engine.js` | Código genético, complementariedad, síntesis y diseño |
| `transcription.js`, `ribosome.js` | Animaciones de la maquinaria molecular |
| `molecules.js`, `cell-art.js` | Cadenas desplazables y arte celular |
| `i18n.js`, `sound.js` | Idiomas y efectos sonoros |
| `assets/` | Atlas original de sprites |

El nivel actual, el idioma y la preferencia de sonido se guardan en almacenamiento local del navegador cuando está disponible. Las secuencias de la sesión no se guardan al recargar. No se solicitan nombres, cuentas o notas ni se envían resultados a un servidor de la aplicación. GitHub Pages es el servicio de alojamiento; se aplican las políticas del proveedor para servir el sitio.

## Modelo docente / Teaching model

BioFactory representa fragmentos codificantes con el código genético estándar, no una simulación molecular integral. Las escalas son ilustrativas. La iniciación puede representarse sin exigir AUG; no se modelan las regiones reguladoras ni la maduración completa del ARN. Los codones STOP sí detienen la traducción. La vista del péptido plegado no predice estructura ni función. Consulta la guía docente antes de usarlo con el alumnado.

## Estado / Status

Beta pública para validación formativa. No es una actividad de calificación automática. Pendientes: pruebas independientes con estudiantes, dispositivos táctiles reales y diversidad de navegadores; revisión de comprensión conceptual y accesibilidad. Véase el protocolo beta.

## Autoría y licencias / Credits and licenses

Proyecto de Javier Buezo Bravo, con asistencia de herramientas de inteligencia artificial en el diseño, desarrollo y producción de recursos. La autoría no implica aval institucional.

- **Código fuente / Source code:** [MIT](LICENSE).
- **Materiales didácticos originales / Original educational resources:** [CC BY 4.0](LICENSE-CC-BY.md).

Las guías de enseñanza y materiales visuales se rigen por CC BY 4.0; la implementación del software y sus pruebas por MIT. Consulta los dos avisos para el alcance y las condiciones.
