# BioFactory — Guía docente

**Autor:** Javier Buezo Bravo · **v1.0-beta.1**  
**Destinatarios:** Biología de primer curso universitario, especialmente Ingeniería Agronómica.

> Esta guía contiene soluciones. Comparta con el alumnado la [guía rápida bilingüe](https://javierbuezo.github.io/BioFactory/docs/) y el [juego](https://javierbuezo.github.io/BioFactory/), no las soluciones si desea una resolución independiente.

## Objetivos de aprendizaje

Al finalizar la actividad, el estudiante debería ser capaz de:

1. Diferenciar ADN codificante, ADN molde, ARNm, ARNt y péptido.
2. Aplicar complementariedad y antiparalelismo de las hebras de ADN; explicar la lectura de la hebra molde 3′ → 5′ y la síntesis de ARN 5′ → 3′.
3. Distinguir las funciones de la ARN polimerasa, el poro nuclear, el ribosoma, los ARNt y las aminoacil-ARNt sintetasas.
4. Reconocer que la transcripción se representa en el núcleo y la traducción en el citoplasma; justificar el paso de exportación del ARNm.
5. Utilizar la tabla del código genético y explicar su degeneración, el significado de un codón STOP y las consecuencias de una sustitución de bases.
6. Diferenciar una retrotraducción computacional de un proceso molecular real.

## Propuesta de actividad

Duración orientativa: 20–30 minutos, ajustable tras el piloto.

- Antes: preguntar qué molécula lee cada maquinaria y dónde ocurren ambos procesos en una célula vegetal.
- Durante: permitir misiones consecutivas, con consulta de la tabla y experimentación libre. Pedir que verbalicen el porqué de un error, no que memoricen secuencias. Los alumnos pueden saltar ejercicios; el juego no ofrece pistas de resolución.
- Después: comprobar si pueden explicar por escrito el flujo completo sin la interfaz. Pedir que predigan el efecto de una sustitución sinónima y de introducir un STOP. La herramienta es formativa, no certifica por sí sola el aprendizaje.

El botón de reinicio vuelve al primer nivel. Repetir ejercicio recupera la secuencia inicial de la misión. En juego libre, limpiar el laboratorio mantiene ese modo. El progreso es individual y local al navegador; no hay panel docente ni exportación de notas.

## Soluciones de referencia

Las secuencias de ADN de la tabla son **codificantes 5′ → 3′**. Para una misión de ARNm se exige la secuencia exacta y la exportación al citoplasma; para un objetivo peptídico se acepta cualquier diseño que produzca la secuencia objetivo, aunque emplee codones sinónimos. Los ejercicios de reparación tienen ADN inicial precargado.

| Nivel | Objetivo | ADN inicial | Ejemplo de ADN codificante correcto | Acción final |
| --- | --- | --- | --- | --- |
| 1 | ARNm AUG GCU | — | ATG GCT | Exportar ARNm |
| 2 | ARNm CCU GAA CGU | — | CCT GAA CGT | Exportar ARNm |
| 3 | Péptido MAGL (Met–Ala–Gly–Leu) | — | ATG GCT GGT CTG | Traducir |
| 4 | Péptido KFPD (Lys–Phe–Pro–Asp) | — | AAA TTC CCA GAT | Traducir |
| 5 | Reparar MVGL → MAGL | ATG GTA GGT CTG | ATG GCT GGT CTG | Traducir |
| 6 | Reparar KFPE → KFPD | AAA TTC CCA GAA | AAA TTC CCA GAT | Traducir |

En el nivel 5, sustituir el segundo triplete por GCT, GCC, GCA o GCG. En el nivel 6, sustituir el cuarto por GAT o GAC. Otras secuencias sinónimas también son válidas si cumplen el objetivo del motor.

Ejemplo adicional (modo libre): ADN codificante ATG TAA GCT; molde mostrado 3′–TAC ATT CGA–5′; ARNm 5′–AUG UAA GCU–3′. El péptido contiene Met: UAA detiene la traducción antes de GCU. STOP no codifica un aminoácido.

## Qué representa el modelo y qué simplifica

- **ADN y transcripción:** el juego construye la hebra codificante y genera la hebra molde antiparalela automáticamente. La ARN polimerasa abre localmente las hebras, lee la molde y genera la secuencia de ARN complementaria. No se simulan promotores, cromatina, etapas reguladoras, caperuza, corte y empalme, poliadenilación ni regiones no traducidas.
- **Exportación:** la separación núcleo/citoplasma y el paso por el poro son obligatorios en la interfaz. No se representan los complejos de reconocimiento/exportación ni la regulación del transporte.
- **Traducción:** el motor lee fragmentos desde su primer triplete definido, no requiere un AUG biológico para iniciar todos los ejercicios. Si el primer codón es AUG, se representa un ARNt iniciador con Met; el resto de los fragmentos se traduce directamente. No se reproduce el escaneo ni la selección del inicio real, ni los factores auxiliares o el consumo energético. Se emplea el código genético estándar; no se simulan las particularidades de los genomas de mitocondrias o cloroplastos.
- **ARNt:** el apareamiento codón-anticodón y la carga del ARNt por una aminoacil-ARNt sintetasa son esquemáticos y automáticos. No se representa el balance ATP/GTP, la edición de las sintetasas ni el apareamiento flexible (wobble).
- **Terminación:** UAA, UAG y UGA detienen la lectura; un factor de liberación y la separación de subunidades representan la terminación. Si no hay STOP, el motor libera el resultado al llegar al final del fragmento artificial; en un ARNm biológico la ausencia de codón de parada no equivale a terminación normal.
- **Retrotraducción:** genera posibles tripletes de ADN codificante a partir de aminoácidos. No es retrotranscripción, no infiere una única secuencia original y no es una ruta natural de síntesis de ADN.
- **Péptido:** la secuencia se calcula; el plegamiento es una representación visual, no una predicción de estructura o actividad. Las misiones de reparación comprueban identidad de secuencia, no función experimental de proteínas.
- **Representación:** escalas, posiciones, movimiento y tiempos no son cuantitativos; los orgánulos no implicados son decorativos. Modificar el ADN borra los productos del ejercicio para evitar comparar datos obsoletos: no significa que la célula degrade instantáneamente moléculas existentes.

## Evaluación propuesta

Tres preguntas independientes tras jugar:

1. ¿Por qué la ARN polimerasa lee la hebra molde y el ribosoma no necesita ADN?
2. ¿Dónde se produce y por dónde pasa el ARNm antes de traducirse? Dibuje la ruta.
3. ¿Por qué pueden existir distintos tripletes que produzcan el mismo aminoácido? ¿Qué sucede cuando aparece un codón STOP?

Puede utilizar las preguntas antes y después del piloto para valorar comprensión. Revisar especialmente si la representación de fragmentos causa confusión sobre inicio y terminación.

---
BioFactory — Javier Buezo Bravo (2026) · [CC BY 4.0](../LICENSE-CC-BY.md). Desarrollo asistido por IA; no implica aval institucional.
