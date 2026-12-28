# BioFactory — Protocolo de pruebas beta / Beta testing

**Versión:** 1.0-beta.1 · **Objetivo:** detectar problemas técnicos, de comprensión y de interacción antes de utilizar el juego de manera más amplia.

## Piloto propuesto

Invitar a un pequeño grupo (por ejemplo, 5–8 estudiantes), con distintos dispositivos y experiencia en biología molecular, y a uno o dos docentes. Comenzar desde la página pública con la guía rápida disponible. No ofrecer soluciones durante las pruebas de autonomía. Registrar obstáculos y confusiones, no solo el número de misiones completadas. La participación y la recogida de observaciones deben ser voluntarias; evitar datos identificativos.

## Matriz de comprobaciones

| ID | Escenario / Scenario | Resultado esperado / Expected result |
| --- | --- | --- |
| B01 | Abrir la portada y la guía; cambiar ES/EN | Texto y navegación correctos, créditos y licencias accesibles; la preferencia se conserva al volver. |
| B02 | Construir ADN base a base; deshacer, seleccionar y reemplazar un triplete; limpiar | Tres bases por triplete, doble hebra complementaria antiparalela, eliminación/limpieza sin restos de productos. |
| B03 | Transcribir en el núcleo | Se abre la burbuja, se lee la hebra molde, se sintetiza ARNm 5′ → 3′; no hay ribosoma activo en la vista nuclear. |
| B04 | Exportar ARNm al poro y traducir en el citoplasma | El ARN pasa al citoplasma; el ADN permanece en el núcleo. El ribosoma acepta ARNm, no ADN ni péptido. |
| B05 | Arrastrar cadenas y probar destinos incompatibles | Movimiento fluido, polaridades conservadas, rechazo de destino incorrecto; recogida o retorno sin duplicados. |
| B06 | Traducir un fragmento | Ensamblaje ribosomal, llegada de ARNt cargados, producto esperado y liberación. |
| B07 | En modo libre, colocar un STOP al principio, en el medio o al final (TAA, TAG, TGA) | La lectura termina en el STOP, se señala visualmente, no se incorporan aminoácidos posteriores. |
| B08 | Completar las seis misiones y usar un resultado incorrecto | El mensaje de éxito aparece únicamente con el objetivo cumplido; avanzar carga la misión siguiente. |
| B09 | Usar codones sinónimos y la retrotraducción | Las secuencias peptídicas equivalentes se aceptan; la herramienta de diseño ofrece opciones válidas sin modificar automáticamente el ADN. |
| B10 | Pausar/reanudar, reiniciar durante una animación, repetir y saltar | Pausa coherente; ninguna animación cancelada devuelve productos antiguos; reiniciar vuelve al nivel 1. |
| B11 | Alternar juego libre/misiones y recargar | Se puede experimentar libremente y regresar; conserva nivel, idioma y sonido cuando el navegador permite almacenamiento local. |
| B12 | Probar clics alternativos, sonido activado/desactivado y tamaños de pantalla | Las acciones principales funcionan sin depender exclusivamente del arrastre; sonidos opcionales; sin controles solapados o inaccesibles. |
| B13 | Leer las polaridades y explicar el proceso sin ayuda | El usuario distingue ADN codificante/molde, transcripción, exportación, traducción y STOP. |
| B14 | Revisar crédito, licencias y documentación | Autor, versión y dos licencias visibles en el pie; manual bilingüe accesible sin respuestas de las misiones. |

Comprobar específicamente en Chrome/Edge y Firefox de escritorio, Safari si está disponible, Android y iOS con interacción táctil real, y al menos un portátil con pantalla pequeña. Probar teclado y contraste; registrar cualquier barrera de accesibilidad. La simulación de tamaños de pantalla no sustituye al uso de dispositivos reales.

## Registro de incidencias

Copiar una ficha por problema. Puede entregarse al docente responsable o comunicarse mediante el [seguimiento de incidencias del proyecto](https://github.com/JavierBuezo/BioFactory/issues), si está habilitado. No publicar datos personales, identificadores de estudiantes ni capturas con información privada.

```text
Versión:
Fecha:
Navegador y sistema operativo:
Dispositivo / tamaño aproximado de pantalla:
Idioma:
Modo / misión:
Categoría (biología, funcionalidad, interacción, visual, accesibilidad):
Pasos exactos para reproducir:
Resultado esperado:
Resultado observado:
¿Se reproduce siempre?:
Gravedad (bloqueante, importante, menor, sugerencia):
Captura opcional (sin información personal):
```

Como observaciones de aprendizaje, anotar si el estudiante identifica por sí mismo la enzima y el compartimento correctos, entiende la hebra molde y el STOP, y sabe interpretar un resultado incorrecto. Evitar identificar a las personas.

## Criterios para cerrar la beta

- Ninguna incidencia bloqueante en el flujo principal.
- Los seis niveles pueden completarse y validan correctamente sus objetivos.
- No se detectan errores de complementariedad o traducción, éxito falso, pérdida inesperada de estado ni productos residuales después de cancelar.
- Las instrucciones son suficientes para que estudiantes de primer curso exploren los niveles sin tutorial guiado permanente.
- Los problemas observados en dispositivos táctiles y accesibilidad quedan evaluados; los no resueltos se documentan explícitamente.

## Comprobaciones de desarrollo frente a validación externa

Las pruebas automatizadas del motor se ejecutan con `node --test tests/engine.test.js`. Cubren las 64 combinaciones del código, complementariedad, misiones, sinónimos y STOP. Las comprobaciones automatizadas y de interfaz del desarrollo no sustituyen al piloto con alumnos. La validación en clases reales, pantallas táctiles físicas y diferentes navegadores queda pendiente.

---
BioFactory — Javier Buezo Bravo (2026) · [CC BY 4.0](../LICENSE-CC-BY.md).
